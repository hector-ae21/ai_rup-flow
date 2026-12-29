import fs from 'node:fs';
import path from 'node:path';
import { readValue } from './frontmatter.mjs';
import { anyOf, languageOf, t } from './language.mjs';

export const INDEX_START = '<!-- use-cases:start -->';
export const INDEX_END = '<!-- use-cases:end -->';

/** A document without the markers and the opening sentence that earlier versions wrote with the name of the tool. */
export const neutralText = (text) => text
  .replace(/<!-- rup-flow:use-cases:(start|end) -->/g, '<!-- use-cases:$1 -->')
  .replace(/^(Generated with the free edition of|Generated and maintained with the|Generada con la edición gratuita de|Generada y mantenida con la skill) `rup-flow`( skill)?\. /m, '');

/** A document without the quoted notes that point at another edition. */
export const withoutNotes = (text) => {
  const next = text.replace(/^> [^\n]*(\{\{proUrl\}\}|docs\.harrechea\.dev\/rup-flow\/pro\/|ai_rup-flow-docs\/latest\/pro\/)[^\n]*\r?\n?(\r?\n)?/gm, '');
  return next === text ? text : next.replace(/(\r?\n)(\r?\n)+$/, '$1');
};
const DISCIPLINES = ['requirements', 'analysis', 'design', 'implementation'];

function parseFront(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const data = {};
  if (!match) return data;
  for (const line of match[1].split(/\r?\n/)) {
    const pair = /^([\w-]+):\s*(.*)$/.exec(line);
    if (pair) data[pair[1]] = readValue(pair[2]);
  }
  return data;
}

function list(value) {
  return String(value ?? '').split(',').map((s) => s.trim()).filter(Boolean);
}

/** The value of a row of the information table of a card, such as `| Actor | Customer |`, in any language. */
const information = (text, key) => new RegExp(`^\\|[ \\t]*${anyOf(key)}[ \\t]*\\|([^|\\n]*)\\|`, 'm').exec(text)?.[1].trim() ?? '';

/**
 * The names a document shows for the actors and the package of a card. The actors are those of its
 * information table when it names as many as the front matter, else the identifiers of the latter.
 * The package is translated only in a language other than English.
 */
export function shownNames(text, config, actors, pkg) {
  const shown = list(information(text, 'actor'));
  return {
    shownActors: shown.length === actors.length ? shown : actors,
    shownPackage: (languageOf(config.docLanguage) !== 'en' && information(text, 'package')) || pkg,
  };
}

