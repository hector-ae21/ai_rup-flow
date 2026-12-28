/** What a diagram source declares and writes: its elements and the labels a reader sees. */

const KINDS = 'state|class|entity|interface|enum|annotation|object|actor|usecase|component|package|namespace|rectangle|node|database|queue|participant|boundary|control|collections|artifact|cloud|folder|frame|storage|file|card|agent|stack|circle|label|hexagon|map';
const NAME_OR_TEXT = String.raw`(?:"([^"\n]*)"|([^\s{"<#:\[]+))`;
const DECLARATION = new RegExp(`^[ \\t]*(?:abstract[ \\t]+)?(${KINDS}|abstract)[ \\t]+${NAME_OR_TEXT}(?:[ \\t]+as[ \\t]+${NAME_OR_TEXT})?`, 'gm');

const BLANK_MARKUP = /\\[nlrt]|<br\s*\/?>|<U\+00A0>|&#160;|&nbsp;|<\/?(?:b|i|u|s|color|size|font|back)\b[^<>]*>/gi;
const isBlank = (text) => !text.replace(BLANK_MARKUP, '').trim();

/**
 * The elements a PlantUML source declares. With a quoted text and an alias, in either order, the
 * alias is the identifier and the quoted text what the picture shows.
 * @param {string} source
 * @returns {{ keyword: string, id: string, display: string, quoted: boolean }[]}
 */
export function declarations(source) {
  return [...source.matchAll(DECLARATION)].map(([, keyword, quoted, bare, asQuoted, asBare]) => {
    const first = quoted ?? bare;
    const second = asQuoted ?? asBare;
    const reversed = quoted === undefined && asQuoted !== undefined;
    return {
      keyword,
      id: reversed ? first : second ?? first,
      display: reversed ? second : first,
      quoted: quoted !== undefined || asQuoted !== undefined,
    };
  });
}

