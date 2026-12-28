#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { blankNames } from './lib/diagrams.mjs';
import { PRO_URL, SKILL_DIR, VERSION, extensionOf, loadPro, printTip, proNotice, readCatalog } from './lib/edition.mjs';
import { frontMatterProblems, frontValue, readValue } from './lib/frontmatter.mjs';
import { FREE_COMMANDS, INSTRUCTION_TARGETS, writeInstructions } from './lib/instructions.mjs';
import { localize } from './lib/language.mjs';
import { compareTrees, openView, treesOf } from './lib/trees.mjs';
import { fetchDiagram, writtenLine } from './lib/plantuml.mjs';
import { withFontStacks } from './lib/svgfonts.mjs';
import { applyIndex, indexBlock, navigation, neutralText, readUseCases, withoutNotes } from './lib/usecases.mjs';

const pro = await loadPro();
const extension = extensionOf(pro);
const DIAGRAM_SOURCE = pro ? /\.(puml|plantuml|mmd)$/ : /\.(puml|plantuml)$/;
const RENDER_STATE = '.rup-render-state.json';
/** Bumped when the same sources and theme give another picture, so that every diagram is drawn again. */
const DRAWING = 2;
const TEMPLATES = path.join(SKILL_DIR, 'templates');
const COMPOSE_FILE = path.join(SKILL_DIR, 'runtime', 'compose.yaml');
const CONFIG_NAME = 'rup.config.json';
const IGNORED_DIRS = new Set([
  '.git', 'node_modules', 'dist', 'build', 'out', 'target', 'vendor', '.venv', 'venv',
  '__pycache__', '.next', '.nuxt', 'coverage', '.idea', '.vscode', 'bin', 'obj',
]);

const DEFAULTS = {
  project: '',
  outDir: 'docs/rup',
  docLanguage: 'en',
  codeRoot: '.',
  paths: {
    domain: '00-domain-model',
    requirements: '01-requirements',
    analysis: '02-analysis',
    design: '03-design',
    implementation: '04-implementation',
    quality: '05-quality',
  },
  useCaseDir: 'use-cases',
  plantuml: { url: 'http://127.0.0.1:8085', timeoutMs: 30000 },
  diagrams: { language: 'plantuml', outputs: ['svg'] },
  ids: { requirement: 'RF', nonFunctional: 'RNF', useCase: 'UC', rule: 'RN', decision: 'DEC', test: 'TC' },
  targetStack: { language: '', framework: '', persistence: '', testing: '' },
  traceTag: '@rup',
  notes: true,
};

/** Where a use case can come from; the code is its source of truth only when it comes from there. */
const ORIGINS = ['requirements', 'code', 'diagram'];

/** Commands that run once for each documentation tree, and those that read what a base line holds. */
const TREE_COMMANDS = new Set(['init', 'new', 'render', 'index', 'explore', 'status', 'context', 'migrate']);
const VIEWED_COMMANDS = new Set(['init', 'new', 'index', 'status', 'context', 'coverage', 'scan', 'check']);

/** What the reports say about the tree and the base they are about. */
let treeLabel = '';
let inheritedNote = '';

/** Flags and settings that only exist in the Pro edition. */
const PRO_FLAGS = {
  theme: 'Themes and palettes',
  font: 'Themes and palettes',
  'font-size': 'Themes and palettes',
  'preview-png': 'PNG previews',
};

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const flagName = arg.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) flags[flagName] = true;
      else { flags[flagName] = next; i++; }
    } else positional.push(arg);
  }
  return { positional, flags };
}

function deepMerge(base, extra) {
  const result = { ...base };
  for (const [field, value] of Object.entries(extra ?? {})) {
    result[field] = value && typeof value === 'object' && !Array.isArray(value)
      ? deepMerge(base[field] ?? {}, value)
      : value;
  }
  return result;
}

function requireProFlags(flags) {
  if (pro) return;
  const used = Object.keys(flags).find((name) => name in PRO_FLAGS || name.startsWith('color-'));
  if (used) fail(proNotice(PRO_FLAGS[used] ?? 'Custom colors'));
}

/** The nearest directory, from the given one upwards, that holds the config file; null when none does. */
function projectRoot(start) {
  for (let dir = start; ; dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, CONFIG_NAME))) return dir;
    if (path.dirname(dir) === dir) return null;
  }
}

/** Fails a command that works on a project when there is none. */
function requireProject(root, command, sub, flags) {
  const builtIn = ['init', 'server', 'health', 'themes', 'editions', 'version', 'instructions', 'config'];
  const needsProject = ['new', 'render', 'index', 'check'].includes(command)
    || (pro && (command === 'explore' || (command === 'scan' && flags.write)))
    || (Object.hasOwn(extension.commands, command ?? '') && !builtIn.includes(command));
  if (!needsProject || fs.existsSync(path.join(root, CONFIG_NAME))) return;
  const searched = flags.root === undefined ? ' or any directory above it' : '';
  fail(`No ${CONFIG_NAME} found in ${root}${searched}. Run "init" at the project root first, or pass --root <dir>.`);
}

