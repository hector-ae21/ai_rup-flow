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
