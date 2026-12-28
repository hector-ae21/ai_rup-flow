import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { writtenLine } from '../skills/rup-flow/scripts/lib/plantuml.mjs';

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'rup-flow', 'scripts', 'rup.mjs');
const run = (root, ...args) => spawnSync(process.execPath, [CLI, ...args, '--root', root], { encoding: 'utf8' });
const temporary = () => fs.mkdtempSync(path.join(os.tmpdir(), 'docs-fixes-'));

/** Runs the CLI without blocking the process, which also serves PlantUML. */
const runAsync = (root, ...args) => new Promise((resolve) => {
  const child = spawn(process.execPath, [CLI, ...args, '--root', root]);
  let stdout = '';
  child.stdout.on('data', (chunk) => { stdout += chunk; });
  child.on('close', (status) => resolve({ status, stdout }));
});

/** A PlantUML stand-in: fails a source that says "broken" and has no font but its own. */
async function server(t) {
  const instance = http.createServer((request, response) => {
    let source = '';
    request.on('data', (chunk) => { source += chunk; });
    request.on('end', () => {
      if (source.includes('broken')) {
        const line = source.split('\n').findIndex((text) => text.includes('broken'));
        response.writeHead(400, { 'x-plantuml-diagram-error': 'Syntax Error?', 'x-plantuml-diagram-error-line': String(line) });
        response.end('<svg></svg>');
        return;
      }
      const wanted = /defaultFontName (.+)/.exec(source)?.[1] ?? 'sans-serif';
      response.end(`<svg data-diagram-type="CLASS"><g font-family="sans-serif"><text font-family="${wanted}" textLength="${wanted === 'Served Sans' ? 90 : 100}">x</text></g></svg>`);
    });
  });
  await new Promise((resolve) => instance.listen(0, '127.0.0.1', resolve));
  t.after(() => instance.close());
  return `http://127.0.0.1:${instance.address().port}`;
}

function project(diagrams) {
  const root = temporary();
  fs.writeFileSync(path.join(root, 'rup.config.json'), JSON.stringify({ outDir: 'docs' }));
  fs.mkdirSync(path.join(root, 'docs'));
  for (const [name, source] of Object.entries(diagrams)) fs.writeFileSync(path.join(root, 'docs', name), source);
  return root;
}

test('a diagram that fails leaves the good ones drawn, and the error names the line of the file', async (t) => {
  const url = await server(t);
  const root = project({ 'good.puml': '@startuml\nclass A\n@enduml\n', 'bad.puml': '@startuml\nclass A\nbroken\n@enduml\n' });
  const first = await runAsync(root, 'render', '--plantuml-url', url);
  assert.equal(first.status, 1);
  assert.match(first.stdout, /rendered: 1/);
  assert.match(first.stdout, /bad\.puml.*at line 3: Syntax Error/);
  const second = await runAsync(root, 'render', '--plantuml-url', url);
  assert.match(second.stdout, /rendered: 0/);
  assert.match(second.stdout, /skipped: 1/);
  assert.match(second.stdout, /failed: 1/);
});

test('lines inserted into a source are not counted in its errors', () => {
  const written = '@startuml\nclass A\nbroken\n@enduml';
  const themed = '@startuml\nskinparam one\nskinparam two\nclass A\nbroken\n@enduml';
  assert.equal(writtenLine(4, written, themed), 3);
  assert.equal(writtenLine(0, written, themed), 1);
  assert.equal(writtenLine(2, written, written), 3);
});

test('every text gets a generic font, and a font the server lacks is left out and said', async (t) => {
  const url = await server(t);
  const root = project({
    'plain.puml': '@startuml\nclass A\n@enduml\n',
    'lacked.puml': '@startuml\nskinparam defaultFontName Lacked Sans\n@enduml\n',
    'served.puml': '@startuml\nskinparam defaultFontName Served Sans\n@enduml\n',
  });
  const result = await runAsync(root, 'render', '--plantuml-url', url);
  const svg = (name) => fs.readFileSync(path.join(root, 'docs', `${name}.svg`), 'utf8');
  assert.match(svg('plain'), /font-family="Verdana, 'DejaVu Sans', Geneva, sans-serif"/);
  assert.match(svg('served'), /font-family="'Served Sans', Verdana,/);
  assert.doesNotMatch(svg('lacked'), /Lacked/);
  assert.match(result.stdout, /does not have the font "Lacked Sans"/);
});

test('--help prints the help and runs nothing, for every command', () => {
  for (const command of [['init'], ['new', 'use-case', 'createOrder'], ['index'], ['render'], ['check'], ['server', 'down']]) {
    const root = temporary();
    const result = run(root, ...command, '--help');
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /rup-flow CLI/);
    assert.deepEqual(fs.readdirSync(root), []);
  }
});

test('with notes off the documents do not point at another edition', () => {
  const root = temporary();
  assert.equal(run(root, 'init').status, 0);
  assert.equal(run(root, 'new', 'use-case', 'createOrder').status, 0);
  const documents = () => fs.readdirSync(path.join(root, 'docs'), { recursive: true }).filter((f) => f.endsWith('.md'))
    .map((f) => fs.readFileSync(path.join(root, 'docs', f), 'utf8')).join('\n');
  assert.match(documents(), /rup-flow Pro/);
  const file = path.join(root, 'rup.config.json');
  fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, 'utf8')), notes: false }));
  assert.equal(run(root, 'index').status, 0);
  assert.doesNotMatch(documents(), /rup-flow/);
  assert.equal(run(root, 'new', 'use-case', 'shipOrder').status, 0);
  assert.doesNotMatch(documents(), /rup-flow/);
});

test('markers and headers written with the name of the tool are read and replaced', () => {
  const root = temporary();
  assert.equal(run(root, 'init').status, 0);
  assert.equal(run(root, 'new', 'use-case', 'createOrder').status, 0);
  const readme = path.join(root, 'docs/rup/01-requirements/README.md');
  const rootPage = path.join(root, 'docs/rup/README.md');
  fs.writeFileSync(readme, fs.readFileSync(readme, 'utf8').replace(/<!-- use-cases:/g, '<!-- rup-flow:use-cases:'));
  fs.writeFileSync(rootPage, `# x\n\nGenerated with the free edition of \`rup-flow\`. Every diagram is a source.\n`);
  assert.doesNotMatch(run(root, 'check').stdout, /index is stale/);
  assert.equal(run(root, 'index').status, 0);
  assert.doesNotMatch(fs.readFileSync(readme, 'utf8'), /rup-flow:/);
  assert.match(fs.readFileSync(rootPage, 'utf8'), /^Every diagram is a source\./m);
});
