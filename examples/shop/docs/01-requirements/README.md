---
id: REQ
status: reviewed
origin: requirements
sourceOfTruth: model
---

# Requirements

## Index

- [Actors](./actors.md)
- [Requirements catalogue](./requirements.md)

## Use cases

<!-- rup-flow:use-cases:start -->

| ID | Use case | Actor | Package | Requirement | Status |
| --- | --- | --- | --- | --- | --- |
| UC-001 | [Create order](./use-cases/createOrder/README.md) | Customer | Ordering | RF-001 | reviewed |

<!-- rup-flow:use-cases:end -->

The index is generated from the use-case cards by the `index` command. Edit the cards (front matter: `actor`, `package`, `includes`, `extends`), not this block.

## Conventions

- `specification.puml` is the behavioural source of truth of a use case: a statechart with the Actor/System conversation.
- Each use-case folder holds `README.md` and `specification.puml`.

> Use-case diagrams (general and per actor) and wireframes are part of [rup-flow Pro](https://hector-ae21.github.io/ai_rup-flow-docs/latest/pro/).