function loadConfig(root, flags) {
  requireProFlags(flags);
  const file = path.join(root, CONFIG_NAME);
  const config = deepMerge(deepMerge(DEFAULTS, pro?.defaults ?? {}), fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {});
  if (flags.out) config.outDir = flags.out;
  const written = config.docLanguage;
  if (flags.lang) config.docLanguage = flags.lang;
  if (config.languages && flags.out) delete config.languages;
  if (config.languages) selectTree(config, written, flags.lang);
  if (flags['plantuml-url']) config.plantuml.url = flags['plantuml-url'];
  if (flags.project) config.project = flags.project;
  if (flags['code-root']) config.codeRoot = flags['code-root'];
  if (flags.origin) config.origin = String(flags.origin);
  if (config.origin && !ORIGINS.includes(config.origin)) fail(`origin must be requirements, code or diagram, got "${config.origin}"`);
  if (flags['diagram-language']) config.diagrams.language = String(flags['diagram-language']);
  if (flags.outputs) config.diagrams.outputs = String(flags.outputs).split(',').map((s) => s.trim()).filter(Boolean);
  if (flags['preview-png'] && !config.diagrams.outputs.includes('png')) config.diagrams.outputs = [...config.diagrams.outputs, 'png'];
  pro?.applyThemeFlags?.(config, flags);
  if (!['plantuml', 'mermaid'].includes(config.diagrams.language)) fail(`diagrams.language must be plantuml or mermaid, got "${config.diagrams.language}"`);
  const badOutput = config.diagrams.outputs.find((o) => !['svg', 'png', 'html'].includes(o));
  if (badOutput) fail(`diagrams.outputs accepts svg, png and html, got "${badOutput}"`);
  if (!pro && config.diagrams.language !== 'plantuml') fail(proNotice('Mermaid diagrams'));
  if (!pro && config.diagrams.outputs.some((o) => o !== 'svg')) fail(proNotice('The png and html outputs'));
  if (!config.project) config.project = path.basename(root);
  return config;
}

/**
 * With one tree for each language, `outDir` and `docLanguage` are those of the primary one, or of
 * the one asked with --lang, which is then the only one.
 */
function selectTree(config, written, asked) {
  const languages = Object.keys(config.languages);
  if (!languages.length) fail('"languages" in rup.config.json names no tree');
  if (asked && !config.languages[asked]) fail(`No tree for "${asked}" in "languages": ${languages.join(', ')}`);
  const primary = config.languages[written] ? written : languages[0];
  config.primaryOutDir = config.languages[primary];
  config.docLanguage = asked ?? primary;
  config.outDir = config.languages[config.docLanguage];
  if (asked) delete config.languages;
}

function dirOf(root, config, discipline) {
  return path.resolve(root, config.outDir, config.paths[discipline]);
}

function walk(dir, visit) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) walk(full, visit);
    } else if (entry.isFile()) visit(full);
  }
}

function filesUnder(dir, predicate) {
  const found = [];
  walk(dir, (file) => { if (predicate(file)) found.push(file); });
  return found.sort();
}

function fill(text, vars) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, name) => (vars[name] ?? `{{${name}}}`));
}

/** A filled document: the values that go into its front matter are written as YAML reads them. */
function fillDocument(text, vars) {
  const front = /^---\r?\n[\s\S]*?\r?\n---/.exec(text)?.[0] ?? '';
  const quoted = Object.fromEntries(Object.entries(vars).map(([name, value]) => [name, typeof value === 'string' ? frontValue(value) : value]));
  return `${fill(front, quoted)}${fill(text.slice(front.length), vars)}`;
}

