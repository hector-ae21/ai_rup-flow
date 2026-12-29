import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'rup-flow');
const CLI = path.join(SKILL, 'scripts', 'rup.mjs');
const PRO_PATH = 'docs.harrechea.dev/rup-flow/pro/';

function run(...args) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rup-flow-edition-'));
  return { root, ...spawnSync(process.execPath, [CLI, ...args, '--root', root], { encoding: 'utf8' }) };
}

test('editions lists what is free and what is Pro, and exposes JSON', () => {
  const text = run('editions');
  assert.equal(text.status, 0, text.stderr);
  assert.match(text.stdout, /this installation: free/);
  assert.match(text.stdout, /\[x\] Simplified domain model/);
  assert.match(text.stdout, /\[ \] Eight palettes, custom colors and fonts {2}\(Pro\)/);
  assert.ok(text.stdout.includes(PRO_PATH));
  const json = JSON.parse(run('editions', '--json').stdout);
  assert.equal(json.edition, 'free');
  assert.ok(json.groups.some((g) => g.items.some((i) => i.tier === 'pro')));
});

test('the catalogue has three free diagrams and the rest are Pro', () => {
  const catalog = JSON.parse(fs.readFileSync(path.join(SKILL, 'editions.json'), 'utf8'));
  const diagrams = catalog.groups.find((g) => g.id === 'diagrams').items;
  assert.deepEqual(diagrams.filter((d) => d.tier === 'free').map((d) => d.id), ['domain-model-simple', 'specification', 'analysis-classes']);
  assert.ok(diagrams.filter((d) => d.tier === 'pro').length >= 10);
});

test('Pro-only commands and flags stop with the Pro address and exit 1', () => {
  const cases = [
    ['themes'], ['explore'], ['scan'], ['template', 'packs/nestjs/module.ts'],
    ['init', '--theme', 'ocean'], ['init', '--font', 'Arial'], ['init', '--color-primary', '#112233'],
    ['init', '--preview-png'], ['init', '--outputs', 'svg,html'], ['init', '--diagram-language', 'mermaid'],
  ];
  for (const args of cases) {
    const result = run(...args);
    assert.equal(result.status, 1, args.join(' '));
    assert.ok(result.stderr.includes('part of rup-flow Pro: ') && result.stderr.includes(PRO_PATH), args.join(' '));
  }
});

test('the free edition never ships a Pro implementation', () => {
  for (const missing of ['scripts/pro', 'scripts/lib/themes.mjs', 'scripts/lib/mermaid.mjs', 'scripts/lib/explorer.mjs', 'templates/mermaid', 'templates/design', 'templates/use-case/wireframes.puml', 'references/code-to-rup.md', 'references/rup-to-code.md']) {
    assert.ok(!fs.existsSync(path.join(SKILL, missing)), `${missing} belongs to Pro`);
  }
  assert.ok(!fs.existsSync(path.join(ROOT, 'agents')));
});

test('a Pro-only setting found in a free config is rejected, not silently honoured', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rup-flow-edition-'));
  fs.writeFileSync(path.join(root, 'rup.config.json'), JSON.stringify({ diagrams: { language: 'mermaid' } }));
  const result = spawnSync(process.execPath, [CLI, 'init', '--root', root], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Mermaid diagrams is part of rup-flow Pro/);
});

test('the usage text and the skill point to Pro', () => {
  const usage = run('help').stdout;
  assert.match(usage, /free edition/);
  assert.ok(usage.includes(PRO_PATH));
  assert.match(fs.readFileSync(path.join(SKILL, 'SKILL.md'), 'utf8'), /do not improvise the missing artifacts/);
});

test('version names the edition and the installed version, in text and in JSON', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(run('version').stdout.trim(), `rup-flow free ${pkg.version}`);
  assert.deepEqual(JSON.parse(run('version', '--json').stdout), { edition: 'free', version: pkg.version });
});

test('instruction targets cover the common agents and the portable fallback', () => {
  const listed = run('instructions').stdout;
  for (const name of ['agents', 'claude', 'gemini', 'copilot', 'cursor', 'windsurf', 'cline', 'roo', 'kilo', 'continue', 'junie', 'amazonq', 'zed', 'aider', 'portable']) {
    assert.ok(listed.split('\n').some((line) => line.startsWith(`${name} `)), name);
  }
});
