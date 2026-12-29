---
title: Analysis and design diagrams
description: The analysis classes, collaboration, design classes, sequence, data model, components and deployment diagrams of rup-flow Pro.
badge: pro
since: "1.0"
---

## Analysis classes

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/analysis-classes-dark.svg">
  <img alt="Analysis classes of the online shop with their symbols: four views in the View box, OrderController and ValidateStockController in Control, and Order, Product and Address in Model, with a legend saying that Customer and OrderLine are not drawn" src="../../_assets/gallery/analysis-classes-light.svg">
</picture>

Pro draws the analysis classes with the same symbols and layer boxes as the collaborations. There is no limit of elements: a large model gets a general diagram and one view per package, actor or part, and a view that leaves something out says so in a "Not drawn: ..." legend.

## Analysis collaboration

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/collaboration-dark.svg">
  <img alt="Collaboration of the createOrder() use case in the Ordering package: the Customer, CreateOrderView in the View box, OrderController and ValidateStockController in Control, and Order, Product and Address in Model, with six numbered messages" src="../../_assets/gallery/collaboration-light.svg">
</picture>

One per use case: the actor, the boundary used, the control that coordinates and the entities touched, with numbered messages. Each class is drawn with its boundary, control or entity symbol, in one colored box per layer inside the package of the use case. An external system, such as another service, a database or the clock, goes in its own box, External systems. Boundaries talk only to controls; entities never call upward.

## Design classes

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/design-classes-dark.svg">
  <img alt="Design classes of createOrder() grouped in the api, application, domain and persistence packages, with a legend that says what is not drawn" src="../../_assets/gallery/design-classes-light.svg">
</picture>

Packages by layer or feature, as recorded in a decision, with the operations each class exposes. Interfaces appear where a dependency must be inverted.

## Design sequence

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/sequence-dark.svg">
  <img alt="Sequence of createOrder(): an incomplete address answers 422; otherwise a transaction starts, each line is locked in a loop, exceeding the stock answers 409 and enough stock saves the order and answers 201; the branches carry the ids A1 and A2 and a note says that A3 sends nothing" src="../../_assets/gallery/sequence-light.svg">
</picture>

Messages between concrete design elements. Branches and repetitions of the specification are `alt`, `opt` and `loop` blocks, every error it names appears, and a note marks the transaction boundary. It must follow the same paths as the specification.

## Data model

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/data-model-dark.svg">
  <img alt="Data model with the order, order_line and product tables, their keys and foreign keys" src="../../_assets/gallery/data-model-light.svg">
</picture>

Tables or collections with keys, relations and constraints, mapped from the entities and listed with that mapping. Lines are drawn for foreign keys only.

## Components

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/components-dark.svg">
  <img alt="Components grouped by layer with the interfaces they provide and require" src="../../_assets/gallery/components-light.svg">
</picture>

Components grouped by layer, the interfaces they provide and require, and which component implements each interface. Dependencies point at interfaces, not at implementations.

## Deployment

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/deployment-dark.svg">
  <img alt="Deployment of the application node and the database" src="../../_assets/gallery/deployment-light.svg">
</picture>

Nodes, containers, external systems and the protocols on the links.

## Related

[The complete documentation set](documentation-set.md) · [RUP to code](rup-to-code.md)
