---
title: Configuration
description: The rup.config.json keys, free and Pro, and how flags override them.
---

`rup.config.json` sits in the project root. `init` creates it; every key is
optional because the defaults below apply.

```json title="rup.config.json"
{
  "project": "my-project",
  "outDir": "docs/rup",
  "docLanguage": "en",
  "codeRoot": ".",
  "paths": {
    "domain": "00-domain-model",
    "requirements": "01-requirements",
    "analysis": "02-analysis",
    "design": "03-design",
    "implementation": "04-implementation",
    "quality": "05-quality"
  },
  "useCaseDir": "use-cases",
  "plantuml": { "url": "http://127.0.0.1:8085", "timeoutMs": 30000 },
  "diagrams": { "language": "plantuml", "outputs": ["svg"] },
  "ids": { "requirement": "RF", "nonFunctional": "RNF", "useCase": "UC", "rule": "RN", "decision": "DEC", "test": "TC" },
  "targetStack": { "language": "", "framework": "", "persistence": "", "testing": "" }
}
```

## Keys

| Key | Default | Edition | Meaning |
| --- | --- | --- | --- |
| `project` | folder name | **Free** | Name used in titles |
| `outDir` | `docs/rup` | **Free** | Root of the documentation, relative to the project root |
| `docLanguage` | `en` | **Free** | Language of the documents: `en`, or `es` since 1.5.0; other codes get the English headings and generated text. File names, IDs, front-matter keys and PlantUML identifiers stay in English |
| `languages` | none | **Free** | One documentation tree per language, such as `{ "en": "docs/en", "es": "docs/es" }`. See [Languages and product lines](../guides/languages-and-lines.md#languages). Since 1.5.0 |
| `base` | none | **Free** | A git ref or a folder that the documents this product line does not change are read from. See [Product lines](../guides/languages-and-lines.md#lines). Since 1.5.0 |
| `notes` | `true` | **Free** | `false` leaves the notes about other editions out of new documents; `index` removes those already written. Since 1.5.0 |
| `origin` | `requirements` | **Free** | Origin of the new use cases: `requirements`, `code` or `diagram`. **Pro**: `init` sets `code` when it finds source files. Since 1.4.1 |
| `codeRoot` | `.`; `init` writes `src` when it exists | **Pro** | Where the code lives; read by `scan` and by code generation |
| `includeTooling` | `false` | **Pro** | Also scan the `tools/`, `scripts/` and benchmark folders for entry points. Since Pro 1.4 |
| `profile` | none; `init` sets it on a new project | **Pro** | `essential`, `complete` or `large`: what is written and what `check` asks for. Change it with `migrate --profile`, which also adapts the files. See [Profiles](../pro/profiles.md). Since Pro 2.0 |
| `interface` | `screens` | **Pro** | How the system is reached: `screens`, `api`, `commands`, comma separated. A card overrides it. Since Pro 1.6 |
| `language.ignore` | `[]` | **Pro** | Technical words that belong to the domain, so `check` does not advise on them. Since Pro 1.6 |
| `privacy.ignore` | `[]` | **Pro** | Values that `check` accepts in the documentation. Since Pro 1.6 |
| `writtenBy` | set by the CLI | **Pro** | Edition and version that last wrote the documentation; `init` and `index` set it. Since Pro 1.6 |
| `naming.existing` | none | **Pro** | Names the project already had. Their findings never fail and, since Pro 2.2.0, are counted apart from the warnings. See [Names](../pro/naming.md#existing). Since Pro 2.1.0 |
| `paths.*` | numbered folders | **Free** | Folder name of each discipline under `outDir` |
| `useCaseDir` | `use-cases` | **Free** | Subfolder that holds one folder per use case |
| `plantuml.url` | `http://127.0.0.1:8085` | **Free** | Address of the PlantUML server |
| `plantuml.timeoutMs` | `30000` | **Free** | Time allowed for one render request |
| `diagrams.language` | `plantuml` | **Free** | `plantuml`. **Pro**: also `mermaid` |
| `diagrams.outputs` | `["svg"]` | **Free** | `svg`. **Pro**: also `png` and `html` |
| `ids.*` | `RF`, `RNF`, `UC`, `RN`, `DEC`, `TC` | **Free** | Prefixes of the stable identifiers |
| `targetStack` | empty | **Pro** | Language, framework, persistence and testing of the code to generate |
| `traceTag` | `@rup` | **Pro** | Doc-comment tag that links code to a model element |
| `theme.preset` | `default` | **Pro** | Palette name |
| `theme.colors.*` | none | **Pro** | Color overrides; `levels` takes exactly four colors |
| `theme.font` | `Verdana, Arial, sans-serif` | **Pro** | Font family of the diagrams |
| `theme.fontSize` | `14` | **Pro** | Font size in points |
| `theme.roundCorner` | `6` | **Pro** | Corner radius of boxes |
| `mermaid.image` | pinned image | **Pro** | Container image that draws Mermaid |
| `mermaid.timeoutMs` | `180000` | **Pro** | Time allowed for a Mermaid batch |

The project is the nearest directory with `rup.config.json`, from the current one upwards.

## Precedence

Flags override the file, and the file overrides the defaults:

```text
flags  >  rup.config.json  >  defaults
```

`config` prints the resolved result.

## Changing paths on an existing project

Changing `paths` or `outDir` after documents exist means moving the folders and
fixing the links. Do it as one explicit step and run `check` afterwards.

## Pro settings in the free edition

The free edition does not ignore a Pro setting silently. A Mermaid language or a
non-`svg` output in the file, or any `--theme`, `--font`, `--font-size`,
`--color-*` or `--preview-png` flag, stops the command with a message that names Pro. `theme` and
`mermaid` keys are only read by Pro.
