---
name: rup-flow
description: Free edition. Turn requirements into RUP domain model, use cases and analysis docs with PlantUML diagrams. Design, code, traceability and themes need rup-flow Pro.
license: MIT
compatibility: Needs Node.js 18+ and a shell. Docker is optional and only renders diagrams. Works with any agent that reads Agent Skills or an instruction file (Claude, Codex, Gemini, Cursor, Copilot and others).
metadata:
  author: hector-ae21
  version: "1.5.0"
  homepage: https://hector-ae21.github.io/ai_rup-flow-docs/
---

# rup-flow (free edition)

A sample of a larger workflow: from requirements to a basic RUP documentation set with one fixed structure and configurable output paths. The full workflow, design, code in both directions, traceability, themes and the interactive explorer, is **rup-flow Pro**.

```
requirements ──► domain model · use cases · analysis        (free)
                 design · code · traceability · audit       (Pro)
```

## Operating rules

1. Read `rup.config.json` in the project root first. If it does not exist, run `init` (see CLI) and ask only for what is missing: project objective and output directory.
2. Every statement in a document carries one provenance: **confirmed** (the user said it), **assumed** (proposed by you) or **open** (a question). Never present an assumption as confirmed. Unknown business rules go to `open-questions.md`, not into the model.
3. Never invent permissions, rules, states or attributes to make a document look complete.
4. Output goes where the config says (`outDir` and `paths`). Do not hard-code folder names; resolve them from the config. A path given by the user in the request overrides the config for that run.
5. Diagrams are `.puml` (PlantUML) sources rendered to `.svg` next to them. Markdown references the SVG with a relative path. Do not claim a diagram is rendered or visually checked unless you ran the render and looked at the result.
6. Write documents in `docLanguage`; keep file names, IDs, front-matter keys and PlantUML identifiers in English. `languages` and `base`: [how](references/languages-and-lines.md).
7. Keep a single source of truth per artifact (`sourceOfTruth` in front matter).

## What this edition does not do

When the user asks for something this installation does not include, say so in one sentence, name rup-flow Pro and give the address printed by `RUP editions`, deliver the part that is possible, and **do not improvise the missing artifacts**. That covers: ranked domain model, entity lifecycles, use-case diagrams, wireframes, collaborations, design (classes, sequences, data model, components, deployment), implementation and tests cards, traceability, audits and decision records, code to RUP, RUP to code, drift detection, subagents, Mermaid, themes and colors, PNG previews and the explorer.

## Pick the workflow

| User intent | Read |
| --- | --- |
| Requirements or idea to documentation | [methodology](references/methodology.md), [domain-model](references/domain-model.md), [use-cases](references/use-cases.md) |
| Draw or fix a diagram | [diagram-conventions](references/diagram-conventions.md) |
| Folder layout, config, front matter | [structure](references/structure.md) |

Load only the references the task needs.

## CLI

Commands work from the project root or any folder below it: the project is the nearest directory with `rup.config.json`, and only `init` and the commands that need no project run without one. `RUP` below means `node <skill-dir>/scripts/rup.mjs`, where `<skill-dir>` is the directory that contains this SKILL.md (use its absolute path).

| Command | Effect |
| --- | --- |
| `RUP init [--out docs/rup] [--lang es] [--project name] [--code-root dir]` | Create `rup.config.json` and the documentation skeleton. `codeRoot` is `--code-root`, or `src` when that folder exists. Never overwrites. |
| `RUP new use-case createOrder --title "Create order" --actor Admin --package Ordering --goal "..." [--includes a,b] [--extends c] [--origin code]` | Scaffold the requirements card and the specification diagram, and refresh the index. |
| `RUP index` | Regenerate the use-case index table from the cards. Run it after editing a card's front matter. |
| `RUP render [--path dir] [--force]` | Render every `.puml` through the PlantUML server to `.svg`. |
| `RUP check [--strict]` | Structure, links and diagrams. |
| `RUP editions` | What the free edition includes and what is part of Pro. |
| `RUP server up` / `down` / `health` | PlantUML server in Docker (default `http://127.0.0.1:8085`). |
| `RUP instructions --target agents,cursor,...` | Add or refresh the rup-flow block in an agent instruction file. |
| `RUP config` | Show the resolved configuration. |

Flags override `rup.config.json`.

## Standard loop

```
understand → list gaps and questions → model → write artifacts → render → check
```

Finish each run by reporting: files created or changed, open questions, checks that were not executed, the next step, and, when the request went beyond this edition, which part needs rup-flow Pro.
