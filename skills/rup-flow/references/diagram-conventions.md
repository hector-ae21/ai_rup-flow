# Diagram conventions (PlantUML)

## Rendering pipeline

```
.puml  ──(POST /svg)──►  PlantUML server (Docker)  ──►  .svg next to the source
```

Start the server once with `RUP server up`; check with `RUP server health`; render with `RUP render`. Markdown references the SVG: `![Domain model](./domain-model-simple.svg)`. The server runs with the `SANDBOX` security profile, so diagrams must not use `!include` of files or URLs.

A file with several `@start…/@end…` blocks yields `name-01.svg`, `name-02.svg`.

The free edition renders with the default PlantUML look. Palettes, custom colors, fonts, Mermaid and PNG previews are part of rup-flow Pro. Do not put colors or theme blocks in sources.

## Header

```
@startuml
!theme plain
hide empty members
hide circle
skinparam linetype polyline
```

Use `top to bottom direction` by default. Use `left to right direction` only for short linear flows of four elements or fewer.

## Avoiding collisions

1. Keep each diagram to ≤ 12–15 elements. Split into views before squeezing.
2. Group related elements in `package`.
3. Fix the order of elements with hidden links: `A -[hidden]right-> B`.
4. Hold elements together or apart with `together { … }` and `skinparam nodesep` / `ranksep` (50–80).
5. Prefer short relation labels; put long text in notes attached to elements, not to lines.
6. Write relations with a direction (`Order *-down- OrderLine`). A plain `--` lets both ends land on the same row.
7. Avoid relations from one hub to everything; introduce a package or an intermediate element.
8. If after two adjustments lines still cross badly, split the diagram.

Give every state and element a visible name: `state " " as Waiting` is drawn as an empty box that the reader cannot name, and `check` warns about it.

## Per diagram

| Diagram | Notes |
| --- | --- |
| Simplified domain model | Entities and relations, multiplicities on every relation, composition only for lifecycle dependency |
| Specification | Composite state named after the use case, `<<choice>>` per decision, paths marked by line style and label, short notes |
| Analysis classes | Stereotypes `<<boundary>> <<control>> <<entity>>`, arrows pointing down |

## Naming

PlantUML identifiers in English, no spaces (`as`), same names as in the model. Titles inside diagrams are optional; the Markdown heading names the diagram.

## Translated diagrams

Trees of different languages share the file names, identifiers, ids, elements and relations of each diagram. Titles, display names (`"..." as Id`), relation labels and notes are written in the language of the tree.

Translate every label except code names (identifiers, operations such as `name()`, routes, file and product names, and lists of single values such as `id / total(uuid)`); `check` lists the labels of two or more words that a tree keeps as the primary one writes them.
