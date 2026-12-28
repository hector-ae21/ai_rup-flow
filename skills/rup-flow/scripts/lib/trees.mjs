import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { isProse, labelsOf, valuesOf } from './diagrams.mjs';

const DOCUMENT = /\.(md|puml|plantuml|mmd|csv)$/;
const SOURCE = /\.(puml|plantuml|mmd)$/;
/** Files that only the primary tree holds, so that trees are not asked to repeat them. */
const PRIMARY_ONLY = /(^|\/)(entry-points\.csv)$/;

const posix = (file) => file.split(path.sep).join('/');

function walk(directory, base = directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(full, base) : [posix(path.relative(base, full))];
  }).sort();
}

/**
 * The documentation trees a command covers, the primary one first: one for each entry of
 * `languages` in the config, or the single one of `outDir`.
 * @param {object} config Resolved configuration.
 * @returns {{ docLanguage: string, outDir: string }[]}
 */
export function treesOf(config) {
  const own = { docLanguage: config.docLanguage, outDir: config.outDir };
  if (!config.languages) return [own];
  const others = Object.entries(config.languages).filter(([, outDir]) => outDir !== config.outDir)
    .map(([docLanguage, outDir]) => ({ docLanguage, outDir }));
  return [own, ...others];
}

/** Runs git in a folder; null when it fails. */
function git(cwd, args, input) {
  const result = spawnSync('git', ['-C', cwd, ...args], { input, maxBuffer: 256 * 1024 * 1024 });
  return result.status === 0 ? result.stdout : null;
}

/** The files of a folder as a git ref holds them, by path relative to it. */
function filesOfRef(root, ref, folder) {
  const prefix = `${String(git(root, ['rev-parse', '--show-prefix']) ?? '').trim()}${folder}/`;
  const listed = String(git(root, ['ls-tree', '-r', '-z', '--full-tree', ref, '--', prefix]) ?? '').split('\0').filter(Boolean)
    .map((line) => ({ id: line.split('\t')[0].split(' ')[2], name: line.slice(line.indexOf('\t') + 1).slice(prefix.length) }));
  if (!listed.length) return new Map();
  const output = git(root, ['cat-file', '--batch'], listed.map((entry) => `${entry.id}\n`).join(''));
  const files = new Map();
  let at = 0;
  for (const { name } of listed) {
    const end = output.indexOf(10, at);
    const size = Number(output.subarray(at, end).toString().split(' ')[2]);
    files.set(name, output.subarray(end + 1, end + 1 + size));
    at = end + size + 2;
  }
  return files;
}

/** Reads the documentation of the base line: a folder holding that project, or a git ref. */
function baseReader(root, base) {
  const folder = path.resolve(root, base);
  if (fs.existsSync(folder) && fs.statSync(folder).isDirectory()) {
    return (tree) => new Map(walk(path.join(folder, tree)).map((name) => [name, fs.readFileSync(path.join(folder, tree, name))]));
  }
  if (git(root, ['rev-parse', '--verify', '--quiet', `${base}^{commit}`]) === null) {
    throw new Error(`base "${base}" is neither a folder nor a git ref of this repository; fetch it (git fetch origin <branch>) or correct "base" in rup.config.json`);
  }
  return (tree) => filesOfRef(root, base, tree);
}

