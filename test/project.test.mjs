import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'rup-flow', 'scripts', 'rup.mjs');

const workspace = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rup-flow-project-'));
const runIn = (cwd, ...args) => spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: 'utf8' });
const config = (root) => JSON.parse(fs.readFileSync(path.join(root, 'rup.config.json'), 'utf8'));

test('a command run from a subfolder works on the project above it', () => {
  const root = workspace();
  assert.equal(runIn(root, 'init').status, 0);
  const sub = path.join(root, 'docs/rup/01-requirements');
  assert.equal(runIn(sub, 'new', 'use-case', 'createOrder').status, 0);
  assert.equal(runIn(sub, 'init').status, 0);
  assert.ok(fs.existsSync(path.join(sub, 'use-cases/createOrder/README.md')));
  assert.equal(fs.existsSync(path.join(sub, 'docs')), false);
  assert.equal(fs.existsSync(path.join(sub, 'rup.config.json')), false);
});

test('a command that needs a project fails without one and writes nothing', () => {
  const root = workspace();
  for (const args of [['new', 'use-case', 'createOrder'], ['index'], ['check'], ['render']]) {
    const result = runIn(root, ...args);
    assert.equal(result.status, 1, args.join(' '));
    assert.match(result.stderr, /No rup\.config\.json found/);
  }
  assert.deepEqual(fs.readdirSync(root), []);
  for (const args of [['help'], ['version'], ['editions'], ['config']]) assert.equal(runIn(root, ...args).status, 0, args.join(' '));
});

test('init reads code from src when it exists, unless told otherwise', () => {
  const plain = workspace();
  runIn(plain, 'init');
  assert.equal(config(plain).codeRoot, '.');
  const withSrc = workspace();
  fs.mkdirSync(path.join(withSrc, 'src'));
  runIn(withSrc, 'init');
  assert.equal(config(withSrc).codeRoot, 'src');
  const told = workspace();
  fs.mkdirSync(path.join(told, 'src'));
  runIn(told, 'init', '--code-root', 'app');
  assert.equal(config(told).codeRoot, 'app');
});

test('the Pro tip is printed by init only', () => {
  const root = workspace();
  assert.match(runIn(root, 'init').stdout, /Tip: /);
  for (const args of [['new', 'use-case', 'createOrder'], ['index'], ['check']]) assert.doesNotMatch(runIn(root, ...args).stdout, /Tip: /, args.join(' '));
});
