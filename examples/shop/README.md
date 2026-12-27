# Example: online shop (free edition)

A small documentation set produced with the free edition of rup-flow. It is what you get from this prompt:

```
Use rup-flow to document an online shop in docs. Objective: let customers buy products and let the shop
fulfil orders. Actor: Customer. Requirement RF-001: a customer can place an order for one or more
products. Rules: an order has at least one line; a line quantity cannot exceed stock.
```

Start at [docs/README.md](docs/README.md). Things worth opening:

| To see | Open |
| --- | --- |
| The simplified domain model, dictionary and rules | [docs/00-domain-model](docs/00-domain-model/README.md) |
| A use case: card and specification (Actor/System statechart) | [docs/01-requirements/use-cases/createOrder](docs/01-requirements/use-cases/createOrder/README.md) |
| The analysis classes | [docs/02-analysis](docs/02-analysis/README.md) |
| Provenance and unknowns kept honest | [open questions](docs/05-quality/open-questions.md) |

The complete version of this example, with the ranked domain model, use-case diagrams, wireframes, collaborations, design, implementation cards, traceability and audit, is part of [rup-flow Pro](https://hector-ae21.github.io/ai_rup-flow-docs/latest/pro/).

## Reproduce and verify

```bash
node ../../skills/rup-flow/scripts/rup.mjs server up
node ../../skills/rup-flow/scripts/rup.mjs render --root .
node ../../skills/rup-flow/scripts/rup.mjs check --root .
```
