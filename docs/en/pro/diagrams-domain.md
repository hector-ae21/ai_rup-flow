---
title: Domain model diagrams
description: The ranked domain model and the entity lifecycles of rup-flow Pro.
badge: pro
since: "1.0"
---

The free edition draws entities, relations and multiplicities. Pro draws the same model **ranked by importance**, with the attributes that matter, and adds the lifecycle of the entities whose state changes behaviour.

## Ranked domain model

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/domain-model-dark.svg">
  <img alt="The domain model of the online shop in three levels: Order at the core, Customer and OrderLine below, Product and Address as detail, with multiplicities and OrderLine as the association class between Order and Product" src="../../_assets/gallery/domain-model-light.svg">
</picture>

- One package per level, level 1 on top, tagged so the palette colors the bands.
- Relations point downwards where the meaning allows; a relation that points upwards is legitimate but is a signal to re-check the levels.
- Multiplicities on every relation, and composition only when the part cannot live without the whole.
- A relation with data of its own gets an association class: `(Order, Product) .. OrderLine`. No operations: methods belong to design.
- A large model adds one view per package, `domain-model-<package>.puml`; a view that leaves something out says so in a "Not drawn: ..." legend.
- Attributes that carry business meaning or that a use case needs. Trivial ones are omitted and the README says so in an "omitted attributes and why" column.
- Hidden links hold the order of the bands and of the entities inside one band, so the diagram reads the same after every change.

## Entity lifecycles

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/entity-states-dark.svg">
  <img alt="The lifecycle of an order: Draft, Placed, Shipped, Delivered and Cancelled" src="../../_assets/gallery/entity-states-light.svg">
</picture>

Only entities whose state changes behaviour get one. Each transition names the use case that causes it, so the lifecycle and the use cases cannot drift apart.

## Related

[The complete documentation set](documentation-set.md) · [Themes](themes.md) · [Diagram conventions](../diagrams/conventions.md)