function put(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

/**
 * What a command of a line with a `base` works on: a temporary project holding, for each tree, the
 * documents of the base line under those of this one, which win. `inherited` holds the files taken
 * from the base; `close` copies back what a command wrote, when asked, and removes the folder.
 * Without a base it is the project itself.
 * @param {string} root
 * @param {object} config
 * @returns {{ root: string, inherited: Set<string>, documents: number, close: (write: boolean) => void }}
 */
export function openView(root, config) {
  if (!config.base) return { root, inherited: new Set(), documents: 0, close: () => {} };
  const trees = treesOf(config).map((tree) => posix(path.relative(root, path.resolve(root, tree.outDir))));
  const outside = trees.find((tree) => tree.startsWith('..') || path.isAbsolute(tree));
  if (outside) throw new Error(`base needs the documentation inside the project, got outDir "${outside}"`);
  const read = baseReader(root, config.base);
  const view = fs.mkdtempSync(path.join(os.tmpdir(), 'rup-flow-view-'));
  const remove = () => fs.rmSync(view, { recursive: true, force: true });
  process.on('exit', remove);
  const inherited = new Set();
  let total = 0;
  for (const tree of trees) {
    const own = new Set(walk(path.join(root, tree)));
    for (const [name, content] of read(tree)) {
      if (name.split('/').at(-1).startsWith('.')) continue;
      total++;
      const rendering = name.replace(/(\.preview)?\.(svg|png)$/, '');
      const redrawn = rendering !== name && [...own].some((file) => SOURCE.test(file) && file.replace(SOURCE, '') === rendering.replace(/-\d\d$/, ''));
      if (own.has(name) || redrawn) continue;
      const target = path.join(view, tree, name);
      put(target, content);
      inherited.add(target);
    }
    for (const name of own) put(path.join(view, tree, name), fs.readFileSync(path.join(root, tree, name)));
  }
  if (!total) {
    remove();
    throw new Error(`base "${config.base}" has no documentation under ${trees.join(', ')}`);
  }
  const config0 = path.join(root, 'rup.config.json');
  if (fs.existsSync(config0)) put(path.join(view, 'rup.config.json'), fs.readFileSync(config0));
  const snapshot = new Map(walk(view).map((name) => [name, fs.readFileSync(path.join(view, name))]));

  return {
    root: view,
    inherited,
    documents: [...inherited].filter((file) => DOCUMENT.test(file)).length,
    close: (write) => {
      if (write) {
        const after = new Set(walk(view));
        for (const name of after) {
          const content = fs.readFileSync(path.join(view, name));
          if (!snapshot.get(name)?.equals(content)) put(path.join(root, name), content);
        }
        for (const name of snapshot.keys()) if (!after.has(name)) fs.rmSync(path.join(root, name), { force: true });
      }
      remove();
    },
  };
}

const IDENTIFIER = /\b(?:UC|RF|RNF|RN|DEC|TC|Q)-\d+\b/g;
/** What sits inside an arrow without being part of it: its style and direction. */
const ARROW_STYLE = /([-.])(?:\[[^\]]*\]|up|down|left|right|[udlr](?=[-.]))+/g;
const ARROW = /[-.=]{2,}|->|<-/g;

