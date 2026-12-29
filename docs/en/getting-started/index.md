---
title: Get started
description: Install rup-flow, document a first system and understand how the skill, the CLI and your agent work together.
nav: Get started overview
---

rup-flow is a skill: a folder of instructions and a small command line that your
AI coding agent loads on demand. You talk to the agent; the agent follows the
skill and runs the CLI.

> [!NOTE]
> **What you need:** Node.js 18 or newer, a shell and an AI coding agent. Docker is
> optional and only draws the diagrams.

## Journey

<!-- cards steps -->

1. **[Install rup-flow](installation.md)**

   <a id="install-rup-flow"></a>
   *Install*

   Unzip the skill into the skills folder of your agent.

   [Choose your agent](installation.md)

2. **[Document your first system](first-documentation.md)**

   <a id="document-your-first-system"></a>
   *Document*

   One prompt, a folder of documents and diagrams, and a check.

   [Run the first prompt](first-documentation.md)

3. **[See how it works](how-it-works.md)**

   <a id="see-how-it-works"></a>
   *Understand*

   The skill, the CLI, the PlantUML server and what each one is responsible for.

   [Read how it works](how-it-works.md)

4. **[Check your agent](compatible-agents.md)**

   <a id="check-your-agent"></a>
   *Fit*

   Which agents read the skill directly and which read an instruction file.

   [See compatible agents](compatible-agents.md)

<!-- /cards -->

## What the free edition produces

| Discipline | Folder | You get |
| --- | --- | --- |
| Domain model | `00-domain-model` | Simplified diagram, entity dictionary, business rules |
| Requirements | `01-requirements` | Actors, requirements catalogue, use-case cards with a specification statechart |
| Analysis | `02-analysis` | Analysis classes (boundary, control, entity) |
| Quality | `05-quality` | Open questions |

> [!PRO]
> **In Pro**
>
> Design, implementation, traceability, audits and code in both directions
> complete the other folders. See [the complete documentation set](../pro/documentation-set.md).
