import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { blankNames, declarations, isProse, labelsOf, valuesOf } from '../skills/rup-flow/scripts/lib/diagrams.mjs';
import { frontMatterProblems, frontValue, readValue } from '../skills/rup-flow/scripts/lib/frontmatter.mjs';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'rup-flow');
const CLI = path.join(SKILL, 'scripts', 'rup.mjs');
const CARD = '01-requirements/use-cases/createOrder/README.md';
const SPEC = '01-requirements/use-cases/createOrder/specification.puml';

const run = (root, ...args) => spawnSync(process.execPath, [CLI, ...args, '--root', root], { encoding: 'utf8' });
const read = (root, file) => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const write = (root, file, content) => {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), content);
};
const edit = (root, file, from, to) => write(root, file, read(root, file).replace(from, to));

function project(config = {}, actor = 'Customer') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rup-flow-pilot-'));
  write(root, 'rup.config.json', JSON.stringify({ project: 'shop', ...config }));
  assert.equal(run(root, 'init').status, 0);
  assert.equal(run(root, 'new', 'use-case', 'createOrder', '--title', 'Create order', '--actor', actor).status, 0);
  return root;
}

test('the alias of an element is its identifier and the quoted text what it shows, in either order', () => {
  const found = declarations('class "Order (draft)" as Order\nclass Kind as "Order (kind)" {\n}\nparticipant "Stock" as S\nactor Customer');
  assert.deepEqual(found.map(({ id, display }) => [id, display]), [['Order', 'Order (draft)'], ['Kind', 'Order (kind)'], ['S', 'Stock'], ['Customer', 'Customer']]);
});

test('an element drawn without a name is found in every kind of diagram', () => {
  const source = ['state " " as Waiting', 'class "" as Order', 'actor "  " as A', 'participant "\\n" as P', 'usecase " " as U', 'component " " as C', '[ ] as Box', 'state Ready as " "', 'state "Named" as Named', 'state check <<choice>>'].join('\n');
  assert.deepEqual(blankNames(source), ['Waiting', 'Order', 'A', 'P', 'U', 'C', 'Ready', 'Box']);
  assert.deepEqual(blankNames('stateDiagram-v2\nstate " " as Waiting\nflowchart LR\n  A[" "] --> B(["Named"])', true), ['Waiting', 'A']);
});

test('check reports the elements without a name', () => {
  const root = project();
  write(root, `docs/rup/${SPEC}`, '@startuml\nstate " " as Waiting\n[*] --> Waiting\n@enduml\n');
  assert.match(run(root, 'check').stdout, /specification\.puml: 1 element\(s\) drawn without a name \(Waiting\)/);
});

test('code is not prose, and words of a language are', () => {
  for (const code of ['createOrder(data)', 'GET /v1/orders/{id}', 'ORDER_PLACED', 'order-line.ts', '<<include>>', 'OrderController', 'Spring Boot', 'id, sections', 'prisma migrate deploy', 'orders --id <id> --status <status>', 'approve | reject', 'code / name / id(uuid)', 'open / closed']) {
    assert.equal(isProse(code), false, code);
  }
  for (const text of ['Container platform (Compose or Kubernetes)', 'order still waiting?', 'lock; keep each part once', 'order refused', 'add / remove order lines']) {
    assert.equal(isProse(text), true, text);
  }
  const labels = labelsOf('list -> api : status, page\npage -> list : status open');
  assert.equal(isProse('status open', valuesOf(labels)), false);
});

test('check reports the labels a tree keeps as the primary one writes them', () => {
  const root = project({ languages: { en: 'docs/en', es: 'docs/es' }, outDir: 'docs/en' });
  const diagram = (waiting, label) => `@startuml\nstate "${waiting}" as Waiting\n[*] --> Waiting : createOrder()\nWaiting --> [*] : ${label}\nnote right of Waiting\n  Waits for the stock\nend note\n@enduml\n`;
  write(root, `docs/en/${SPEC}`, diagram('Waiting for stock', 'order is refused'));
  write(root, `docs/es/${SPEC}`, diagram('Waiting for stock', 'order is refused'));
  const { stdout } = run(root, 'check');
  assert.match(stdout, /docs\/es\/.*specification\.puml: 3 label\(s\) of two or more words are the same as in docs\/en, such as "Waiting for stock", "order is refused", "Waits for the stock"/);
  write(root, `docs/es/${SPEC}`, diagram('A la espera de existencias', 'el pedido se rechaza').replace('Waits for the stock', 'Espera las existencias'));
  assert.doesNotMatch(run(root, 'check').stdout, /specification\.puml: \d+ label/);
});

