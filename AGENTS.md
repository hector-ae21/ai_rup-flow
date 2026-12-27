# AGENTS.md

Instructions for coding agents (Claude Code, Codex, Gemini CLI, Cursor, Copilot and others) working **on this repository**. To *use* the skill, read the [README](README.md) and the [documentation site](https://hector-ae21.github.io/ai_rup-flow-docs/).

## What this repository is

The free edition of the `rup-flow` skill, in the open [Agent Skills](https://agentskills.io/specification) format, also packaged as a Claude Code plugin.

| Path | Role |
| --- | --- |
| `skills/rup-flow/SKILL.md` | The skill. Keep it short; detail lives in `references/` |
| `skills/rup-flow/references/` | Methodology, loaded on demand |
| `skills/rup-flow/templates/` | Artifact templates |
| `skills/rup-flow/editions.json` | Catalogue of every artifact and capability, free or Pro |
| `skills/rup-flow/scripts/rup.mjs`, `scripts/lib/` | Dependency-free CLI (Node 18+) |
| `.claude-plugin/` | Plugin and marketplace manifests for Claude Code |
| `install.mjs` | Installer for Claude Code, `.agents/skills` clients and any folder (`--dir`) |
| `tools/` | Validation and the web ZIP |
| `examples/` | A rendered example |
| `test/` | `node:test` suites |

The user documentation lives in `hector-ae21/ai_rup-flow-docs`. There is no wiki here and none must be created.

## Commands

```bash
npm run check                 # validation + tests; must pass before a commit
node tools/package-web.mjs    # dist/rup-flow-<version>.zip
claude plugin validate .      # plugin and marketplace manifests
```

There are no runtime dependencies and nothing to install.

## Editions

- rup-flow Pro is a separate product that builds on this one. It plugs in through `scripts/pro/index.mjs`, which the CLI loads when it exists; that folder is never committed here. What such a module can register is documented on `extensionOf` in `scripts/lib/edition.mjs`.
- A capability that is not part of this edition must stop with `proNotice(...)` (exit 1) or be listed in the `available in Pro` line, never fail silently and never be reimplemented here.
- Every new artifact or capability gets an entry in `editions.json` with its `tier`. `npm run validate` rejects Pro templates.
- Generated documents and CLI output point to Pro where something is not included. Keep the wording factual and short.

## Rules

- Do not add dependencies. The CLI must run with a plain Node.js 18+ installation.
- `SKILL.md` frontmatter follows the Agent Skills spec: `name` equals the folder name, `description` is at most 200 characters, `license` is present.
- The version appears in `package.json`, `SKILL.md` (`metadata.version`) and `.claude-plugin/plugin.json`; keep them equal. `npm run validate` enforces it.
- Keep behaviour specific to one agent out of `skills/rup-flow/`. Put it in an adapter (`install.mjs`, `instructions.mjs` targets).
- Templates and references are written in English; generated documentation follows the user's `docLanguage`.
- Add or update a test for every CLI behaviour change.

## Pull requests

Work on a branch, use Conventional Commits (`feat(cli): ...`) and open a pull request; CI must pass (`CI complete`). Describe the why. Do not push to `main`. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Shell note

Some agent shells strip backslashes from heredocs and `node -e` strings. When a change involves regular expressions or escapes, edit the file with the agent's file-editing tool instead.
