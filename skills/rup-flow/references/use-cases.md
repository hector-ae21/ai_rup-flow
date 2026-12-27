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

The requirements README holds, between `rup-flow:use-cases` markers, a generated table (ID, use case, actor, package, requirement, status). Run `RUP index` after changing any card's front matter and never edit the block by hand (`check` warns when it is stale).

Front matter of a requirements card: `title`, `actor` (comma separated for several), `package`, `includes` and `extends` (use-case names), plus `id`, `requirement`, `status`.

## Card rules

- Flows are tables with Actor and System columns. One step = one interaction.
- Every alternative flow names the step where it starts, its condition and where it ends.
- Postconditions are split into success and failure.
- Every business rule used is listed with its `RN-xxx`, which must exist in the domain model.
- Anything the user did not state goes to **Pending** with the question; do not fill flows with plausible behaviour.

## Specification diagram

- A composite state named after the use case; inner states without visible label.
- Transitions are the events of the conversation; notes on transitions narrate what the Actor does and what the System answers.
- Error and cancel paths are explicit transitions.
- The card flows and the diagram must describe the same paths; if they diverge the specification wins and the card is corrected.

## Actors and catalogue

`actors.md` lists actors and the use cases they trigger. `requirements.md` lists RF/RNF with priority, origin and confirmation. Each RF has at least one use case; each use case has at least one RF.

## Checklist before marking `reviewed`

- Main flow reaches the goal; each step has a system response.
- Failure and alternative paths exist for each input and each precondition.
- Entities, attributes and rules referenced exist in the domain model.