/** The content of a template, or null when it is not installed. */
function readTemplate(templateRel) {
  if (pro?.readTemplate) return pro.readTemplate(SKILL_DIR, `templates/${templateRel}`);
  const file = path.join(TEMPLATES, templateRel);
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

/**
 * Writes one artifact from its template. A template that is not installed belongs to the
 * other edition: it is counted in `unavailable` and nothing is written.
 */
function writeFromTemplate(templateRel, destination, vars, created, skipped, unavailable, language = 'plantuml') {
  const useMermaid = language === 'mermaid' && templateRel.endsWith('.puml') && !templateRel.endsWith('wireframes.puml');
  if (useMermaid) {
    templateRel = `mermaid/${templateRel.replace(/\.puml$/, '.mmd')}`;
    destination = destination.replace(/\.puml$/, '.mmd');
  }
  const template = readTemplate(templateRel);
  if (template === null) { unavailable.push(templateRel); return; }
  if (fs.existsSync(destination)) { skipped.push(destination); return; }
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  const source = vars.notes === false ? withoutNotes(template) : template;
  fs.writeFileSync(destination, destination.endsWith('.md') ? fillDocument(localize(source, vars.language), vars) : fill(source, vars));
  created.push(destination);
}

function rel(root, file) {
  return path.relative(root, file).split(path.sep).join('/');
}

function templateVars(root, config, extra = {}) {
  const vars = {
    project: config.project,
    date: new Date().toISOString().slice(0, 10),
    language: config.docLanguage,
    outDir: config.outDir,
    specFile: config.diagrams.language === 'mermaid' ? 'specification.mmd' : 'specification.puml',
    proUrl: PRO_URL,
    notes: config.notes,
    ...extra,
  };
  return { ...extension.templateVars(vars, { root, config }), ...vars };
}

function unavailableLine(unavailable) {
  return pro ? {} : { 'available in Pro': `${unavailable.length} artifact(s), see "editions"` };
}

/**
 * Turns an absolute code root into the path relative to the project, so the config can be shared.
 * Returns why it could not, when the code is on another drive.
 */
function relativeCodeRoot(root, config) {
  if (!path.isAbsolute(config.codeRoot)) return null;
  const relative = path.relative(root, config.codeRoot);
  if (path.isAbsolute(relative)) return 'rup.config.json holds an absolute path of this machine: the code is on another drive than the project';
  config.codeRoot = relative.split(path.sep).join('/') || '.';
  return null;
}

function cmdInit(root, config, flags) {
  fs.mkdirSync(root, { recursive: true });
  const configFile = path.join(root, CONFIG_NAME);
  if (!flags['code-root'] && !fs.existsSync(configFile) && fs.existsSync(path.join(root, 'src'))) config.codeRoot = 'src';
  const existing = fs.existsSync(configFile);
  const unshared = existing ? null : relativeCodeRoot(root, config);
  const plan = [
    ['README.md', null, 'README.md'],
    ['domain/README.md', 'domain', 'README.md'],
    ['domain/domain-model.puml', 'domain', 'domain-model.puml'],
    ['domain/domain-model-simple.puml', 'domain', 'domain-model-simple.puml'],
    ['domain/entity-states.puml', 'domain', 'entity-states/entity-states.puml'],
    ['requirements/README.md', 'requirements', 'README.md'],
    ['requirements/actors.md', 'requirements', 'actors.md'],
    ['requirements/requirements.md', 'requirements', 'requirements.md'],
    ['analysis/README.md', 'analysis', 'README.md'],
    ['analysis/class-diagram.puml', 'analysis', 'class-diagram.puml'],
    ['design/README.md', 'design', 'README.md'],
    ['design/class-diagram.puml', 'design', 'class-diagram.puml'],
    ['design/data-model.puml', 'design', 'data-model/data-model.puml'],
    ['design/components.puml', 'design', 'components/components.puml'],
    ['design/deployment.puml', 'design', 'deployment/deployment.puml'],
    ['design/project-configuration.md', 'design', 'project-configuration.md'],
    ['implementation/README.md', 'implementation', 'README.md'],
    ['implementation/code-map.md', 'implementation', 'code-map.md'],
    ['quality/README.md', 'quality', 'README.md'],
    ['quality/project-profile.md', 'quality', 'project-profile.md'],
    ['quality/traceability.csv', 'quality', 'traceability.csv'],
    ['quality/open-questions.md', 'quality', 'open-questions.md'],
    ['quality/audit.md', 'quality', 'audit.md'],
  ];
  const setup = extension.init({ root, config, flags, plan: [...plan, ...extension.initFiles], existing });
  const vars = templateVars(root, config);
  const created = [];
  const skipped = [];
  const unavailable = [];
  if (!existing) {
    fs.writeFileSync(configFile, JSON.stringify({
      project: config.project, outDir: config.outDir, docLanguage: config.docLanguage,
      codeRoot: config.codeRoot, paths: config.paths, useCaseDir: config.useCaseDir,
      plantuml: config.plantuml, diagrams: config.diagrams, ...(pro ? { theme: config.theme } : {}),
      ids: config.ids, targetStack: config.targetStack, ...(config.origin && { origin: config.origin }), ...(config.notes === false && { notes: false }), ...setup.settings,
    }, null, 2) + '\n');
    created.push(configFile);
  } else skipped.push(configFile);

  for (const [tpl, discipline, dest] of setup.plan) {
    const base = discipline ? dirOf(root, config, discipline) : path.resolve(root, config.outDir);
    writeFromTemplate(tpl, path.join(base, dest), vars, created, skipped, unavailable, config.diagrams.language);
  }
  if (pro) fs.mkdirSync(path.join(dirOf(root, config, 'quality'), 'decisions'), { recursive: true });
  extension.written({ root, config });
  report('init', { ...setup.notes, ...(unshared && { 'code root': unshared }), created: created.map((f) => rel(root, f)), skipped: skipped.map((f) => rel(root, f)), ...unavailableLine(unavailable) });
  printTip(pro);
}

function nextUseCaseId(root, config) {
  const prefix = config.ids.useCase;
  const pattern = new RegExp(`^id:\\s*${prefix}-(\\d+)`, 'm');
  let max = 0;
  const reqDir = path.join(dirOf(root, config, 'requirements'), config.useCaseDir);
  for (const file of filesUnder(reqDir, (f) => f.endsWith('README.md'))) {
    const match = pattern.exec(fs.readFileSync(file, 'utf8'));
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
}

const USE_CASE_NAME = /^[A-Za-z][A-Za-z0-9]*$/;

/** Writes the cards of one use case and its traceability row, without overwriting; the index is left to the caller. */
function scaffoldUseCase(root, config, name, flags) {
  if (!name || !USE_CASE_NAME.test(name)) fail('Use a camelCase name made of letters and digits, e.g. createOrder.');
  const wanted = String(flags.discipline ?? 'requirements,analysis,design,implementation').split(',');
  const ucId = flags.id ?? nextUseCaseId(root, config);
  const origin = config.origin ?? 'requirements';
  const vars = templateVars(root, config, {
    ucOrigin: origin, ucSource: origin === 'code' ? 'code' : 'model',
    ucName: name, ucId, ucTitle: flags.title ?? name, actor: flags.actor ?? 'Actor',
    ucPackage: flags.package ?? 'General', ucGoal: flags.goal ?? '',
    ucIncludes: flags.includes ?? '', ucExtends: flags.extends ?? '',
    requirement: flags.requirement ?? '', ucInterface: flags.interface ?? '',
    requirementsLink: `../../../${config.paths.requirements}/${config.useCaseDir}/${name}`,
    analysisLink: `../../../${config.paths.analysis}/${config.useCaseDir}/${name}`,
    designLink: `../../../${config.paths.design}/${config.useCaseDir}/${name}`,
    navRequirements: navigation(config, name, 'requirements'),
    navAnalysis: navigation(config, name, 'analysis'),
    navDesign: navigation(config, name, 'design'),
    navImplementation: navigation(config, name, 'implementation'),
  });
  const plan = {
    requirements: [['use-case/requirements.md', 'README.md'], ['use-case/specification.puml', 'specification.puml'], ['use-case/wireframes.puml', 'wireframes.puml']],
    analysis: [['use-case/analysis.md', 'README.md'], ['use-case/collaboration.puml', 'collaboration.puml']],
    design: [['use-case/design.md', 'README.md'], ['use-case/sequence.puml', 'sequence.puml']],
    implementation: [['use-case/implementation.md', 'README.md']],
  };
  const created = [];
  const skipped = [];
  const unavailable = [];
  const files = extension.useCaseFiles(plan, { vars, config });
  for (const discipline of wanted) {
    for (const [tpl, dest] of files[discipline] ?? []) {
      const target = path.join(dirOf(root, config, discipline), config.useCaseDir, name, dest);
      writeFromTemplate(tpl, target, vars, created, skipped, unavailable, config.diagrams.language);
    }
  }
  const traceFile = path.join(dirOf(root, config, 'quality'), 'traceability.csv');
  if (fs.existsSync(traceFile) && !fs.readFileSync(traceFile, 'utf8').includes(`,${ucId},`)) {
    const folderOf = (discipline) => (files[discipline]?.length ? rel(root, path.join(dirOf(root, config, discipline), config.useCaseDir, name)) : '');
    const row = `${vars.requirement},${ucId},${name},${folderOf('analysis')},${folderOf('design')},,\n`;
    fs.appendFileSync(traceFile, row);
  }
  return { id: ucId, created: created.map((f) => rel(root, f)), skipped: skipped.map((f) => rel(root, f)), unavailable };
}

function cmdNewUseCase(root, config, name, flags) {
  const { id, created, skipped, unavailable } = scaffoldUseCase(root, config, name, flags);
  report('new use-case', { id, created, skipped, index: writeIndex(root, config), ...unavailableLine(unavailable) });
}

/** The generated use-case block, as the extension leaves it. */
function useCaseBlock(cases, config, requirementsDir) {
  const block = indexBlock(cases, config, pro?.overviewFiles ? 'use-case-overview' : null);
  return extension.transformIndex(block, { cases, config, requirementsDir });
}

function writeIndex(root, config) {
  const base = path.resolve(root, config.outDir);
  const cases = readUseCases(base, config);
  const reqDir = dirOf(root, config, 'requirements');
  const readmeFile = path.join(reqDir, 'README.md');
  if (!fs.existsSync(readmeFile)) return 'requirements README not found; run init';
  const files = cases.length && pro?.overviewFiles ? pro.overviewFiles(cases, config.project, config.diagrams.language, config.docLanguage) : [];
  const keep = new Set(files.map((f) => f.name));
  removeStaleViews(reqDir, keep);
  for (const file of files) fs.writeFileSync(path.join(reqDir, file.name), file.content);
  fs.writeFileSync(readmeFile, applyIndex(fs.readFileSync(readmeFile, 'utf8'), useCaseBlock(cases, config, reqDir), config.docLanguage));
  tidyDocuments(base, config);
  extension.written({ root, config });
  return `${cases.length} use case(s), ${files.length} diagram source(s)`;
}

/** A use-case diagram that `index` generates, as its source or as a file rendered from it. */
const GENERATED_VIEW = /^(use-case-overview|use-cases-[a-z0-9_]+)(?:(\.puml|\.mmd)|(?:-\d\d)?(?:\.preview\.png|\.png|\.svg))$/;

/** Removes the generated views that are no longer written, with what was rendered from them. */
function removeStaleViews(directory, keep) {
  const kept = new Set([...keep].map((name) => name.replace(/\.\w+$/, '')));
  for (const name of fs.readdirSync(directory)) {
    const [, stem, source] = GENERATED_VIEW.exec(name) ?? [];
    if (stem && (source ? !keep.has(name) : !kept.has(stem))) fs.rmSync(path.join(directory, name));
  }
}

/** Takes the name of the tool out of the root page and, with `notes` off, the notes out of every document. */
function tidyDocuments(base, config) {
  const rootPage = path.join(base, 'README.md');
  const documents = config.notes === false ? filesUnder(base, (f) => f.endsWith('.md')) : [rootPage].filter((f) => fs.existsSync(f));
  for (const file of documents) {
    const text = fs.readFileSync(file, 'utf8');
    const next = config.notes === false ? withoutNotes(neutralText(text)) : neutralText(text);
    if (next !== text) fs.writeFileSync(file, next);
  }
}

function cmdIndex(root, config) {
  report('index', { updated: writeIndex(root, config) });
}

function planNames(source) {
  const blocks = [];
  const re = /@start(\w+)[^\n]*\n[\s\S]*?@end\1/g;
  let match;
  while ((match = re.exec(source)) !== null) blocks.push(match[0]);
  return blocks;
}

function atomicWrite(file, content) {
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, content);
  fs.renameSync(tmp, file);
}

async function cmdRender(root, config, flags) {
  const base = path.resolve(root, flags.path ?? config.outDir);
  const outRoot = path.resolve(root, config.outDir);
  const theme = pro ? pro.resolveTheme(config.theme) : null;
  const stateFile = path.join(outRoot, RENDER_STATE);
  const previous = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : {};
  const hash = `${pro ? pro.themeHash(theme) : 'plain'}-${DRAWING}`;
  const force = Boolean(flags.force) || previous.theme !== hash;
  const pending = new Set(previous.pending ?? []);
  const missingFonts = new Set();
  const wantPng = config.diagrams.outputs.includes('png');
  const sources = filesUnder(base, (f) => DIAGRAM_SOURCE.test(f));
  const results = { rendered: [], skipped: [], failed: [] };
  const mermaidJobs = [];
  const inside = extension.embedded(base).map(({ file, name, source }) => ({ file, source, stem: path.join(path.dirname(file), name) }));

  for (const { file, source: text, stem } of [...sources.map((f) => ({ file: f, source: fs.readFileSync(f, 'utf8'), stem: f.replace(DIAGRAM_SOURCE, '') })), ...inside]) {
    const isMermaid = file.endsWith('.mmd');
    const blocks = isMermaid ? (text.trim() ? [text] : []) : planNames(text);
    if (blocks.length === 0) { results.failed.push({ file: rel(root, file), error: isMermaid ? 'empty Mermaid source' : 'no @start/@end block found' }); continue; }
    for (let i = 0; i < blocks.length; i++) {
      const target = blocks.length === 1 ? `${stem}.svg` : `${stem}-${String(i + 1).padStart(2, '0')}.svg`;
      const preview = target.replace(/\.svg$/, '.preview.png');
      const fresh = (output) => fs.existsSync(output) && fs.statSync(output).mtimeMs >= fs.statSync(file).mtimeMs;
      const upToDate = fresh(target) && (isMermaid || !wantPng || fresh(preview));
      const key = rel(outRoot, target);
      if (upToDate && !force && !pending.has(key)) { results.skipped.push(rel(root, target)); continue; }
      pending.delete(key);
      if (isMermaid) { mermaidJobs.push({ id: target, source: blocks[i], file }); continue; }
      const source = pro ? pro.applyPlantumlTheme(blocks[i], theme) : blocks[i];
      try {
        const drawn = await withFontStacks(config, await fetchDiagram(config, source, 'svg'));
        for (const font of drawn.missing) missingFonts.add(font);
        atomicWrite(target, drawn.svg);
        results.rendered.push(rel(root, target));
        if (wantPng) atomicWrite(preview, await fetchDiagram(config, source, 'png'));
      } catch (error) {
        pending.add(key);
        results.failed.push({ file: rel(root, file), error: errorText(error, fs.readFileSync(file, 'utf8'), blocks[i], source) });
      }
    }
  }

  if (pro) {
    const mermaidResults = pro.renderMermaidBatch(mermaidJobs, theme, config.mermaid);
    for (const job of mermaidJobs) {
      const outcome = mermaidResults.get(job.id);
      if (outcome?.svg) { atomicWrite(job.id, outcome.svg); results.rendered.push(rel(root, job.id)); }
      else {
        pending.add(rel(outRoot, job.id));
        results.failed.push({ file: rel(root, job.file), error: outcome?.error ?? 'Mermaid produced no output' });
      }
    }
  }

  if (fs.existsSync(outRoot)) fs.writeFileSync(stateFile, `${JSON.stringify({ theme: hash, ...(pending.size && { pending: [...pending] }) })}\n`);
  if (config.diagrams.outputs.includes('html')) results.explorer = [cmdExplore(root, config, true)];
  const warnings = [
    ...[...missingFonts].map((font) => `the PlantUML server does not have the font "${font}": diagrams are measured with its default one and shown with Verdana or DejaVu Sans`),
    ...extension.rendered({ root, config, base }),
  ];
  report('render', { ...results, ...(warnings.length && { warnings }) });
  if (results.failed.length) process.exitCode = 1;
}

/** The message of a failed rendering, with the line counted in the file the author wrote. */
function errorText(error, file, block, sent) {
  const message = String(error.message ?? error);
  if (error.line === undefined) return message;
  const text = file.replace(/\r\n/g, '\n');
  const own = block.replace(/\r\n/g, '\n');
  const offset = Math.max(text.indexOf(own), 0);
  const above = text.slice(0, offset).split('\n').length - 1;
  return message.replace(/ at line \d+/, ` at line ${above + writtenLine(error.line, own, sent.replace(/\r\n/g, '\n'))}`);
}

function cmdExplore(root, config, quiet = false) {
  if (!pro) fail(proNotice('The interactive explorer'));
  const outRoot = path.resolve(root, config.outDir);
  const sources = filesUnder(outRoot, (f) => DIAGRAM_SOURCE.test(f));
  const data = pro.collectDiagrams(outRoot, sources);
  const target = path.join(outRoot, 'explorer.html');
  fs.writeFileSync(target, pro.buildExplorer({ project: config.project, theme: pro.resolveTheme(config.theme), data }));
  const where = `${rel(root, target)} (${data.items.length} diagrams)`;
  if (!quiet) report('explore', { written: where });
  return where;
}

function cmdInstructions(root, flags) {
  if (flags.list || !flags.target) {
    console.log('== instruction targets ==');
    for (const [name, t] of Object.entries(INSTRUCTION_TARGETS)) console.log(`${name.padEnd(9)} ${t.file}  (${t.label})`);
    if (!flags.target) return;
  }
  const names = String(flags.target).split(',').map((s) => s.trim()).filter(Boolean);
  const written = [];
  for (const name of names) {
    try {
      const result = writeInstructions(root, name, typeof flags['skill-path'] === 'string' ? flags['skill-path'] : undefined, pro?.commands ?? FREE_COMMANDS);
      written.push(`${rel(root, result.file)} (${result.created ? 'created' : result.changed ? 'updated' : 'unchanged'})`);
    } catch (error) {
      fail(String(error.message ?? error));
    }
  }
  report('instructions', { written });
}

function cmdThemes(flags) {
  if (!pro) fail(proNotice('Themes and palettes'));
  pro.printThemes(flags);
}

function cmdVersion(flags) {
  const info = pro?.versions ?? { edition: 'free', version: VERSION };
  if (flags.json) { console.log(JSON.stringify(info, null, 2)); return; }
  console.log(pro ? `rup-flow Pro ${info.pro} (built on rup-flow free ${info.free})` : `rup-flow free ${info.version}`);
}

function cmdEditions(flags) {
  const catalog = readCatalog();
  if (flags.json) { console.log(JSON.stringify({ edition: pro ? 'pro' : 'free', ...catalog }, null, 2)); return; }
  console.log(`== editions == (this installation: ${pro ? 'Pro' : 'free'})`);
  for (const group of catalog.groups) {
    console.log(`\n${group.title}`);
    for (const item of group.items) {
      const available = item.tier === 'free' || pro;
      console.log(`  ${available ? '[x]' : '[ ]'} ${item.title}${item.tier === 'pro' ? '  (Pro)' : ''}`);
    }
  }
  if (!pro) console.log(`\nThe free edition is a sample of the full workflow. Everything marked Pro: ${PRO_URL}`);
}

function frontMatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const data = {};
  if (!match) return data;
  for (const line of match[1].split(/\r?\n/)) {
    const pair = /^(\w+):\s*(.*)$/.exec(line);
    if (pair) data[pair[1]] = readValue(pair[2]);
  }
  return data;
}

