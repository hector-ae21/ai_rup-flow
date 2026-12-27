import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SKILL_NAME = path.basename(SKILL_DIR);
export const PRO_URL = 'https://hector-ae21.github.io/ai_rup-flow-docs/latest/pro/';

/** The version of the installed skill, read from SKILL.md. */
export const VERSION = /^\s+version:\s*"?([^"\r\n]+)"?/m.exec(fs.readFileSync(path.join(SKILL_DIR, 'SKILL.md'), 'utf8'))?.[1] ?? 'unknown';

const PRO_ENTRY = path.join(SKILL_DIR, 'scripts', 'pro', 'index.mjs');

const TIPS = {
  init: 'Pro also creates the ranked domain model, design, implementation, traceability, audit and quality artifacts.',
  newUseCase: 'Pro also scaffolds the analysis, design and implementation cards, with collaboration, sequence and wireframes.',
  render: 'Pro renders with eight palettes or your own colors, Mermaid, PNG previews and an interactive explorer.',
  check: 'Pro adds traceability, drift and audit checks across analysis, design and code.',
  index: 'Pro also draws the use-case diagrams, general and per actor.',
};

/**
 * Loads the Pro extension when it is installed next to the free CLI.
 * @returns {Promise<object | null>} The Pro module, or null in the free edition.
 */
export async function loadPro() {
  if (!fs.existsSync(PRO_ENTRY)) return null;
  return import(pathToFileURL(PRO_ENTRY).href);
}

/**
 * What an extension module registers through its optional `extension` export:
 *
 * - `commands`: `{ name: { usage, run(context) } }`. `usage` is its line in the help text. `context`
 *   holds `root`, `config`, `flags`, `args` (the arguments after the name), `report`, `fail`, `rel`,
 *   `dirOf(discipline)`, `writeIndex()` and `writeTemplate(template, destination, vars)`, which never
 *   overwrites and returns `{ created, skipped, unavailable }`. A built-in command cannot be replaced.
 * - `checks`: `[({ root, config, flags, errors, warnings, advice }) => void]`, run by `check`; they
 *   add to or rewrite the lists. `advice` is printed and never fails, not even with `--strict`.
 *   Synchronous.
 * - `transformIndex(block, { cases, config, requirementsDir })`: returns the generated use-case
 *   block that `index` writes and `check` compares.
 * - `initFiles`: `[[template, discipline or null, destination]]` added to `init`.
 * - `templateVars(vars, { root, config })`: extra template variables; those of the CLI win.
 *
 * @param {object | null} module The module returned by `loadPro`.
 * @returns {{ commands: object, checks: Function[], transformIndex: Function, initFiles: string[][], templateVars: Function }}
 * The registrations, with a neutral default for each one that is missing.
 */
export function extensionOf(module) {
  return {
    commands: {},
    checks: [],
    transformIndex: (block) => block,
    initFiles: [],
    templateVars: () => ({}),
    ...module?.extension,
  };
}

/** One line telling the user that a capability belongs to Pro. */
export function proNotice(feature) {
  return `${feature} is part of rup-flow Pro: ${PRO_URL}`;
}

/** Prints the contextual Pro tip of a command; the free edition only. */
export function printTip(pro, topic) {
  if (!pro && TIPS[topic]) console.log(`\nTip: ${TIPS[topic]} ${PRO_URL}`);
}

/** The catalogue of artifacts and capabilities, with the edition each belongs to. */
export function readCatalog() {
  return JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'editions.json'), 'utf8'));
}
