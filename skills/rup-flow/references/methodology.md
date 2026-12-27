# Methodology (free edition)

The free edition covers the first part of the RUP sequence, in a fixed order of dependency.

```
Domain model → Requirements → Analysis
```

Design, implementation and quality (traceability, audit) are part of rup-flow Pro; run `RUP editions` to see what each edition includes.

## Phases of work on one request

1. **Intake.** Restate the objective in one sentence, list actors, goals and constraints. Everything not said by the user is `assumed` or `open`.
2. **Gap scan.** Before modelling, list blocking questions (rules that change the model) and non-blocking ones (details). Ask the blocking ones; continue with the rest marked.
3. **Domain model.** Entities and relations. See [domain-model](domain-model.md).
4. **Requirements.** Actors, RF/RNF and use-case cards with their specification. See [use-cases](use-cases.md).
5. **Analysis.** Analysis classes (boundary, control, entity).
6. **Check.** Render, run `check`, report what was and was not verified.

Do not skip ahead: artifacts that rest on an unreviewed domain model are `draft` and say so.

## When the request needs more than the free edition

Design, implementation, traceability, audits, code to RUP, RUP to code, drift detection, themes and the explorer are not in this installation. Say so in one sentence, name the Pro edition and its address from `RUP editions`, finish the part that is possible, and do not improvise the missing artifacts.

## Granularity

- Small request (one feature): update the affected artifacts only and add the use case with `new use-case`.
- New system: run the whole free sequence, but stop after phase 3 for confirmation if the objective was ambiguous.

## Language and tone

Precise, short, business vocabulary. One term per concept across all artifacts; record the term in the entity dictionary.