function parseCsv(text) {
  return text.split(/\r?\n/).filter((line) => line.trim() && !line.startsWith('#')).map((line) => line.split(','));
}

/** A `path` or `path:line` written between backticks that names a file, not a word with a dot. */
const CITED_FILE = /`((?:[\w.@()[\]-]+\/)*[\w.@()[\]-]+\.[A-Za-z][A-Za-z0-9]*)(:\d+(?:-\d+)?)?`/g;

/** The files a document of the base cites that this line does not have. */
function absentCitations(config, text) {
  const codeRoot = path.resolve(config.projectRoot, config.codeRoot);
  const bases = [config.projectRoot];
  for (let dir = codeRoot; dir !== config.projectRoot && path.dirname(dir) !== dir && !path.relative(config.projectRoot, dir).startsWith('..'); dir = path.dirname(dir)) bases.push(dir);
  return [...new Set([...text.matchAll(CITED_FILE)].filter(([, cited, line]) => cited.includes('/') || line).map((match) => match[1]))]
    .filter((cited) => !bases.some((folder) => fs.existsSync(path.resolve(folder, cited))));
}

/** The warning about the elements of one diagram that are drawn without a name, if any. */
function blankNameWarnings(where, source, mermaid) {
  const ids = blankNames(source, mermaid);
  return ids.length ? [`${where}: ${ids.length} element(s) drawn without a name (${ids.join(', ')}): write in each the name a reader would call it`] : [];
}

