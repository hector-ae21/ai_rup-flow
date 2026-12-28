import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { applyIndex, indexBlock } from '../skills/rup-flow/scripts/lib/usecases.mjs';

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'rup-flow', 'scripts', 'rup.mjs');

function run(root, ...args) {
  return spawnSync(process.execPath, [CLI, ...args, '--root', root], { encoding: 'utf8' });
}

function project() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rup-flow-uc-'));
  assert.equal(run(root, 'init', '--project', 'Shop').status, 0);
  assert.equal(run(root, 'new', 'use-case', 'createOrder', '--title', 'Create order', '--actor', 'Customer', '--package', 'Ordering', '--includes', 'validateStock').status, 0);
  assert.equal(run(root, 'new', 'use-case', 'shipOrder', '--title', 'Ship order', '--actor', 'Warehouse', '--package', 'Fulfilment').status, 0);
  return root;
}

const read = (root, ...parts) => fs.readFileSync(path.join(root, 'docs/rup', ...parts), 'utf8');

test('the requirements card carries its front matter and no navigation to Pro-only cards', () => {
  const root = project();
  const card = read(root, '01-requirements/use-cases/createOrder/README.md');
  assert.match(card, /^package: Ordering$/m);
  assert.match(card, /^actor: Customer$/m);
  assert.doesNotMatch(card, /\| Overview \| Requirements \| Analysis/);
  assert.match(card, /rup-flow Pro/);
});

test('the free index lists every use case in a table without diagrams', () => {
  const root = project();
  const readme = read(root, '01-requirements/README.md');
  assert.match(readme, /\| ID \| Use case \| Actor \| Package \| Requirement \| Status \|/);
  assert.match(readme, /\| UC-001 \| \[Create order\]\(\.\/use-cases\/createOrder\/README\.md\) \| Customer \| Ordering \|/);
  assert.match(readme, /\| UC-002 \| \[Ship order\]/);
  assert.doesNotMatch(readme, /use-case-overview|use-cases-warehouse/);
  assert.equal((readme.match(/<!-- use-cases:start -->/g) ?? []).length, 1);
  assert.doesNotMatch(readme, /rup-flow:use-cases/);
  assert.deepEqual(fs.readdirSync(path.join(root, 'docs/rup/01-requirements')).filter((f) => f.endsWith('.puml')), []);
});

test('the full index block, used by Pro, adds the realization columns and the diagrams', () => {
  const config = { paths: { requirements: '01-requirements', analysis: '02-analysis', design: '03-design', implementation: '04-implementation' }, useCaseDir: 'use-cases' };
  const cases = [
    { name: 'a', id: 'UC-001', title: 'A', actors: ['Ann', 'Bob'], package: 'P', requirement: 'RF-001', status: 'draft', present: { analysis: true } },
  ];
  const block = indexBlock(cases, config, 'use-case-overview');
  assert.match(block, /\| Analysis \| Design \| Implementation \|/);
  assert.match(block, /use-case-overview\.svg/);
  assert.match(block, /use-cases-ann\.svg/);
});

test('applyIndex replaces the block in place or appends it', () => {
  const block = '<!-- use-cases:start -->\nX\n<!-- use-cases:end -->';
  const replaced = applyIndex(`# T\n\n## Use cases\n\n<!-- rup-flow:use-cases:start -->\nold\n<!-- rup-flow:use-cases:end -->\n\n## Next\n`, block);
  assert.match(replaced, /\nX\n/);
  assert.doesNotMatch(replaced, /old|rup-flow/);
  assert.match(replaced, /## Next/);
  assert.match(applyIndex('# T\n', block), /## Use cases/);
});