test('index removes what was rendered from a view it no longer writes, and check reports other orphans', () => {
  const root = project();
  const folder = 'docs/rup/01-requirements';
  const drawn = '<svg data-diagram-type="DESCRIPTION"></svg>';
  for (const file of ['use-cases-clerk.puml', 'use-cases-clerk.svg', 'use-cases-clerk-01.svg', 'use-cases-clerk.preview.png', 'use-cases-gone.svg']) write(root, `${folder}/${file}`, drawn);
  write(root, `${folder}/old.svg`, drawn);
  write(root, `${folder}/logo.svg`, '<svg></svg>');
  assert.equal(run(root, 'index').status, 0);
  assert.deepEqual(fs.readdirSync(path.join(root, folder)).filter((name) => name.startsWith('use-cases-')), []);
  const { stdout } = run(root, 'check');
  assert.match(stdout, /old\.svg: rendered file without a diagram source/);
  assert.doesNotMatch(stdout, /logo\.svg/);
});

test('the information table names the actors of an English project', () => {
  const root = project({}, 'FileManager');
  edit(root, `docs/rup/${CARD}`, '| Actor | FileManager |', '| Actor | File manager |');
  assert.equal(run(root, 'index').status, 0);
  assert.match(read(root, 'docs/rup/01-requirements/README.md'), /\| File manager \|/);
});

test('front matter that no YAML reader accepts is found with its line', () => {
  const problems = (front) => frontMatterProblems(`---\n${front}\n---\n`).map((one) => one.line);
  for (const front of ['a: {files}.created', 'a: [x] y', 'a: *x', 'a: &x', 'a: !x', 'a: %x', 'a: @x', 'a: `x`', 'a: > x', 'a: |x', 'a: one: two', 'a: "open', "a: 'open", 'a: "x" y', '\ta: x', 'list:\n  - {a}.b']) {
    assert.notDeepEqual(problems(front), [], front);
  }
  for (const front of ['a: x', 'a: "{files}.created, b: c"', "a: 'it''s'", 'a: [x, y]', 'a: {b: c}', 'a: >-\n  one: two\n  three', 'a: |\n  {x}.y', 'a: "one\n  two"', 'a:\n  b: c', 'a: http://host:80/x', 'a: x # y: z', 'a: ', 'a: {{name}}', 'entry:\n  - one\n  - two']) {
    assert.deepEqual(problems(front), [], front);
  }
  assert.deepEqual(problems('id: UC-001\nentryPoints: {files}.created'), [3]);
});

test('check fails on front matter that is not valid YAML', () => {
  const root = project();
  edit(root, `docs/rup/${CARD}`, 'status: draft', 'entryPoints: {files}.created\nstatus: draft');
  const { status, stdout } = run(root, 'check');
  assert.equal(status, 1);
  assert.match(stdout, /createOrder\/README\.md:\d+: front matter is not valid YAML, an unquoted value starts with "\{"/);
});

test('no reference names the old index markers', () => {
  for (const name of fs.readdirSync(path.join(SKILL, 'references'))) {
    assert.doesNotMatch(read(SKILL, `references/${name}`), /rup-flow:use-cases/, name);
  }
});

test('what the command writes in front matter is valid YAML and is read back equal', () => {
  const values = ['Pay: the "rest" # now', '{core} sales', "'quoted' *first*", '- dashed', 'ends with:', '2026', 'true', '[draft]', 'C:\\orders', 'Order #5'];
  for (const value of values) {
    const written = frontValue(value);
    assert.deepEqual(frontMatterProblems(`---\ntitle: ${written}\n---\n`), [], value);
    assert.equal(readValue(written), value);
  }
  for (const plain of ['Create order', 'createOrder, payOrder', 'UC-001', '']) assert.equal(frontValue(plain), plain);

  const root = project();
  const [title, actor, pkg] = ['Pay: the "rest" # now', '*Buyer: web', '{core} #1'];
  assert.equal(run(root, 'new', 'use-case', 'payOrder', '--title', title, '--actor', actor, '--package', pkg, '--goal', 'Pay: all # of it', '--requirement', '@RF').status, 0);
  const front = read(root, 'docs/rup/01-requirements/use-cases/payOrder/README.md').split('\n---')[0];
  const written = Object.fromEntries([...front.matchAll(/^(title|actor|package|requirement): (.*)$/gm)].map(([, key, value]) => [key, readValue(value)]));
  assert.deepEqual(written, { title, actor, package: pkg, requirement: '@RF' });
  assert.match(read(root, 'docs/rup/01-requirements/README.md'), /\[Pay: the "rest" # now\]\([^)]*\) \| \*Buyer: web \| \{core\} #1 \|/);
  assert.doesNotMatch(run(root, 'check').stdout, /not valid YAML|index is stale/);
});