/** Elements written without the keyword of their kind, with an empty name: `[ ] as X`, `: : as A`, `() " " as I`. */
const BLANK_SHORTHAND = /^[ \t]*(?:\[[ \t]*\]|:[ \t]*:|\(\)[ \t]*"[ \t]*")[ \t]*as[ \t]+([^\s{<#]+)/gm;
/** Mermaid states, participants and nodes whose label is empty. */
const BLANK_MERMAID = [
  /^[ \t]*state[ \t]+"[ \t]*"[ \t]+as[ \t]+(\w+)/gm,
  /^[ \t]*(?:participant|actor)[ \t]+(\w+)[ \t]+as[ \t]*$/gm,
  /(?<![\w"])(\w+)(?:\(\[|\[\[|\(\(|\[|\(|\{)[ \t]*"[ \t]*"/g,
];

/**
 * The identifiers of the elements that a diagram draws without a visible name.
 * @param {string} source
 * @param {boolean} [mermaid]
 * @returns {string[]}
 */
export function blankNames(source, mermaid = false) {
  const text = source.replace(/\r\n/g, '\n');
  if (/^[ \t]*@startsalt/m.test(text)) return [];
  const found = mermaid
    ? BLANK_MERMAID.flatMap((pattern) => [...text.matchAll(pattern)].map((match) => match[1]))
    : [
      ...declarations(text).filter((one) => one.quoted && isBlank(one.display)).map((one) => one.id),
      ...[...text.matchAll(BLANK_SHORTHAND)].map((match) => match[1]),
    ];
  return [...new Set(found)];
}

const SKIPPED_LINE = /^(?:'|%%|!|@|(?:skinparam|hide|show|remove|restore|scale|left to right|top to bottom)\b)/;
const BLOCK_END = /^(?:end ?(?:note|legend|title|header|footer)|endlegend|endnote|endrnote|endhnote|end [rh]note)\b/;
const RELATION = /--|\.\.|->|<-|-\[|-(?:up|down|left|right|[udlr])-|==>/;
const AFTER_COLON = /^(?:[^:"]|"[^"]*"|::)*:(?!:)\s*(.*)$/;
const GROUP = /^(?:alt|else|opt|loop|par|group|break|critical|also|partition|box|if|elseif|while|repeat)\b(.*)$/;
const PIECES = /\\[nlrt]|<br\s*\/?>|%newline\(\)|%n\(\)/i;

/** The lines of one text as the picture breaks them, without links, stereotypes or creole marks. */
const piecesOf = (text) => text
  .replace(/\[\[[^\s\]{]+(?:\{[^}]*\})?\s*([^\]]*)\]\]/g, '$1')
  .replace(/<<[^>]*>>|«[^»]*»/g, ' ')
  .split(PIECES)
  .map((piece) => piece.replace(/\*\*|__|""|~|<\/?(?:b|i|u|s|w|color|size|font|back)\b[^<>]*>/gi, '').replace(/\s+/g, ' ').trim())
  .filter(Boolean);

/** The texts of one line of a wireframe: what its fields, buttons and cells show. */
const wireframeTexts = (line) => line.split('|').map((cell) => cell.replace(/\[[ xX]?\]|\([ xX]?\)|<[^<>]*>|[\[\]{}"^]/g, ' '));

/** The texts of one line outside notes, legends and class bodies. */
function lineTexts(line) {
  const titled = /^(?:title|header|footer|caption)\b[ \t:]*(.*)$/.exec(line);
  if (titled) return [titled[1]];
  const group = GROUP.exec(line);
  if (group) return [group[1].replace(/#\w+|"/g, ' ')];
  const divider = /^(?:==|\.\.\.|\|\|\|)(.*?)(?:==|\.\.\.|\|\|\|)$/.exec(line);
  if (divider) return [divider[1]];
  const activity = /^:(.*);$/.exec(line);
  if (activity) return [activity[1]];
  const texts = [...line.matchAll(/"([^"]*)"/g)].map((match) => match[1]);
  const named = /^\[([^\]]+)\]|^\(([^)]+)\)/.exec(line);
  if (named) texts.push(named[1] ?? named[2]);
  if (RELATION.test(line) || /^(?:[rh]?note\b|state\b|[\w.]+\s*:)/.test(line)) {
    const label = AFTER_COLON.exec(line);
    if (label) texts.push(label[1]);
  }
  return texts;
}

/**
 * The texts that a PlantUML or Mermaid source shows: names, relation labels, notes, legends, titles
 * and the texts of a wireframe, one entry for each line of the picture. Members of design and data
 * classes are code and are left out.
 * @param {string} source
 * @returns {string[]}
 */
export function labelsOf(source) {
  const salt = /^[ \t]*@startsalt/m.test(source);
  const found = [];
  const add = (text) => found.push(...piecesOf(text));
  let block = false;
  let body = '';
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    if (block) {
      if (BLOCK_END.test(line)) block = false;
      else add(line);
    } else if (body) {
      if (line === '}') body = '';
      else if (body === 'class' && !/[:(]|^(?:--|\.\.|==|__|\{)/.test(line)) add(line);
    } else if (!line || SKIPPED_LINE.test(line)) {
      continue;
    } else if (salt) {
      wireframeTexts(line).forEach(add);
    } else if (/^[rh]?note\b[^:"]*$/.test(line) || /^legend\b/.test(line)) {
      block = true;
    } else {
      const opened = /^(?:abstract\s+)?(class|entity|object|enum|interface|abstract)\b.*\{$/.exec(line);
      if (opened) body = opened[1] === 'class' ? 'class' : 'other';
      lineTexts(line).forEach(add);
    }
  }
  return found;
}

/** Commands of tools, which open a label that is a command line and not prose. */
const TOOLS = /^(?:npm|npx|yarn|pnpm|docker|git|php|composer|kubectl|prisma|pip|cargo)$/;
const WORD = /^\p{L}+(?:['’-]\p{L}+)*$/u;

/**
 * The words that texts pass as values: the arguments of calls and the items of lists of single
 * words, such as `id, name, total`.
 * @param {string[]} labels
 * @returns {Set<string>}
 */
export function valuesOf(labels) {
  const lists = labels.flatMap((label) => [
    ...[...label.matchAll(/[\p{L}\p{N}_]\(([^()]*)\)/gu)].map((match) => match[1]),
    ...(/^\p{L}+(?:\s*,\s*\p{L}+)+,?$/u.test(label) ? [label] : []),
  ]);
  return new Set(lists.flatMap((list) => list.match(/\p{L}+/gu) ?? []));
}

/**
 * Whether a text holds two or more words of a language, once what belongs to code is left out:
 * calls such as `name()`, routes, identifiers in camelCase, PascalCase, snake_case or UPPER_CASE,
 * file names, stereotypes, command lines, lists of single words such as parameters or `id / total`, a value with
 * its name such as `status open`, and names whose words are all capitalized.
 * @param {string} text
 * @param {Set<string>} [values] The words the same source passes as values.
 */
export function isProse(text, values = new Set()) {
  const cleaned = text
    .replace(/<<[^>]*>>|«[^»]*»|`[^`]*`/g, ' ')
    .replace(/\b[a-z]+:\/\/\S+/gi, ' ')
    .replace(/\b(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+\/\S*/g, ' ')
    .replace(/[\p{L}\p{N}_.]+\([^()]*\)/gu, ' ')
    .replace(/\{[^{}]*\}\S*/g, ' ');
  if (TOOLS.test(cleaned.trim().split(/\s+/)[0]) || /(?:^|[\s[])--[a-z]/.test(cleaned)) return false;
  return cleaned.split(/[,;|]|\s\/\s/).some((segment) => {
    const words = segment.split(/[\s()[\]"“”«»<>]+/)
      .map((part) => part.replace(/^[.:!?¿¡'’*-]+|[.:!?'’*-]+$/g, ''))
      .filter((part) => WORD.test(part) && !/.\p{Lu}/u.test(part));
    return words.filter((word) => word.length > 1).length >= 2
      && !words.every((word) => /^\p{Lu}/u.test(word)) && !(words.length === 2 && values.has(words[0]));
  });
}
