# Structure, configuration and front matter (free edition)

## Default tree

```
<outDir>/                              default docs/rup
├── README.md                          index
├── 00-domain-model/
│   ├── README.md                      dictionary and rules
│   └── domain-model-simple.puml/.svg  entities and relations only
├── 01-requirements/
│   ├── README.md                      generated use-case index
│   ├── actors.md
│   ├── requirements.md                RF / RNF
│   └── use-cases/<name>/
│       ├── README.md                  card
│       └── specification.puml/.svg    behaviour (source of truth)
├── 02-analysis/
│   ├── README.md
│   └── class-diagram.puml/.svg
└── 05-quality/
    └── open-questions.md
```

The folders 03-design and 04-implementation, and the rest of 05-quality (profile, traceability, audit, decisions), are created by rup-flow Pro. A use case is named in camelCase (`createOrder`).

## rup.config.json

```json
{
  "project": "my-project",
  "outDir": "docs/rup",
  "docLanguage": "en",
  "codeRoot": "src",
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
  "ids": { "requirement": "RF", "nonFunctional": "RNF", "useCase": "UC", "rule": "RN", "decision": "DEC", "test": "TC" }
}
```

| Key | Meaning |
| --- | --- |
| `outDir` | Root of the generated documentation, relative to the project root |
| `languages`, `base` | [Languages and lines](languages-and-lines.md) |
| `paths.*` | Folder name of each discipline under `outDir` |
| `useCaseDir` | Subfolder that holds per-use-case folders |
| `plantuml` | Address of the PlantUML server and its timeout |
| `diagrams` | `plantuml` and `svg` in the free edition |
| `notes` | `false` leaves the notes about other editions out of new documents; `index` removes those already written |
| `ids.*` | Prefixes of the stable identifiers |

Changing `paths` or `outDir` on an existing project means moving the folders and fixing links; do it as one explicit step.

## Front matter

Every Markdown artifact (except index READMEs) starts with:

```yaml
---
id: UC-001
name: createOrder
title: Create order
actor: Customer
package: Ordering
status: draft
origin: requirements
sourceOfTruth: model
requirement: RF-001
includes: validateStock
extends:
---
```

| Key | Values |
| --- | --- |
| `status` | `draft`, `reviewed`, `approved` |
| `origin` | `requirements`, `code` or `diagram`: `new use-case --origin`, or `origin` in the config |
| `sourceOfTruth` | `code` when the origin is `code`, otherwise `model` |

## Identifiers

`RF-001` functional requirement, `RNF-001` non-functional, `UC-001` use case, `RN-001` business rule, `Q-001` question. Never reuse or renumber an ID; mark it `retired`.
