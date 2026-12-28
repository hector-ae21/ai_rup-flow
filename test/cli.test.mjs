import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.resolve(HERE, '..', 'skills', 'rup-flow', 'scripts', 'rup.mjs');

function run(root, ...args) {
  return spawnSync(process.execPath, [CLI, ...args, '--root', root], { encoding: 'utf8' });
}

function workspace() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'rup-flow-'));
}

test('init creates the free skeleton in the requested output directory and is idempotent', () => {
  const root = workspace();
  const first = run(root, 'init', '--out', 'documentation/rup', '--lang', 'es', '--project', 'shop');
  assert.equal(first.status, 0, first.stderr);
  assert.ok(fs.existsSync(path.join(root, 'rup.config.json')));
  assert.ok(fs.existsSync(path.join(root, 'documentation/rup/00-domain-model/domain-model-simple.puml')));
  assert.ok(fs.existsSync(path.join(root, 'documentation/rup/02-analysis/class-diagram.puml')));
  assert.ok(fs.existsSync(path.join(root, 'documentation/rup/05-quality/open-questions.md')));
  const config = JSON.parse(fs.readFileSync(path.join(root, 'rup.config.json'), 'utf8'));
  assert.equal(config.docLanguage, 'es');
  assert.equal(config.outDir, 'documentation/rup');
  assert.equal('theme' in config, false);

  const second = run(root, 'init');
  assert.match(second.stdout, /created: 0/);
});

