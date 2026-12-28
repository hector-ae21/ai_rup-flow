import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'rup-flow');
const temporary = (prefix) => fs.mkdtempSync(path.join(os.tmpdir(), `rup-flow-${prefix}-`));

const FAKE = `import fs from 'node:fs';
import path from 'node:path';

export const extension = {
  commands: {
    greet: {
      usage: 'greet <name>    write a greeting',
      run({ args, rel, dirOf, writeTemplate, writeIndex, report }) {
        const target = path.join(dirOf('requirements'), 'greeting.md');
        const result = writeTemplate('requirements/actors.md', target, {});
        report('greet', { name: args[0], created: result.created.map(rel), index: writeIndex() });
      },
    },
    init: { usage: 'init            replaced', run() { throw new Error('a built-in command was replaced'); } },
  },
  checks: [({ root, flags, errors, warnings, advice }) => {
    if (fs.existsSync(path.join(root, 'advise'))) advice.push('advice from the extension');
    (flags.strict ? errors : warnings).push('seen by the extension');
    if (fs.existsSync(path.join(root, 'broken'))) errors.push('broken marker');
  }],
  transformIndex: (block, { cases }) => block.replace('\\n', \`\\nCases: \${cases.length}\\n\`),
  initFiles: [['requirements/actors.md', 'quality', 'extra.md']],
  templateVars: () => ({ project: 'ignored', extra: 'from the extension' }),
};
`;

/** A copy of the skill, with an extension when its source is given. */
function skill(source) {
  const dir = temporary('skill');
  fs.cpSync(SKILL, dir, { recursive: true });
  if (source !== undefined) {
    fs.mkdirSync(path.join(dir, 'scripts', 'pro'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'scripts', 'pro', 'index.mjs'), source);
  }
  return path.join(dir, 'scripts', 'rup.mjs');
}

const run = (cli, root, ...args) => spawnSync(process.execPath, [cli, ...args, '--root', root], { encoding: 'utf8' });
const readme = (root) => fs.readFileSync(path.join(root, 'docs/rup/01-requirements/README.md'), 'utf8');

test('an extension adds a command and its usage line, without replacing a built-in one', () => {
  const cli = skill(FAKE);
  const root = temporary('project');
  assert.match(run(cli, root, 'help').stdout, /Extension commands:\n {2}greet <name> {4}write a greeting/);
  assert.equal(run(cli, root, 'init').status, 0);
  const result = run(cli, root, 'greet', 'Ann');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /name: Ann/);
  assert.ok(fs.existsSync(path.join(root, 'docs/rup/01-requirements/greeting.md')));
});

test('an extension adds init files, template variables, an index transformer and checks', () => {
  const cli = skill(FAKE);
  const root = temporary('project');
  assert.equal(run(cli, root, 'init', '--project', 'Shop').status, 0);
  assert.ok(fs.existsSync(path.join(root, 'docs/rup/05-quality/extra.md')));
  assert.match(fs.readFileSync(path.join(root, 'docs/rup/README.md'), 'utf8'), /^# Shop/);
  assert.equal(run(cli, root, 'new', 'use-case', 'createOrder').status, 0);
  assert.match(readme(root), /Cases: 1/);
  const check = run(cli, root, 'check');
  assert.equal(check.status, 0, check.stdout);
  assert.match(check.stdout, /seen by the extension/);
  assert.doesNotMatch(check.stdout, /index is stale/);
  assert.equal(run(cli, root, 'check', '--strict').status, 1);
  fs.writeFileSync(path.join(root, 'broken'), '');
  assert.equal(run(cli, root, 'check').status, 1);
});

test('a module without registrations, or none, leaves the command line as it is', () => {
  const plain = skill();
  const empty = skill('export const extension = {};\n');
  for (const cli of [plain, empty]) {
    const root = temporary('project');
    assert.equal(run(cli, root, 'init').status, 0);
    assert.equal(run(cli, root, 'new', 'use-case', 'createOrder').status, 0);
    assert.equal(run(cli, root, 'check').status, 0);
    assert.doesNotMatch(readme(root), /Cases:/);
    assert.doesNotMatch(run(cli, root, 'greet').stdout, /Extension commands|name:/);
  }
  assert.equal(run(plain, temporary('project'), 'help').stdout, run(plain, temporary('project'), 'greet').stdout);
});

test('advice is printed and never fails, not even with --strict', () => {
  const cli = skill("export const extension = { checks: [({ advice }) => { advice.push('a suggestion'); }] };\n");
  const root = temporary('project');
  assert.equal(run(cli, root, 'init').status, 0);
  assert.equal(run(cli, root, 'new', 'use-case', 'createOrder').status, 0);
  const plain = skill();
  const strict = run(plain, root, 'check', '--strict').status;
  const result = run(cli, root, 'check', '--strict');
  assert.match(result.stdout, /advice: 1\n {2}- a suggestion/);
  assert.equal(result.status, strict);
  assert.doesNotMatch(run(plain, root, 'check').stdout, /advice/);
});

test('the written hook runs after init and the index, not after check', () => {
  const cli = skill("import fs from 'node:fs';\nimport path from 'node:path';\nexport const extension = { written: ({ root }) => fs.appendFileSync(path.join(root, 'written'), 'x') };\n");
  const root = temporary('project');
  const count = () => fs.readFileSync(path.join(root, 'written'), 'utf8').length;
  assert.equal(run(cli, root, 'init').status, 0);
  assert.equal(count(), 1);
  assert.equal(run(cli, root, 'index').status, 0);
  assert.equal(count(), 2);
  assert.equal(run(cli, root, 'check').status, 0);
  assert.equal(count(), 2);
});

test('the init hook changes what init writes and stores, and embedded diagrams are expected rendered', () => {
  const cli = skill(`export const extension = {
  init: ({ plan }) => ({ plan: plan.filter(([, discipline]) => discipline !== 'analysis'), settings: { size: 'small' }, notes: { size: 'small project' } }),
  embedded: (base) => [{ file: base + '/README.md', name: 'flow', source: '@startuml\\nA -> B\\n@enduml\\n' }],
};
`);
  const root = temporary('project');
  const result = run(cli, root, 'init');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /size: small project/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'rup.config.json'), 'utf8')).size, 'small');
  assert.ok(!fs.existsSync(path.join(root, 'docs/rup/02-analysis/README.md')));
  assert.match(run(cli, root, 'check').stdout, /no rendered SVG of its "flow" diagram/);
  for (const number of ['01', '02']) fs.writeFileSync(path.join(root, `docs/rup/flow-${number}.svg`), '<svg/>');
  assert.doesNotMatch(run(cli, root, 'check').stdout, /no rendered SVG of its "flow" diagram/);
});