/** The number of relations each diagram of a document draws, the diagram of a source file included. */
function relationsOf(name, text) {
  const sources = SOURCE.test(name) ? [['', text]]
    : [...text.matchAll(/^```plantuml[ \t]+([a-z][a-z0-9-]*)[ \t]*\n([\s\S]*?)\n```/gm)].map((m) => [m[1], m[2]]);
  return sources.map(([diagram, source]) => [diagram, source.split('\n').filter((line) => !/^\s*'|^\s*%%/.test(line))
    .reduce((total, line) => total + (line.replace(/"[^"]*"/g, '""').split(/\s:\s/)[0].replace(ARROW_STYLE, '$1').match(ARROW)?.length ?? 0), 0)]);
}

/** The number of data rows of each table of a Markdown document. */
function tableRows(text) {
  const tables = [];
  let rows = null;
  for (const line of text.replace(/^```[\s\S]*?^```/gm, '').split('\n')) {
    if (line.startsWith('|')) rows = rows === null ? -1 : rows + 1;
    else if (rows !== null) {
      tables.push(rows);
      rows = null;
    }
  }
  if (rows !== null) tables.push(rows);
  return tables;
}

/** The cells of the tables of a document, but for the columns that hold names of tests, which are code. */
function cellsOf(text) {
  const found = [];
  let tests = null;
  for (const line of text.replace(/^```[\s\S]*?^```/gm, '').split('\n')) {
    if (!line.startsWith('|')) { tests = null; continue; }
    const cells = line.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').split('|').map((cell) => cell.trim());
    if (tests === null) tests = new Set(cells.flatMap((cell, at) => (/^(test|prueba)$/i.test(cell) ? [at] : [])));
    found.push(...cells.filter((_, at) => !tests.has(at)).flatMap((cell) => cell.split(/<br\s*\/?>/)));
  }
  return found;
}

/** The texts of a document a reader sees in its diagrams and tables, without what is code. */
function proseOf(name, text) {
  const sources = SOURCE.test(name) ? [text] : [...text.matchAll(/^```plantuml[ \t]+[a-z][a-z0-9-]*[ \t]*\n([\s\S]*?)\n```/gm)].map((match) => match[1]);
  const drawn = sources.flatMap((source) => {
    const labels = labelsOf(source);
    const values = valuesOf(labels);
    return labels.filter((label) => isProse(label, values));
  });
  return new Set([...drawn, ...(name.endsWith('.md') ? cellsOf(text).filter((cell) => isProse(cell)) : [])]);
}

/** The first two letters of a language code, so that `es` and `es-ES` count as one language. */
const spoken = (docLanguage) => String(docLanguage).slice(0, 2).toLowerCase();

/**
 * How the trees of the languages of one project differ from the primary one: documents,
 * identifiers, diagrams and rows of tables; and the labels of two or more words that a tree of
 * another language keeps as the primary one writes them.
 * @param {string} root
 * @param {{ outDir: string, docLanguage: string }[]} trees The primary tree first.
 * @returns {string[]}
 */
export function compareTrees(root, trees) {
  const documents = (tree) => walk(path.resolve(root, tree.outDir)).filter((name) => DOCUMENT.test(name) && !PRIMARY_ONLY.test(name));
  const read = (tree, name) => fs.readFileSync(path.resolve(root, tree.outDir, name), 'utf8').replace(/\r\n/g, '\n');
  const [primary, ...others] = trees;
  const own = documents(primary);
  const found = [];
  for (const other of others) {
    const theirs = new Set(documents(other));
    const show = (tree, name) => `${tree.outDir}/${name}`;
    for (const name of own.filter((file) => !theirs.has(file))) found.push(`${show(other, name)}: missing, ${primary.outDir} has it`);
    for (const name of [...theirs].filter((file) => !own.includes(file))) found.push(`${show(primary, name)}: missing, ${other.outDir} has it`);
    for (const name of own.filter((file) => theirs.has(file))) {
      const [a, b] = [read(primary, name), read(other, name)];
      const ids = (text) => new Set(text.match(IDENTIFIER));
      const [left, right] = [ids(a), ids(b)];
      const differing = [...new Set([...left, ...right])].filter((id) => !left.has(id) || !right.has(id)).sort();
      if (differing.length) found.push(`${show(other, name)}: ids differ from ${primary.outDir}: ${differing.join(', ')}`);
      const [drawn, redrawn] = [relationsOf(name, a), relationsOf(name, b)];
      if (JSON.stringify(drawn) !== JSON.stringify(redrawn)) {
        const count = (list) => list.map(([diagram, total]) => `${diagram ? `${diagram} ` : ''}${total}`).join(', ') || 'none';
        found.push(`${show(other, name)}: diagrams differ from ${primary.outDir}: relations ${count(redrawn)}, there ${count(drawn)}`);
      }
      if (spoken(primary.docLanguage) !== spoken(other.docLanguage)) {
        const originals = proseOf(name, a);
        const kept = [...proseOf(name, b)].filter((label) => originals.has(label));
        if (kept.length) found.push(`${show(other, name)}: ${kept.length} label(s) of two or more words are the same as in ${primary.outDir}, such as ${kept.slice(0, 3).map((label) => `"${label}"`).join(', ')}: write them in the language of the tree`);
      }
      if (name.endsWith('.md')) {
        const [rows, translated] = [tableRows(a), tableRows(b)];
        if (rows.join() !== translated.join()) found.push(`${show(other, name)}: rows of tables differ from ${primary.outDir}: ${translated.join(', ') || 'none'}, there ${rows.join(', ') || 'none'}`);
      } else if (name.endsWith('.csv')) {
        const lines = (text) => text.split('\n').filter((line) => line.trim()).length;
        if (lines(a) !== lines(b)) found.push(`${show(other, name)}: rows differ from ${primary.outDir}`);
      }
    }
  }
  return found;
}