test('init leaves the Pro artifacts out and says so', () => {
  const root = workspace();
  const result = run(root, 'init');
  assert.match(result.stdout, /available in Pro: \d+ artifact/);
  assert.match(result.stdout, /ai_rup-flow-docs/);
  const base = path.join(root, 'docs/rup');
  for (const missing of ['00-domain-model/domain-model.puml', '03-design', '04-implementation', '05-quality/traceability.csv', '05-quality/audit.md']) {
    assert.ok(!fs.existsSync(path.join(base, missing)), `${missing} belongs to Pro`);
  }
  assert.match(fs.readFileSync(path.join(base, 'README.md'), 'utf8'), /rup-flow Pro\]\(https:\/\/hector-ae21\.github\.io\/ai_rup-flow-docs\/latest\/pro\//);
});

test('custom folder names from the config are honoured', () => {
  const root = workspace();
  fs.writeFileSync(path.join(root, 'rup.config.json'), JSON.stringify({
    outDir: 'out', paths: { requirements: 'req', analysis: 'ana', design: 'des' }, useCaseDir: 'cases',
  }));
  assert.equal(run(root, 'init').status, 0);
  const created = run(root, 'new', 'use-case', 'createOrder', '--title', 'Create order');
  assert.equal(created.status, 0, created.stderr);
  assert.ok(fs.existsSync(path.join(root, 'out/req/cases/createOrder/specification.puml')));
  assert.ok(fs.existsSync(path.join(root, 'out/req/cases/createOrder/README.md')));
  assert.ok(!fs.existsSync(path.join(root, 'out/ana/cases')), 'analysis cards belong to Pro');
  assert.ok(!fs.existsSync(path.join(root, 'out/des')), 'design belongs to Pro');
});

test('new use-case assigns sequential ids and lists them in the index', () => {
  const root = workspace();
  run(root, 'init');
  run(root, 'new', 'use-case', 'createOrder');
  run(root, 'new', 'use-case', 'cancelOrder');
  const card = fs.readFileSync(path.join(root, 'docs/rup/01-requirements/use-cases/cancelOrder/README.md'), 'utf8');
  assert.match(card, /^id: UC-002/m);
  assert.doesNotMatch(card, /## Wireframes/);
  const index = fs.readFileSync(path.join(root, 'docs/rup/01-requirements/README.md'), 'utf8');
  assert.match(index, /\| UC-001 \| \[createOrder\]/);
  assert.match(index, /\| UC-002 \| \[cancelOrder\]/);
  assert.doesNotMatch(index, /use-case-overview/);
});

test('new use-case rejects invalid names', () => {
  const root = workspace();
  run(root, 'init');
  assert.notEqual(run(root, 'new', 'use-case', 'create order').status, 0);
});

test('check passes on a fresh project and fails on broken links and unbalanced diagrams', () => {
  const root = workspace();
  run(root, 'init');
  run(root, 'new', 'use-case', 'createOrder');
  const clean = run(root, 'check');
  assert.equal(clean.status, 0, clean.stdout);
  assert.doesNotMatch(clean.stdout, /Tip: /);

  const card = path.join(root, 'docs/rup/01-requirements/use-cases/createOrder/README.md');
  fs.appendFileSync(card, '\n[missing](./nope.md)\n');
  fs.writeFileSync(path.join(root, 'docs/rup/00-domain-model/domain-model-simple.puml'), '@startuml\nclass A\n');
  const broken = run(root, 'check');
  assert.equal(broken.status, 1);
  assert.match(broken.stdout, /broken link/);
  assert.match(broken.stdout, /unbalanced/);
});

test('check reports a stale index and index fixes it', () => {
  const root = workspace();
  run(root, 'init');
  run(root, 'new', 'use-case', 'createOrder', '--package', 'Ordering');
  const file = path.join(root, 'docs/rup/01-requirements/use-cases/createOrder/README.md');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('package: Ordering', 'package: Sales'));
  assert.match(run(root, 'check').stdout, /use-case index is stale/);
  assert.equal(run(root, 'index').status, 0);
  assert.doesNotMatch(run(root, 'check').stdout, /use-case index is stale/);
});

test('render fails clearly when the PlantUML server is unreachable', () => {
  const root = workspace();
  run(root, 'init');
  const result = run(root, 'render', '--plantuml-url', 'http://127.0.0.1:1');
  assert.equal(result.status, 1);
  assert.match(result.stdout, /failed:/);
});

test('init creates a project root that does not exist yet', () => {
  const root = path.join(workspace(), 'new', 'project');
  const result = run(root, 'init');
  assert.equal(result.status, 0, result.stderr);
  assert.ok(fs.existsSync(path.join(root, 'rup.config.json')));
});

test('server accepts up, down and health only, and health starts nothing', () => {
  const root = workspace();
  const health = run(root, 'server', 'health', '--plantuml-url', 'http://127.0.0.1:1');
  assert.equal(health.status, 1);
  assert.match(health.stderr, /PlantUML server not usable at http:\/\/127\.0\.0\.1:1/);
  for (const args of [['server'], ['server', 'status']]) {
    const result = run(root, ...args);
    assert.equal(result.status, 1, args.join(' '));
    assert.match(result.stderr, /Use "server up", "server down" or "server health"/);
  }
});

test('init keeps an absolute code root out of the config', () => {
  const root = workspace();
  const code = workspace();
  assert.equal(run(root, 'init', '--code-root', code).status, 0);
  const { codeRoot } = JSON.parse(fs.readFileSync(path.join(root, 'rup.config.json'), 'utf8'));
  assert.equal(codeRoot, path.relative(root, code).split(path.sep).join('/'));
});

test('a use case takes its origin from the option or the config', () => {
  const root = workspace();
  run(root, 'init');
  const card = (name) => fs.readFileSync(path.join(root, `docs/rup/01-requirements/use-cases/${name}/README.md`), 'utf8');
  run(root, 'new', 'use-case', 'createOrder');
  assert.match(card('createOrder'), /^origin: requirements\nsourceOfTruth: model$/m);
  run(root, 'new', 'use-case', 'cancelOrder', '--origin', 'code');
  assert.match(card('cancelOrder'), /^origin: code\nsourceOfTruth: code$/m);
  const file = path.join(root, 'rup.config.json');
  fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, 'utf8')), origin: 'code' }));
  run(root, 'new', 'use-case', 'payOrder');
  assert.match(card('payOrder'), /^origin: code$/m);
  assert.equal(run(root, 'new', 'use-case', 'shipOrder', '--origin', 'guess').status, 1);
});
