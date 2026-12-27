# Domain model (free edition)

The free edition produces the simplified domain model: entities and the relations between them, with a dictionary and the business rules.

## Producing the diagram

- File `domain-model-simple.puml`; entities and relations only.
- Multiplicities on both ends of every relation.
- `top to bottom direction`. Choose relations by meaning: composition only when the part cannot live without the whole.
- Keep it to 12 entities or fewer; split before squeezing. See [diagram-conventions](diagram-conventions.md).

## Entity dictionary

For each entity: one-sentence business definition, key attributes and the source (confirmed / assumed). Omit trivial attributes and say so.

## Business rules

IDs `RN-xxx`, written as a testable sentence, with the entities they constrain and their source. A rule without a source is `assumed` until confirmed.

## Not included

The ranked domain model (levels of importance, full attributes) and the entity lifecycles are part of rup-flow Pro.
