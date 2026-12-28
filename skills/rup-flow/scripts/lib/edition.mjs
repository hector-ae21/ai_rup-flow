import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SKILL_NAME = path.basename(SKILL_DIR);
export const PRO_URL = 'https://hector-ae21.github.io/ai_rup-flow-docs/latest/pro/';

/** The version of the installed skill, read from SKILL.md. */
export const VERSION = /^\s+version:\s*"?([^"\r\n]+)"?/m.exec(fs.readFileSync(path.join(SKILL_DIR, 'SKILL.md'), 'utf8'))?.[1] ?? 'unknown';

const PRO_ENTRY = path.join(SKILL_DIR, 'scripts', 'pro', 'index.mjs');

const TIP = 'Pro also creates the ranked domain model, design, implementation, traceability, audit and quality artifacts.';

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
 *   `dirOf(discipline)`, `writeIndex()`, `writeTemplate(template, destination, vars)`, which never
 *   overwrites and returns `{ created, skipped, unavailable }`, and `newUseCase(name, flags)`, which
 *   does what `new use-case` does except the index and returns `{ id, created, skipped, unavailable }`.
 *   A name of the form `new <kind>` adds a kind to `new`. A built-in command cannot be replaced.
 * - `checks`: `[({ root, config, flags, errors, warnings, advice, accepted }) => void]`, run by
 *   `check` once for each documentation tree; they add to or rewrite the lists. `advice`, and
 *   `accepted`, one entry for each finding, never fail, not even with `--strict`: they are not
 *   warnings, and `check` prints their number (`--all` lists them). `config` also holds `projectRoot`, where the code is (`root` may be a temporary view of a line with a `base`),
 *   `inherited`, the files of the view taken from the base, and `secondary` for the trees after the
 *   first. Synchronous.
 * - `written({ root, config })`: called after `init` or the index has written the documentation.
 * - `rendered({ root, config, base })`: returns the warnings `render` reports about the diagrams
 *   under `base`.
 * - `transformIndex(block, { cases, config, requirementsDir })`: returns the generated use-case
 *   block that `index` writes and `check` compares, in `config.docLanguage`.
 * - `useCaseFiles(plan, { vars, config })`: returns the templates `new use-case` writes, by
 *   discipline, as `[template, destination]` pairs.
 * - `init({ root, config, flags, plan, existing })`: returns `{ plan, settings, notes }`: the
 *   templates `init` writes, keys added to a new config file and lines added to its report.
 * - `embedded(directory)`: returns the diagrams written inside documents as
 *   `{ file, name, source }`; `render` writes `<name>.svg` beside the file and `check` expects it.
 * - `initFiles`: `[[template, discipline or null, destination]]` added to `init`.
 * - `templateVars(vars, { root, config })`: extra template variables; those of the CLI win.
 *
 * @param {object | null} module The module returned by `loadPro`.
 * @returns {{ commands: object, checks: Function[], written: Function, rendered: Function, transformIndex: Function, useCaseFiles: Function, init: Function, embedded: Function, initFiles: string[][], templateVars: Function }}
 * The registrations, with a neutral default for each one that is missing.
 */
export function extensionOf(module) {
  return {
    commands: {},
    checks: [],
    written: () => {},
    rendered: () => [],
    transformIndex: (block) => block,
    useCaseFiles: (plan) => plan,
    init: ({ plan }) => ({ plan, settings: {}, notes: {} }),
    embedded: () => [],
    initFiles: [],
    templateVars: () => ({}),
    ...module?.extension,
  };
}

/** One line telling the user that a capability belongs to Pro. */
export function proNotice(feature) {
  return `${feature} is part of rup-flow Pro: ${PRO_URL}`;
}

/** Prints the Pro tip shown by `init`; the free edition only. */
export function printTip(pro) {
  if (!pro) console.log(`\nTip: ${TIP} ${PRO_URL}`);
}

/** The catalogue of artifacts and capabilities, with the edition each belongs to. */
export function readCatalog() {
  return JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'editions.json'), 'utf8'));
}
