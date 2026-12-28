import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { STRINGS, canonical, localize } from '../skills/rup-flow/scripts/lib/language.mjs';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'rup-flow');
const CLI = path.join(SKILL, 'scripts', 'rup.mjs');
const TREES = { languages: { en: 'docs/en', es: 'docs/es' }, outDir: 'docs/en' };

const run = (root, ...args) => spawnSync(process.execPath, [CLI, ...args, '--root', root], { encoding: 'utf8' });
const read = (root, file) => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const write = (root, file, content) => {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), content);
};

/** A project with the given config, initialized, with one use case. */
function project(config) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rup-flow-languages-'));
  write(root, 'rup.config.json', JSON.stringify({ project: 'shop', ...config }));
  assert.equal(run(root, 'init').status, 0);
  assert.equal(run(root, 'new', 'use-case', 'createOrder').status, 0);
  return root;
}

test('every language of the table has the same keys, none of them empty', () => {
  const keys = Object.keys(STRINGS.en).sort();
  for (const [language, strings] of Object.entries(STRINGS)) {
    assert.deepEqual(Object.keys(strings).sort(), keys, language);
    for (const key of keys) assert.ok(strings[key], `${language}.${key}`);
  }
});

test('the headings and columns of every template are written in the document language', () => {
  const translated = new Set(Object.entries(STRINGS.en).filter(([key, value]) => STRINGS.es[key] !== value).map(([, value]) => value));
  for (const name of fs.readdirSync(path.join(SKILL, 'templates'), { recursive: true }).filter((file) => file.endsWith('.md'))) {
    const text = localize(fs.readFileSync(path.join(SKILL, 'templates', name), 'utf8').replace(/\r\n/g, '\n'), 'es');
    const left = text.replace(/^```[\s\S]*?^```/gm, '').split('\n').flatMap((line) => {
      if (/^#{1,6} /.test(line)) return [line.replace(/^#+ /, '')];
      return line.startsWith('|') ? line.split('|').map((cell) => cell.trim()) : [];
    }).filter((words) => translated.has(words));
    assert.deepEqual(left, [], name);
  }
  assert.equal(canonical('Paquete'), 'package');
});

test('two trees are written, indexed and checked by plain commands', () => {
  const root = project(TREES);
  for (const tree of ['docs/en', 'docs/es']) assert.ok(fs.existsSync(path.join(root, tree, '01-requirements/use-cases/createOrder/README.md')), tree);
  assert.match(read(root, 'docs/es/01-requirements/use-cases/createOrder/README.md'), /## Información del caso de uso/);
  assert.match(read(root, 'docs/es/01-requirements/README.md'), /Caso de uso/);
  const index = run(root, 'index');
  assert.match(index.stdout, /== index \(en\) ==[\s\S]*== index \(es\) ==/);
  const check = run(root, 'check');
  assert.equal(check.status, 0, check.stdout);
  assert.doesNotMatch(check.stdout, /differ|missing, docs/);
});

test('check compares the trees: documents, ids, diagrams and rows of tables', () => {
  const root = project(TREES);
  const card = 'docs/es/01-requirements/use-cases/createOrder/README.md';
  write(root, card, read(root, card).replace('id: UC-001', 'id: UC-007').replace('# UC-001', '# UC-007').replace('| Actor | Actor |', '| Actor | Actor |\n| Actor | Actor |'));
  const diagram = 'docs/es/01-requirements/use-cases/createOrder/specification.puml';
  write(root, diagram, read(root, diagram).replace('@enduml', 'Extra --> Other\n@enduml'));
  fs.rmSync(path.join(root, 'docs/es/01-requirements/actors.md'));
  const { stdout } = run(root, 'check');
  assert.match(stdout, /docs\/es\/01-requirements\/actors\.md: missing, docs\/en has it/);
  assert.match(stdout, /createOrder\/README\.md: ids differ from docs\/en: UC-001, UC-007/);
  assert.match(stdout, /createOrder\/README\.md: rows of tables differ/);
  assert.match(stdout, /createOrder\/specification\.puml: diagrams differ/);
});

/** A base line with one use case, and a second line next to it that holds no document of its own. */
function lines(base) {
  const line = project({ outDir: 'docs/rup' });
  const other = path.join(line, '..', `${path.basename(line)}-next`);
  write(other, 'rup.config.json', JSON.stringify({ project: 'shop', outDir: 'docs/rup', base: base(line) }));
  return { line, other };
}

test('a line with a folder as base reads the documents it lacks from there', () => {
  const { line, other } = lines((folder) => `../${path.basename(folder)}`);
  const check = run(other, 'check');
  assert.equal(check.status, 0, check.stdout + check.stderr);
  assert.match(check.stdout, /inherited: \d+ documents from \.\./);
  assert.doesNotMatch(check.stdout, /missing|broken/);
  assert.equal(run(other, 'index').status, 0);
  assert.ok(!fs.existsSync(path.join(other, 'docs/rup/01-requirements/use-cases/createOrder')), 'inherited documents are not copied');
  const added = run(other, 'new', 'use-case', 'cancelOrder');
  assert.match(added.stdout, /id: UC-002/);
  assert.ok(!fs.existsSync(path.join(line, 'docs/rup/01-requirements/use-cases/cancelOrder')), 'the base is not written');
});

test('a git ref serves as base, and a ref that does not exist is reported', (context) => {
  if (spawnSync('git', ['--version']).status !== 0) {
    context.skip('git is not installed');
    return;
  }
  const root = project({ outDir: 'docs/rup' });
  const git = (...args) => {
    const result = spawnSync('git', ['-C', root, '-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...args], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  git('init', '--quiet');
  git('add', '.');
  git('commit', '--quiet', '-m', 'base');
  git('branch', 'full');
  fs.rmSync(path.join(root, 'docs'), { recursive: true });
  write(root, 'rup.config.json', JSON.stringify({ project: 'shop', outDir: 'docs/rup', base: 'full' }));
  const found = run(root, 'check');
  assert.equal(found.status, 0, found.stdout + found.stderr);
  assert.match(found.stdout, /inherited: \d+ documents from full/);
  write(root, 'rup.config.json', JSON.stringify({ project: 'shop', outDir: 'docs/rup', base: 'origin/nope' }));
  const absent = run(root, 'check');
  assert.equal(absent.status, 1);
  assert.match(absent.stderr, /base "origin\/nope" is neither a folder nor a git ref/);
});
