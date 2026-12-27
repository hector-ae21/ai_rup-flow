import fs from 'node:fs';
import path from 'node:path';

export const INDEX_START = '<!-- rup-flow:use-cases:start -->';
export const INDEX_END = '<!-- rup-flow:use-cases:end -->';
const DISCIPLINES = ['requirements', 'analysis', 'design', 'implementation'];

function parseFront(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const data = {};
  if (!match) return data;
  for (const line of match[1].split(/\r?\n/)) {
    const pair = /^([\w-]+):\s*(.*)$/.exec(line);
    if (pair) data[pair[1]] = pair[2].trim().replace(/^"(.*)"$/, '$1');
  }
  return data;
}

function list(value) {
  return String(value ?? '').split(',').map((s) => s.trim()).filter(Boolean);
}

/** Reads the use-case cards of the requirements discipline. */
export function readUseCases(base, config) {
  const reqDir = path.join(base, config.paths.requirements, config.useCaseDir);
  if (!fs.existsSync(reqDir)) return [];
  const cases = [];
  for (const entry of fs.readdirSync(reqDir, { withFileTypes: true }).filter((e) => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const card = path.join(reqDir, entry.name, 'README.md');
    if (!fs.existsSync(card)) continue;
    const front = parseFront(fs.readFileSync(card, 'utf8'));
    const present = {};
    for (const discipline of DISCIPLINES) present[discipline] = fs.existsSync(path.join(base, config.paths[discipline], config.useCaseDir, entry.name, 'README.md'));
    cases.push({
      name: entry.name,
      id: front.id ?? '',
      title: front.title || entry.name,
      actors: list(front.actor || 'Actor'),
      package: front.package || 'General',
      status: front.status || 'draft',
      requirement: front.requirement ?? '',
      includes: list(front.includes),
      extendsCases: list(front.extends),
      present,
    });
  }
  return cases.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }) || a.name.localeCompare(b.name));
}

export const slug = (text) => text.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'x';
export function actorsOf(cases) {
  return [...new Set(cases.flatMap((c) => c.actors))].sort((a, b) => a.localeCompare(b));
}

/** Navigation table placed at the top of every use-case card. */
export function navigation(config, name, current) {
  const link = (discipline, anchor = '') => `../../../${config.paths[discipline]}/${config.useCaseDir}/${name}/README.md${anchor}`;
  const cell = (key, label, target) => (key === current ? `**${label}**` : `[${label}](${target})`);
  return [
    '| Overview | Requirements | Analysis | Design | Implementation | Tests |',
    '| --- | --- | --- | --- | --- | --- |',
    `| [Use cases](../../../${config.paths.requirements}/use-case-overview.svg) | ${cell('requirements', 'Requirements', link('requirements'))} | ${cell('analysis', 'Analysis', link('analysis'))} | ${cell('design', 'Design', link('design'))} | ${cell('implementation', 'Implementation', link('implementation'))} | ${cell('tests', 'Tests', link('implementation', '#tests'))} |`,
  ].join('\n');
}

/**
 * The generated block of the requirements README.
 * The free edition lists the requirements cards; the Pro edition passes the name of the
 * overview diagram and also gets the realization columns and the use-case diagrams.
 */
export function indexBlock(cases, config, overviewBase) {
  const full = Boolean(overviewBase);
  const linkTo = (discipline, c) => (c.present[discipline] ? `[card](../${config.paths[discipline]}/${config.useCaseDir}/${c.name}/README.md)` : '—');
  const rows = cases.map((c) => (full
    ? `| ${c.id} | [${c.title}](./${config.useCaseDir}/${c.name}/README.md) | ${c.actors.join(', ')} | ${c.package} | ${c.requirement || '—'} | ${linkTo('analysis', c)} | ${linkTo('design', c)} | ${linkTo('implementation', c)} | ${c.status} |`
    : `| ${c.id} | [${c.title}](./${config.useCaseDir}/${c.name}/README.md) | ${c.actors.join(', ')} | ${c.package} | ${c.requirement || '—'} | ${c.status} |`));
  const header = full
    ? ['| ID | Use case | Actor | Package | Requirement | Analysis | Design | Implementation | Status |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |']
    : ['| ID | Use case | Actor | Package | Requirement | Status |', '| --- | --- | --- | --- | --- | --- |'];
  const empty = full ? '| | | | | | | | | |' : '| | | | | | |';
  const out = [INDEX_START, '', ...header, ...(rows.length ? rows : [empty]), ''];
  if (cases.length && full) {
    out.push('### Use-case diagram', '', `![Use cases](./${overviewBase}.svg)`, '');
    const actors = actorsOf(cases);
    if (actors.length > 1) {
      out.push('### By actor', '');
      for (const a of actors) out.push(`#### ${a}`, '', `![${a}](./use-cases-${slug(a).toLowerCase()}.svg)`, '');
    }
  }
  out.push(INDEX_END);
  return out.join('\n');
}

export function applyIndex(readme, block) {
  const start = readme.indexOf(INDEX_START);
  const end = readme.indexOf(INDEX_END);
  if (start >= 0 && end > start) return `${readme.slice(0, start)}${block}${readme.slice(end + INDEX_END.length)}`;
  const heading = /^## Use cases\s*$/m.exec(readme);
  if (heading) {
    const after = readme.indexOf('\n## ', heading.index + heading[0].length);
    const tail = after >= 0 ? readme.slice(after) : '\n';
    return `${readme.slice(0, heading.index + heading[0].length)}\n\n${block}\n${tail}`;
  }
  return `${readme.replace(/\s*$/, '\n')}\n## Use cases\n\n${block}\n`;
}