/** What PlantUML and Mermaid write in the pictures they draw, which other images lack. */
const DRAWN = /<\?plantuml|data-diagram-type=|aria-roledescription=/;

/** The files rendered from a diagram whose source is gone. */
function orphanRenderings(base, embedded) {
  return filesUnder(base, (file) => /(\.preview\.png|\.svg)$/.test(file)).filter((file) => {
    const stem = file.replace(/(\.preview\.png|\.svg)$/, '');
    const stems = [stem, stem.replace(/-\d\d$/, '')];
    if (stems.some((one) => embedded.has(one) || ['.puml', '.plantuml', '.mmd'].some((ext) => fs.existsSync(`${one}${ext}`)))) return false;
    return file.endsWith('.png') || DRAWN.test(fs.readFileSync(file, 'utf8'));
  });
}

/**
 * Checks every tree, over the documents of the base line too, and compares the trees of the
 * languages. A finding only another tree than the primary one has is marked with its language.
 */
function cmdCheck(root, config, flags, view) {
  const lists = { errors: [], warnings: [], advice: [], accepted: [] };
  const trees = treesOf(config);
  trees.forEach((tree, at) => {
    if (!fs.existsSync(path.resolve(root, tree.outDir))) {
      if (at === 0) fail(`Output directory not found: ${tree.outDir}. Run init first.`);
      lists.errors.push(`${tree.outDir}: the tree of "${tree.docLanguage}" does not exist, run init`);
      return;
    }
    const found = checkTree(root, { ...config, ...tree, secondary: at > 0 }, flags, view);
    for (const [name, messages] of Object.entries(found)) {
      const known = new Set(lists[name]);
      lists[name].push(...[...new Set(messages)].filter((message) => !known.has(message))
        .map((message) => (at > 0 && !message.includes(tree.outDir) ? `[${tree.docLanguage}] ${message}` : message)));
    }
  });
  if (trees.length > 1) lists.warnings.push(...compareTrees(root, trees));

  const { errors, warnings, advice, accepted } = lists;
  report('check', { errors, warnings, ...(accepted.length && { accepted: flags.all ? accepted : accepted.length }), ...(advice.length && { advice }) });
  if (errors.length || (flags.strict && warnings.length)) process.exitCode = 1;
}

