import fs from 'node:fs';
import path from 'node:path';
import { SKILL_NAME } from './edition.mjs';

export const BLOCK_START = '<!-- rup-flow:start -->';
export const BLOCK_END = '<!-- rup-flow:end -->';

const AGENTS_PATH = `.agents/skills/${SKILL_NAME}`;
const RULE_FRONT = '---\ndescription: RUP documentation, UML diagrams and code generation with rup-flow\nalwaysApply: false\n---\n\n';
const NAMED_FRONT = '---\nname: rup-flow\ndescription: RUP documentation, UML diagrams and code generation with rup-flow\n---\n\n';
const MODEL_FRONT = '---\ntrigger: model_decision\ndescription: RUP documentation, UML diagrams and code generation with rup-flow\n---\n\n';

/**
 * Instruction files read by coding agents. Each target names the file the agent loads
 * from the project root and the skill folder it usually has. Clients that read the Agent
 * Skills format use the skill folder directly; the others read this block, which points
 * them at it. Locations follow each tool's documented convention.
 */
export const INSTRUCTION_TARGETS = {
  agents: { file: 'AGENTS.md', skillPath: AGENTS_PATH, label: 'AGENTS.md (Codex, Cursor, Copilot agent, Gemini CLI, opencode, Zed, Jules and others)' },
  claude: { file: 'CLAUDE.md', skillPath: `.claude/skills/${SKILL_NAME}`, label: 'CLAUDE.md (Claude Code)' },
  gemini: { file: 'GEMINI.md', skillPath: AGENTS_PATH, label: 'GEMINI.md (Gemini CLI)' },
  copilot: { file: '.github/copilot-instructions.md', skillPath: AGENTS_PATH, label: 'GitHub Copilot instructions' },
  cursor: { file: '.cursor/rules/rup-flow.mdc', skillPath: AGENTS_PATH, label: 'Cursor project rule', frontmatter: RULE_FRONT },
  windsurf: { file: '.windsurf/rules/rup-flow.md', skillPath: AGENTS_PATH, label: 'Windsurf rule', frontmatter: MODEL_FRONT },
  cline: { file: '.clinerules/rup-flow.md', skillPath: AGENTS_PATH, label: 'Cline rule' },
  roo: { file: '.roo/rules/rup-flow.md', skillPath: AGENTS_PATH, label: 'Roo Code rule' },
  kilo: { file: '.kilocode/rules/rup-flow.md', skillPath: AGENTS_PATH, label: 'Kilo Code rule' },
  continue: { file: '.continue/rules/rup-flow.md', skillPath: AGENTS_PATH, label: 'Continue rule', frontmatter: NAMED_FRONT },
  junie: { file: '.junie/guidelines.md', skillPath: AGENTS_PATH, label: 'JetBrains Junie guidelines' },
  amazonq: { file: '.amazonq/rules/rup-flow.md', skillPath: AGENTS_PATH, label: 'Amazon Q Developer rule' },
  zed: { file: '.rules', skillPath: AGENTS_PATH, label: 'Zed project rules' },
  aider: { file: 'CONVENTIONS.md', skillPath: AGENTS_PATH, label: 'Aider conventions (load with --read CONVENTIONS.md)' },
  portable: { file: 'RUP-FLOW.md', skillPath: AGENTS_PATH, label: 'Any other agent with a shell: point it at this file' },
};

export const FREE_COMMANDS = 'init | new use-case | index | render | check | editions';

export function instructionBlock(skillPath, commands = FREE_COMMANDS) {
  return [
    BLOCK_START,
    '## RUP documentation (rup-flow)',
    '',
    `For requirements, use cases, domain model and UML diagrams, follow \`${skillPath}/SKILL.md\` and load its \`references/\` files on demand.`,
    '',
    '- Settings live in `rup.config.json`; documentation goes to its `outDir`. A path given in the request overrides it for that run.',
    `- CLI: \`node ${skillPath}/scripts/rup.mjs <${commands}>\`.`,
    '- Mark every statement as confirmed, observed (`path:line`), assumed or open. Do not invent business rules; unknowns go to `05-quality/open-questions.md`.',
    '- Do not claim a diagram was rendered or visually checked unless you ran the render and looked at it.',
    BLOCK_END,
    '',
  ].join('\n');
}

/** Inserts the block, or replaces the previous one between its markers. */
export function applyBlock(existing, block) {
  const start = existing.indexOf(BLOCK_START);
  const end = existing.indexOf(BLOCK_END);
  if (start >= 0 && end > start) {
    return `${existing.slice(0, start)}${block}${existing.slice(end + BLOCK_END.length).replace(/^\r?\n/, '')}`;
  }
  const separator = existing === '' ? '' : existing.endsWith('\n') ? '\n' : '\n\n';
  return `${existing}${separator}${block}`;
}

export function writeInstructions(root, targetName, skillPathOverride, commands) {
  const target = INSTRUCTION_TARGETS[targetName];
  if (!target) throw new Error(`Unknown instruction target "${targetName}". Available: ${Object.keys(INSTRUCTION_TARGETS).join(', ')}`);
  const file = path.join(root, target.file);
  const existed = fs.existsSync(file);
  const current = existed ? fs.readFileSync(file, 'utf8') : (target.frontmatter ?? '');
  const next = applyBlock(current, instructionBlock(skillPathOverride ?? target.skillPath, commands));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, next);
  return { file, created: !existed, changed: next !== current };
}
