---
id: DOM
status: reviewed
origin: requirements
sourceOfTruth: model
---

# Domain model

## Purpose

Business concepts of a small online shop where customers place orders for products. It feeds the use cases in [requirements](../01-requirements/README.md).

## Diagram

![Simplified domain model](./domain-model-simple.svg)

## Entity dictionary

| Entity | Definition | Key attributes | Source |
| --- | --- | --- | --- |
| Order | A customer's request to buy products | number, placedAt, status, total | confirmed |
| Customer | Person who places orders | email, name | confirmed |
| OrderLine | One product and quantity within an order | quantity, unitPrice | confirmed |
| Product | Item for sale | sku, name, price, stock | confirmed |
| Address | Shipping destination | street, city, postalCode, country | assumed |

## Business rules

| ID | Rule | Entities | Source |
| --- | --- | --- | --- |
| RN-001 | An order has at least one line | Order, OrderLine | confirmed |
| RN-002 | A line quantity does not exceed the product stock | OrderLine, Product | confirmed |
| RN-003 | The unit price of a line is the product price at the time of ordering | OrderLine, Product | assumed |

> The ranked domain model (levels of importance, attributes, multiplicities) and the entity lifecycles are part of [rup-flow Pro](https://hector-ae21.github.io/ai_rup-flow-docs/latest/pro/).