function checkTree(root, config, flags, view) {
  const base = path.resolve(root, config.outDir);
  const errors = [];
  const warnings = [];
  const advice = [];
  const accepted = [];
  const documentation = treesOf(config).map((tree) => path.resolve(root, tree.outDir));

  const mermaidStart = /^\s*(?:%%[^\n]*\n\s*)*(classDiagram|stateDiagram(-v2)?|sequenceDiagram|erDiagram|flowchart|graph|journey|gantt|pie|mindmap|timeline|requirementDiagram|C4Context|block-beta|architecture-beta)\b/;
  for (const file of filesUnder(base, (f) => DIAGRAM_SOURCE.test(f))) {
    const text = fs.readFileSync(file, 'utf8');
    if (file.endsWith('.mmd')) {
      if (!mermaidStart.test(text)) errors.push(`${rel(root, file)}: not a recognised Mermaid diagram type`);
    } else {
      const starts = (text.match(/@start\w+/g) ?? []).length;
      const ends = (text.match(/@end\w+/g) ?? []).length;
      if (starts === 0 || starts !== ends) errors.push(`${rel(root, file)}: unbalanced @start/@end`);
    }
    const stem = file.replace(DIAGRAM_SOURCE, '');
    if (!fs.existsSync(`${stem}.svg`) && !fs.existsSync(`${stem}-01.svg`)) warnings.push(`${rel(root, file)}: no rendered SVG`);
    warnings.push(...blankNameWarnings(rel(root, file), text, file.endsWith('.mmd')));
  }

  const embedded = new Set();
  for (const { file, name, source } of extension.embedded(base)) {
    const stem = path.join(path.dirname(file), name);
    embedded.add(stem);
    if (!fs.existsSync(`${stem}.svg`) && !fs.existsSync(`${stem}-01.svg`)) warnings.push(`${rel(root, file)}: no rendered SVG of its "${name}" diagram`);
    warnings.push(...blankNameWarnings(`${rel(root, file)} (${name})`, source, false));
  }
  for (const file of orphanRenderings(base, embedded)) warnings.push(`${rel(root, file)}: rendered file without a diagram source, delete it or restore the source`);

  const imageOrLink = /!?\[[^\]]*\]\(([^)\s]+)\)/g;
  for (const file of filesUnder(base, (f) => f.endsWith('.md'))) {
    const text = fs.readFileSync(file, 'utf8');
    for (const { line, problem } of frontMatterProblems(text)) errors.push(`${rel(root, file)}:${line}: front matter is not valid YAML, ${problem}: put the value in double quotes`);
    let match;
    while ((match = imageOrLink.exec(text)) !== null) {
      const target = match[1].split('#')[0];
      if (!target || /^[a-z]+:/i.test(target) || target.startsWith('{{')) continue;
      const resolved = path.resolve(path.dirname(file), decodeURI(target));
      if (fs.existsSync(resolved)) continue;
      const outside = !documentation.some((folder) => resolved.startsWith(`${folder}${path.sep}`));
      if (root !== config.projectRoot && outside) {
        if (fs.existsSync(path.resolve(config.projectRoot, path.relative(root, resolved)))) continue;
        if (view.inherited.has(file)) {
          advice.push(`${rel(root, file)}: inherited from the base, links to ${match[1]}, which this line does not have (it probably differs)`);
          continue;
        }
      }
      const stem = resolved.replace(/(\.preview)?\.(svg|png)$/, '');
      const pendingRender = stem !== resolved && (embedded.has(stem) || ['.puml', '.mmd'].some((ext) => fs.existsSync(`${stem}${ext}`)));
      (pendingRender ? warnings : errors).push(`${rel(root, file)}: ${pendingRender ? 'diagram not rendered yet' : 'broken link'} ${match[1]}`);
    }
    if (text.includes('{{')) warnings.push(`${rel(root, file)}: unresolved template placeholder`);
    const absent = view.inherited.has(file) ? absentCitations(config, text) : [];
    if (absent.length) advice.push(`${rel(root, file)}: inherited from the base, cites ${absent.join(', ')}, which this line does not have (it probably differs)`);
  }

  const useCases = {};
  const requirementsReadme = path.join(dirOf(root, config, 'requirements'), 'README.md');
  if (fs.existsSync(requirementsReadme)) {
    const cases = readUseCases(path.resolve(root, config.outDir), config);
    const expected = useCaseBlock(cases, config, path.dirname(requirementsReadme));
    const actual = neutralText(fs.readFileSync(requirementsReadme, 'utf8'));
    if (cases.length && !actual.replace(/\r\n/g, '\n').includes(expected.replace(/\r\n/g, '\n'))) warnings.push(`${rel(root, requirementsReadme)}: use-case index is stale, run "index"`);
  }
  for (const discipline of ['requirements', 'analysis', 'design', 'implementation']) {
    const dir = path.join(dirOf(root, config, discipline), config.useCaseDir);
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory())) {
      useCases[entry.name] ??= {};
      const readme = path.join(dir, entry.name, 'README.md');
      useCases[entry.name][discipline] = fs.existsSync(readme) ? frontMatter(fs.readFileSync(readme, 'utf8')) : {};
      if (!fs.existsSync(readme)) errors.push(`${discipline}/${entry.name}: missing README.md`);
    }
  }
  for (const [name, parts] of Object.entries(useCases)) {
    if (pro) {
      for (const discipline of ['analysis', 'design']) {
        if (!parts[discipline]) warnings.push(`use case ${name}: no ${discipline} realization`);
      }
    }
    if (parts.requirements && !parts.requirements.id) errors.push(`use case ${name}: requirements README has no id in front matter`);
  }

  const traceFile = path.join(dirOf(root, config, 'quality'), 'traceability.csv');
  if (fs.existsSync(traceFile)) {
    const rows = parseCsv(fs.readFileSync(traceFile, 'utf8'));
    const header = rows.shift() ?? [];
    const traced = new Set(rows.map((r) => r[1]));
    for (const [name, parts] of Object.entries(useCases)) {
      const id = parts.requirements?.id;
      if (id && !traced.has(id)) warnings.push(`use case ${name} (${id}): not in traceability.csv`);
    }
    for (const row of rows) {
      header.forEach((column, index) => {
        if (['requirement', 'code', 'test'].includes(column) && !row[index]) warnings.push(`traceability ${row[1] || row[0]}: empty "${column}"`);
      });
    }
  } else if (pro) warnings.push('traceability.csv not found');

  for (const check of extension.checks) check({ root, config, flags, errors, warnings, advice, accepted });
  return { errors, warnings, advice, accepted };
}