/** Reads the use-case cards of the requirements discipline. */
export function readUseCases(base, config) {
  const reqDir = path.join(base, config.paths.requirements, config.useCaseDir);
  if (!fs.existsSync(reqDir)) return [];
  const cases = [];
  for (const entry of fs.readdirSync(reqDir, { withFileTypes: true }).filter((e) => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const card = path.join(reqDir, entry.name, 'README.md');
    if (!fs.existsSync(card)) continue;
    const text = fs.readFileSync(card, 'utf8').replace(/\r\n/g, '\n');
    const front = parseFront(text);
    const present = {};
    for (const discipline of DISCIPLINES) present[discipline] = fs.existsSync(path.join(base, config.paths[discipline], config.useCaseDir, entry.name, 'README.md'));
    cases.push({
      name: entry.name,
      id: front.id ?? '',
      title: front.title || entry.name,
      actors: list(front.actor || 'Actor'),
      package: front.package || 'General',
      ...shownNames(text, config, list(front.actor || 'Actor'), front.package || 'General'),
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

/** The name each actor is shown with, by identifier. */
export function actorNames(cases) {
  return new Map(cases.flatMap((c) => c.actors.map((actor, at) => [actor, c.shownActors?.[at] ?? actor])));
}

/** Navigation table placed at the top of every use-case card. */
export function navigation(config, name, current) {
  const word = (key) => t(config.docLanguage, key);
  const link = (discipline, anchor = '') => `../../../${config.paths[discipline]}/${config.useCaseDir}/${name}/README.md${anchor}`;
  const cell = (key, target) => (key === current ? `**${word(key)}**` : `[${word(key)}](${target})`);
  const keys = ['overview', 'requirements', 'analysis', 'design', 'implementation', 'tests'];
  return [
    `| ${keys.map(word).join(' | ')} |`,
    `|${' --- |'.repeat(keys.length)}`,
    `| [${word('useCases')}](../../../${config.paths.requirements}/use-case-overview.svg) | ${cell('requirements', link('requirements'))} | ${cell('analysis', link('analysis'))} | ${cell('design', link('design'))} | ${cell('implementation', link('implementation'))} | ${cell('tests', link('implementation', `#${word('tests').toLowerCase()}`))} |`,
  ].join('\n');
}

/**
 * The generated block of the requirements README.
 * The free edition lists the requirements cards; the Pro edition passes the name of the
 * overview diagram and also gets the realization columns and the use-case diagrams.
 */
export function indexBlock(cases, config, overviewBase) {
  const full = Boolean(overviewBase);
  const word = (key) => t(config.docLanguage, key);
  const statuses = { draft: word('draft'), reviewed: word('reviewed'), approved: word('approved') };
  const linkTo = (discipline, c) => (c.present[discipline] ? `[${word('card')}](../${config.paths[discipline]}/${config.useCaseDir}/${c.name}/README.md)` : '—');
  const rows = cases.map((c) => (full
    ? `| ${c.id} | [${c.title}](./${config.useCaseDir}/${c.name}/README.md) | ${(c.shownActors ?? c.actors).join(', ')} | ${c.shownPackage ?? c.package} | ${c.requirement || '—'} | ${linkTo('analysis', c)} | ${linkTo('design', c)} | ${linkTo('implementation', c)} | ${statuses[c.status] ?? c.status} |`
    : `| ${c.id} | [${c.title}](./${config.useCaseDir}/${c.name}/README.md) | ${(c.shownActors ?? c.actors).join(', ')} | ${c.shownPackage ?? c.package} | ${c.requirement || '—'} | ${statuses[c.status] ?? c.status} |`));
  const columns = ['id', 'useCase', 'actor', 'package', 'requirement', ...(full ? ['analysis', 'design', 'implementation'] : []), 'status'];
  const header = [`| ${columns.map(word).join(' | ')} |`, `|${' --- |'.repeat(columns.length)}`];
  const empty = full ? '| | | | | | | | | |' : '| | | | | | |';
  const out = [INDEX_START, '', ...header, ...(rows.length ? rows : [empty]), ''];
  if (cases.length && full) {
    out.push(`### ${word('useCaseDiagram')}`, '', `![${word('useCases')}](./${overviewBase}.svg)`, '');
    const actors = actorsOf(cases);
    if (actors.length > 1) {
      const names = actorNames(cases);
      out.push(`### ${word('byActor')}`, '');
      for (const a of actors) out.push(`#### ${names.get(a)}`, '', `![${names.get(a)}](./use-cases-${slug(a).toLowerCase()}.svg)`, '');
    }
  }
  out.push(INDEX_END);
  return out.join('\n');
}

/** The requirements README with the generated block; a new one goes under the use-case heading of any language. */
export function applyIndex(document, block, docLanguage) {
  const readme = neutralText(document);
  const start = readme.indexOf(INDEX_START);
  const end = readme.indexOf(INDEX_END);
  if (start >= 0 && end > start) return `${readme.slice(0, start)}${block}${readme.slice(end + INDEX_END.length)}`;
  const heading = new RegExp(`^## ${anyOf('useCases')}[ \\t]*\\r?$`, 'm').exec(readme);
  if (heading) {
    const after = readme.indexOf('\n## ', heading.index + heading[0].length);
    const tail = after >= 0 ? readme.slice(after) : '\n';
    return `${readme.slice(0, heading.index + heading[0].length)}\n\n${block}\n${tail}`;
  }
  return `${readme.replace(/\s*$/, '\n')}\n## ${t(docLanguage, 'useCases')}\n\n${block}\n`;
}

