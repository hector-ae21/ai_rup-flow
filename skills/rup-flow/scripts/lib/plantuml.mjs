import zlib from 'node:zlib';

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

export function encodePlantUml(text) {
  const bytes = zlib.deflateRawSync(Buffer.from(text, 'utf8'));
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b1 = bytes[i];
    const b2 = bytes[i + 1] ?? 0;
    const b3 = bytes[i + 2] ?? 0;
    out += ALPHABET[b1 >> 2] + ALPHABET[((b1 & 3) << 4) | (b2 >> 4)] + ALPHABET[((b2 & 15) << 2) | (b3 >> 6)] + ALPHABET[b3 & 63];
  }
  return out;
}

/** What PlantUML writes in the picture it draws instead of a diagram, when the server sends no header. */
const ERROR_PICTURE = /Syntax Error\?|Cannot find font|has crashed\.|An error has occurred : /;

/**
 * Why the server did not draw the diagram, or null when it did. A broken source is answered with
 * the `x-plantuml-diagram-error` header; a crash is a picture with no diagram type, so the words of
 * a drawn diagram are never read as an error.
 */
function errorOf(response, body, format) {
  const named = response.headers.get('x-plantuml-diagram-error');
  if (named) {
    const line = response.headers.get('x-plantuml-diagram-error-line');
    return `PlantUML reported an error in this diagram${line ? ` at line ${line}` : ''}: ${named}`;
  }
  if (!response.ok) return `PlantUML server answered ${response.status}`;
  if (format !== 'svg') return null;
  const text = body.toString('utf8');
  if (!/<svg[\s>]/.test(text)) return 'response is not an SVG';
  return !text.includes('data-diagram-type') && ERROR_PICTURE.test(text) ? 'PlantUML reported an error in this diagram' : null;
}

/**
 * The line of a source, counted from 1, that the server's answer about another source points at:
 * `sent` is `written` with lines inserted once, such as a theme.
 * @param {number} reported Line of `sent` as the server counts it, from 0.
 * @param {string} written
 * @param {string} sent
 * @returns {number}
 */
export function writtenLine(reported, written, sent) {
  const before = written.split('\n');
  const after = sent.split('\n');
  const added = after.length - before.length;
  const at = after.findIndex((line, index) => line !== before[index]);
  if (added <= 0 || at < 0 || reported < at) return reported + 1;
  return reported >= at + added ? reported - added + 1 : at + 1;
}

/**
 * Renders one PlantUML source through the configured server. The error it throws carries in `line`
 * the line the server reported, counted from 0.
 * @param {{ plantuml: { url: string, timeoutMs: number } }} config
 * @param {string} source
 * @param {'svg' | 'png'} format
 * @returns {Promise<Buffer>}
 */
export async function fetchDiagram(config, source, format) {
  const base = config.plantuml.url.replace(/\/$/, '');
  const options = { signal: AbortSignal.timeout(config.plantuml.timeoutMs) };
  let response = await fetch(`${base}/${format}`, {
    ...options, method: 'POST', headers: { 'Content-Type': 'text/plain; charset=utf-8' }, body: source,
  }).catch(() => null);
  if (!response || response.status === 404 || response.status === 405) {
    response = await fetch(`${base}/${format}/${encodePlantUml(source)}`, options);
  }
  const body = Buffer.from(await response.arrayBuffer());
  const error = errorOf(response, body, format);
  if (error) {
    const line = response.headers.get('x-plantuml-diagram-error-line');
    throw Object.assign(new Error(error), line === null ? {} : { line: Number(line) });
  }
  return body;
}
