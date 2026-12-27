import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { fetchDiagram } from '../skills/rup-flow/scripts/lib/plantuml.mjs';

const DRAWN = '<svg data-diagram-type="STATE"><text>Error</text><text>Syntax Error?</text></svg>';
const CRASHED = '<svg><text>PlantUML (1.0) has crashed.</text></svg>';

/** A server that answers as PlantUML does: the status, headers and picture of each kind of source. */
async function server(t) {
  const instance = http.createServer((request, response) => {
    let source = '';
    request.on('data', (chunk) => { source += chunk; });
    request.on('end', () => {
      if (source.includes('broken')) {
        response.writeHead(400, { 'x-plantuml-diagram-error': 'Syntax Error?', 'x-plantuml-diagram-error-line': '2' });
        response.end('<svg><text>Welcome to PlantUML!</text></svg>');
      } else response.end(source.includes('crash') ? CRASHED : DRAWN);
    });
  });
  await new Promise((resolve) => instance.listen(0, '127.0.0.1', resolve));
  t.after(() => instance.close());
  return { plantuml: { url: `http://127.0.0.1:${instance.address().port}`, timeoutMs: 10000 } };
}

test('a broken source or a crash of the server is an error', async (t) => {
  const config = await server(t);
  await assert.rejects(fetchDiagram(config, 'broken', 'svg'), /at line 2: Syntax Error\?/);
  await assert.rejects(fetchDiagram(config, 'broken', 'png'), /Syntax Error\?/);
  await assert.rejects(fetchDiagram(config, 'crash', 'svg'), /reported an error/);
});

test('a diagram whose elements are labeled as errors renders', async (t) => {
  const config = await server(t);
  const svg = await fetchDiagram(config, '@startuml\nstate "Error" as E\n@enduml\n', 'svg');
  assert.match(svg.toString('utf8'), />Error</);
});
