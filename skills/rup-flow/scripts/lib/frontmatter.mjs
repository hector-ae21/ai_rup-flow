/**
 * The values of front matter: how they are written and read, and the mistakes that make a YAML
 * reader reject a document or change its value. It is not a YAML parser.
 */

const BLOCK = /^[|>][+-]?\d?[+-]?(?:[ \t]+#.*)?$/;
const KEY = String.raw`(?:"[^"]*"|'[^']*'|[^\s"'#\[\]{}][^:]*?):(?=\s|$)`;
const ENTRY = new RegExp(`^ *(?:-[ \\t]+(?:${KEY})?|${KEY})(.*)$`);
const RESERVED = /^(?:[*&!%@`|>,}\]]|-[ \t])/;
const QUOTED = { '"': /^"(?:[^"\\]|\\[\s\S])*"/, "'": /^'(?:[^']|'')*'/ };

/** What a YAML reader would not read back as the same text when written without quotes. */
const UNSAFE = /^\s|\s$|^[-?:,[\]{}#&*!|>'"%@`]|:(?:\s|$)|\s#|["\u0000-\u001f\u007f\u2028\u2029]/;
const NOT_TEXT = /^(?:true|false|yes|no|on|off|null|~|[-+]?\.?\d[\d_.:eE+-]*|[-+]?\.(?:inf|nan))$/i;

/** A text as the value of a front matter key, in double quotes when YAML needs them. */
export const frontValue = (text) => (text !== '' && (UNSAFE.test(text) || NOT_TEXT.test(text)) ? JSON.stringify(text) : text);

/**
 * The text of a front matter value as written, without its quotes.
 * @param {string} written
 */
export function readValue(written) {
  const value = written.trim();
  if (/^'.*'$/.test(value)) return value.slice(1, -1).replace(/''/g, '\'');
  if (!/^".*"$/.test(value)) return value;
  try {
    return JSON.parse(value);
  } catch {
    return value.slice(1, -1);
  }
}

const indentOf = (line) => line.length - line.trimStart().length;
const trails = (rest) => rest.trim() !== '' && !/^\s+#/.test(rest);

/** Where the flow collection that opens a value ends, or -1 when it does not close. */
function closing(value) {
  let depth = 0;
  let quote = '';
  for (let at = 0; at < value.length; at++) {
    const char = value[at];
    if (quote) {
      if (char === '\\' && quote === '"') at++;
      else if (char === quote) quote = '';
    } else if ((char === '"' || char === '\'') && /[[{,:]\s*$/.test(value.slice(0, at))) quote = char;
    else if (char === '[' || char === '{') depth++;
    else if ((char === ']' || char === '}') && --depth === 0) return at + 1;
  }
  return -1;
}

/** What is wrong in the value that starts an entry; `whole` holds it with the lines that continue it. */
function problemOf(value, whole) {
  const [first] = value;
  if (first === '"' || first === '\'') {
    const found = QUOTED[first].exec(whole);
    if (!found) return 'a quote is not closed';
    return trails(whole.slice(found[0].length).split('\n')[0]) ? 'text follows the closing quote' : null;
  }
  if (first === '[' || first === '{') {
    const end = closing(whole);
    if (end < 0) return `"${first}" is not closed`;
    return trails(whole.slice(end).split('\n')[0]) ? `an unquoted value starts with "${first}"` : null;
  }
  if (RESERVED.test(value)) return `an unquoted value starts with "${first}"`;
  return /:(?:\s|$)/.test(value.replace(/(?:^|\s)#.*$/, '')) ? 'an unquoted value holds ": "' : null;
}

/**
 * @param {string} text A Markdown document.
 * @returns {{ line: number, problem: string }[]} `line` counts from 1 in the document.
 */
export function frontMatterProblems(text) {
  const match = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
  if (!match) return [];
  const lines = match[1].split(/\r?\n/);
  const found = [];
  for (let at = 0; at < lines.length; at++) {
    const line = lines[at];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (/^ *\t/.test(line)) {
      found.push({ line: at + 2, problem: 'a tab indents the line' });
      continue;
    }
    const value = ENTRY.exec(line)?.[1].trim();
    if (!value || value.includes('{{')) continue;
    const indent = indentOf(line);
    const continued = [];
    for (let next = at + 1; next < lines.length && (!lines[next].trim() || indentOf(lines[next]) > indent); next++) continued.push(lines[next]);
    if (BLOCK.test(value)) {
      at += continued.length;
      continue;
    }
    const problem = problemOf(value, [value, ...continued].join('\n'));
    if (problem) found.push({ line: at + 2, problem });
    if (/^["'[{]/.test(value)) at += continued.length;
  }
  return found;
}