function cmdScan(root, config, flags) {
  if (!pro) fail(proNotice('Code to RUP (scan and reverse engineering)'));
  pro.scanCode({ root, config, flags, walk, rel, implementationDir: dirOf(root, config, 'implementation') });
}

/** Runs a command registered by the extension with the helpers of the CLI. */
async function runExtensionCommand(command, context) {
  const { root, config } = context;
  await command.run({
    ...context,
    report,
    fail,
    rel: (file) => rel(root, file),
    dirOf: (discipline) => dirOf(root, config, discipline),
    writeIndex: () => writeIndex(root, config),
    newUseCase: (name, useCaseFlags) => scaffoldUseCase(root, config, name, useCaseFlags),
    writeTemplate: (template, destination, vars = {}) => {
      const result = { created: [], skipped: [], unavailable: [] };
      writeFromTemplate(template, destination, templateVars(root, config, vars), result.created, result.skipped, result.unavailable, config.diagrams.language);
      return result;
    },
  });
}

function cmdServer(action, config) {
  const port = new URL(config.plantuml.url).port || '8085';
  const args = action === 'up' ? ['up', '-d'] : ['down'];
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'rup-server-'));
  const envFile = path.join(work, 'compose.env');
  fs.writeFileSync(envFile, `PLANTUML_PORT=${port}\n`);
  const result = spawnSync('docker', ['compose', '--env-file', envFile, '-f', COMPOSE_FILE, ...args], { stdio: 'inherit' });
  fs.rmSync(work, { recursive: true, force: true });
  if (result.status !== 0) fail('docker compose failed. Is Docker running?');
}

