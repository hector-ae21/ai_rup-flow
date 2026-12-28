# Use cases (free edition)

## Granularity

One use case = one user goal achievable in one sitting by one primary actor. Prefer verb + object (`createOrder`, `cancelBooking`). CRUD operations on a business entity are separate use cases only if their rules differ.

## Artifacts per use case

| File | Role |
| --- | --- |
| `README.md` | Card: actor, goal, type, level, requirement, pre/postconditions, flows, rules, pending |
| `specification.puml` | **Behaviour source of truth.** Statechart of the Actor/System conversation |

Create them with `RUP new use-case <name>`. Wireframes, the analysis, design and implementation cards, and the use-case diagrams are part of rup-flow Pro.

## Index

The requirements README holds, between the `use-cases:start` and `use-cases:end` markers, a generated table (ID, use case, actor, package, requirement, status). Run `RUP index` after changing any card's front matter and never edit the block by hand (`check` warns when it is stale).

Front matter of a requirements card: `title`, `actor` (comma separated for several), `package`, `includes` and `extends` (use-case names), plus `id`, `requirement`, `status`. It has to be valid YAML: quote a value that starts with `{` or `[` or holds `: `. `actor` holds identifiers; the Actor row of the information table may give each a readable name, in the same order (`File manager` for `FileManager`), which the index and the diagrams then show.

## Card rules

- Flows are tables with Actor and System columns. One step = one interaction.
- Every alternative flow names the step where it starts, its condition and where it ends.
- Postconditions are split into success and failure.
- Every business rule used is listed with its `RN-xxx`, which must exist in the domain model.
- Anything the user did not state goes to **Pending** with the question; do not fill flows with plausible behaviour.

## Specification diagram

- A composite state named after the use case; inner states say whose turn it is or what is shown.
- Transitions are the events of the conversation, with a `<<choice>>` for each decision and the condition on every branch.
- The line style and the label mark the path: `-[bold]->` main, `-[dashed]->` failure (label `error: ...`), `-[dotted]->` cancel (label `cancel`).
- Conditions and system answers go in notes of one or two lines, on the state of the turn they answer.
- Give every transition a direction so the layout reads from top to bottom: `-down` to move forward, `-up` to go back (`check -up[dashed]-> ActorTurn`).
- The card flows and the diagram must describe the same paths; if they diverge the specification wins and the card is corrected.

## Include and extend

`includes` is only for behavior that runs every time. Optional or conditional behavior is `extends`, declared by the extending card.

## Actors and catalogue

`actors.md` lists actors and the use cases they trigger. `requirements.md` lists RF/RNF with priority, origin and confirmation. Each RF has at least one use case; each use case has at least one RF.

## Checklist before marking `reviewed`

- Main flow reaches the goal; each step has a system response.
- Failure and alternative paths exist for each input and each precondition.
- Entities, attributes and rules referenced exist in the domain model.
