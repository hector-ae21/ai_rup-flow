import { fetchDiagram } from './plantuml.mjs';

/**
 * A rendered diagram shown as an image cannot load web fonts, and its texts are stretched to the
 * widths PlantUML measured. These stacks name installed fonts as wide as the ones a stock PlantUML
 * server measures with.
 */
const SANS = "Verdana, 'DejaVu Sans', Geneva, sans-serif";
const MONO = "'DejaVu Sans Mono', Menlo, 'Cascadia Mono', Consolas, monospace";
const SERIF = "'DejaVu Serif', Georgia, serif";
const BUILT_IN = /^(sans-?serif|serif|monospaced?|verdana|dejavu sans|geneva)$/i;
const PROBE = 'mmmmmmmmiiiiiiiiWWWWWWWW 0123456789';
const probes = new Map();

const nameOf = (family) => family.split(',')[0].trim().replace(/^(['"]|&quot;|&apos;)|(['"]|&quot;|&apos;)$/g, '');

async function widthWith(config, font) {
  const source = `@startuml\nskinparam defaultFontName ${font}\nclass "${PROBE}" as P\n@enduml\n`;
  const svg = (await fetchDiagram(config, source, 'svg')).toString('utf8');
  return /textLength="([\d.]+)"/.exec(svg)?.[1];
}

/** Whether the server has a font: it measures one it lacks as any other missing font. */
function hasFont(config, name) {
  const key = `${config.plantuml.url}\n${name}`;
  if (!probes.has(key)) {
    probes.set(key, Promise.all([widthWith(config, name), widthWith(config, 'no-such-font')]).then(([own, missing]) => own !== missing));
  }
  return probes.get(key);
}

async function stackOf(config, family) {
  const name = nameOf(family);
  const generic = /^monospaced?$|mono|courier|consol/i.test(name) ? MONO : (/^serif$|times|georgia|dejavu serif/i.test(name) ? SERIF : SANS);
  if (BUILT_IN.test(name)) return { stack: generic };
  if (!await hasFont(config, name)) return { stack: generic, missing: name };
  return { stack: `'${name.replace(/'/g, '')}', ${generic}` };
}

/**
 * The SVG with a font stack that ends in a generic family on every text. A font the server does not
 * have was not measured, so it is left out and reported in `missing`.
 * @param {{ plantuml: { url: string, timeoutMs: number } }} config
 * @param {Buffer | string} svg
 * @returns {Promise<{ svg: string, missing: string[] }>}
 */
export async function withFontStacks(config, svg) {
  const text = svg.toString('utf8');
  const stacks = new Map();
  const missing = [];
  for (const [, family] of text.matchAll(/ font-family="([^"]*)"/g)) {
    if (stacks.has(family)) continue;
    const found = await stackOf(config, family);
    stacks.set(family, found.stack);
    if (found.missing) missing.push(found.missing);
  }
  return { svg: text.replace(/ font-family="([^"]*)"/g, (_, family) => ` font-family="${stacks.get(family)}"`), missing };
}