async function cmdHealth(config) {
  const sample = '@startuml\nAlice -> Bob : ping\n@enduml';
  try {
    await fetchDiagram(config, sample, 'svg');
    console.log(`OK: ${config.plantuml.url} rendered a test SVG`);
  } catch (error) {
    fail(`PlantUML server not usable at ${config.plantuml.url}: ${error.message}. Run "server up".`);
  }
}

function report(title, data) {
  console.log(`== ${title}${treeLabel && ` (${treeLabel})`} ==`);
  for (const [label, value] of Object.entries({ ...data, ...(inheritedNote && { inherited: inheritedNote }) })) {
    const list = Array.isArray(value) ? value : [value];
    console.log(`${label}: ${Array.isArray(value) ? list.length : value}`);
    if (Array.isArray(value)) for (const item of list) console.log(`  - ${typeof item === 'string' ? item : JSON.stringify(item)}`);
  }
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

const BASE_USAGE = pro?.usage ?? `rup-flow CLI (free edition)

  init                         create config and the documentation skeleton (domain, requirements, analysis)
  new use-case <camelName>     scaffold the requirements card and the specification diagram, refresh the index
  index                        regenerate the use-case index table from the cards
  render                       .puml -> .svg through the PlantUML server, default look
  instructions --target <t>    add or refresh the rup-flow block in an agent instruction file
                               (agents, claude, gemini, copilot, cursor; comma separated; --skill-path <dir>)
  check [--strict]             structure, links and diagrams
  editions                     what the free edition includes and what is part of Pro
  version                      the installed edition and version (--json for machines)
  server up|down|health        start, stop or verify the PlantUML container
  config                       print the resolved configuration

The project is the nearest directory with rup.config.json, from the current one upwards.
init takes --code-root <dir>; without it, src when that folder exists. --origin requirements|code|diagram
says where use cases come from.

Common flags: --root <dir> --out <docs dir> --lang <code> --project <name>
              --plantuml-url <url> --force
New use case: --title <text> --actor <names> --package <name> --goal <text> --requirement <id>
              --includes <useCaseNames> --extends <useCaseNames> --origin requirements|code|diagram

"notes": false in rup.config.json leaves the notes about other editions out of the documents.
<command> --help prints this text and runs nothing.

Themes, Mermaid, PNG previews, the interactive explorer, design and implementation artifacts,
traceability, code to RUP and RUP to code: rup-flow Pro, ${PRO_URL}`;

const EXTRA_USAGE = Object.values(extension.commands).map((command) => `  ${command.usage}`);
const USAGE = EXTRA_USAGE.length ? [BASE_USAGE, '', 'Extension commands:', ...EXTRA_USAGE].join('\n') : BASE_USAGE;

const { positional, flags } = parseArgs(process.argv.slice(2));
const [command, sub] = positional;
if ('help' in flags || positional.includes('-h')) {
  console.log(USAGE);
  process.exit(0);
}
const root = flags.root === undefined ? projectRoot(process.cwd()) ?? process.cwd() : path.resolve(String(flags.root));
requireProject(root, command, sub, flags);
const config = loadConfig(root, flags);

/** Runs the command on one project root with the configuration of one tree. */
async function dispatch(root, config, view) {
  switch (command) {
    case 'init': cmdInit(root, config, flags); break;
    case 'new':
      if (sub === 'use-case') cmdNewUseCase(root, config, positional[2], flags);
      else if (Object.hasOwn(extension.commands, `new ${sub}`)) await runExtensionCommand(extension.commands[`new ${sub}`], { root, config, flags, args: positional.slice(2) });
      else fail(!pro && sub === 'use-cases' ? proNotice('Creating use cases from a CSV file') : USAGE);
      break;
    case 'render': await cmdRender(root, config, flags); break;
    case 'explore': cmdExplore(root, config); break;
    case 'index': cmdIndex(root, config); break;
    case 'themes': cmdThemes(flags); break;
    case 'template':
      if (!pro) fail(proNotice('Stack packs, ORM guides and their templates'));
      pro.templateCommand({ skillDir: SKILL_DIR, root, name: sub, flags });
      break;
    case 'editions': cmdEditions(flags); break;
    case 'version': cmdVersion(flags); break;
    case 'instructions': cmdInstructions(root, flags); break;
    case 'check': cmdCheck(root, config, flags, view); break;
    case 'scan': cmdScan(root, config, flags); break;
    case 'server':
      if (sub === 'health') await cmdHealth(config);
      else if (sub === 'up' || sub === 'down') cmdServer(sub, config);
      else fail(`Use "server up", "server down" or "server health"${sub ? `, not "server ${sub}"` : ''}.`);
      break;
    case 'health': await cmdHealth(config); break;
    case 'config': console.log(JSON.stringify(config, (key, value) => (['projectRoot', 'inherited'].includes(key) ? undefined : value), 2)); break;
    default:
      if (Object.hasOwn(extension.commands, command ?? '')) await runExtensionCommand(extension.commands[command], { root, config, flags, args: positional.slice(1) });
      else console.log(USAGE);
  }
}

function viewOf() {
  if (!VIEWED_COMMANDS.has(command)) return openView(root, {});
  try {
    return openView(root, config);
  } catch (error) {
    return fail(error.message);
  }
}

const view = viewOf();
if (view.documents) inheritedNote = `${view.documents} documents from ${config.base}`;
const shared = { ...config, projectRoot: root, inherited: view.inherited };
const trees = TREE_COMMANDS.has(command) && !flags.path ? treesOf(config) : [{}];
if (command === 'new' && sub === 'use-case' && trees.length > 1 && !flags.id) flags.id = nextUseCaseId(view.root, { ...shared, ...trees[0] });
for (const tree of trees) {
  treeLabel = trees.length > 1 ? tree.docLanguage : '';
  await dispatch(view.root, { ...shared, ...tree }, view);
}
view.close(command !== 'check');
