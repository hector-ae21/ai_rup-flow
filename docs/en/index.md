---
title: RUP documentation and code, from any AI coding agent
description: Turn requirements into RUP documentation with your AI coding agent. The free edition covers the basics; rup-flow Pro covers the whole workflow, in both directions.
nav: Home
hero:
  eyebrow: RUP documentation skill · rup-flow 1.6
  title: Document your system and build it
  highlight: from the same models
  lead: rup-flow teaches your AI coding agent to turn requirements into RUP models and diagrams. The free edition covers the first disciplines. rup-flow Pro covers the whole workflow, from requirements to code and from legacy code back to models.
actions:
  - label: Get started
    page: getting-started/index
    primary: true
  - label: See what Pro adds
    page: pro/index
    primary: false
facts:
  - value: MIT
    label: License of the free edition
  - value: Node.js 18+
    label: Docker only to draw diagrams
  - value: 15 diagrams
    label: 3 free and 12 in Pro, see them
  - value: Any agent
    label: "With a shell: Claude, Codex, Gemini, Cursor and more"
---

prompt to your agent

```text
Use rup-flow to document this system in docs/rup, in English:
an online shop where customers place orders for products.
```

what you get in docs/rup

```text
README.md
00-domain-model/   dictionary, rules, diagram
01-requirements/   actors, requirements, use cases
02-analysis/       analysis classes
05-quality/        open questions
```

rup-flow works with [Claude, Codex, Gemini, Cursor and more](getting-started/compatible-agents.md).

## Three steps

<!-- cards steps -->

1. **[Add the skill](getting-started/installation.md)**

   <a id="add-the-skill"></a>
   *Install*

   Unzip rup-flow into the skills folder of your agent.

   [Install rup-flow](getting-started/installation.md)

2. **[Describe your system](getting-started/first-documentation.md)**

   <a id="describe-your-system"></a>
   *Ask*

   The agent asks only what it cannot know, then writes the documents.

   [Write the first prompt](getting-started/first-documentation.md)

3. **[Render and verify](guides/render-and-check.md)**

   <a id="render-and-verify"></a>
   *Check*

   It draws the diagrams and runs `check` on structure, links and renders.

   [Render and check](guides/render-and-check.md)

<!-- /cards -->

## One workflow, two editions

Every page of this site says which edition it
describes. Pages and rows marked **Pro** belong to
rup-flow Pro; everything else is in the free edition.

<!-- cards -->

- **[Free](getting-started/index.md)**

  <a id="free-free"></a>
  The simplified domain model, actors, requirements, use cases with their
  specification statechart, analysis classes and open questions, drawn with
  PlantUML. MIT licensed.

  [Start with the free edition](getting-started/index.md)

- **[Pro](pro/index.md)**

  <a id="pro-pro"></a>
  The ranked domain model, fifteen diagram types, design, implementation and
  traceability, code in both directions, themes, Mermaid, the interactive
  explorer, stack packs, domain libraries and subagents.

  [Explore Pro](pro/index.md)

- **[Compared](pro/compare.md)**

  <a id="compared"></a>
  Every diagram, document, workflow and tool, marked free or Pro.

  [Compare the editions](pro/compare.md)

<!-- /cards -->

## Honest by construction

### Every statement has a source

*Confirmed* by you, *observed* in code, *assumed* by the agent or *open* as a
question. An assumption is never written as a fact.

### Unknown rules become questions

Missing business rules go to `open-questions.md` instead of being invented to
make a document look complete.

### It says what it did not do

Diagrams are not called rendered or checked unless the render ran and the result
was looked at. Anything outside your edition is named, not improvised.

## The diagrams

- ![Simplified domain model](../_assets/gallery/free/domain-model-simple.svg)

  [Simplified domain model](diagrams/domain-model-simple.md) **Free**

- ![Analysis classes](../_assets/gallery/free/analysis-classes.svg)

  [Analysis classes](diagrams/analysis-classes.md) **Free**

- <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../_assets/gallery/sequence-dark.svg">
    <img alt="Design sequence" src="../_assets/gallery/sequence-light.svg">
  </picture>

  [Design sequence](pro/diagrams-design.md) **Pro**

[Open the diagram catalogue](diagrams/index.md)

## Find your way

<!-- cards two -->

- **[Guides](guides/index.md)**

  <a id="guides"></a>
  Document a system, change use cases, render diagrams and solve problems.

  [Open the guides](guides/index.md)

- **[Reference](reference/index.md)**

  <a id="reference"></a>
  Commands, configuration, folders, identifiers and provenance marks.

  [Open the reference](reference/index.md)

- **[Architecture](architecture/index.md)**

  <a id="architecture"></a>
  Structure, behaviour, editions, trust and delivery, with diagrams.

  [Open the architecture](architecture/index.md)

- **[Releases](releases/index.md)**

  <a id="releases"></a>
  Free `1.6` and Pro `2.2`: what changed and how versions map.

  [Open the releases](releases/index.md)

<!-- /cards -->

> [!NOTE]
> **Current documentation:** this site describes rup-flow `1.6` (free) and rup-flow
> Pro `2.2.1`.
> [How versions map](releases/versioning.md)
