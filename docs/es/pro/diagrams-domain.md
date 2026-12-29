---
title: Diagramas del modelo de dominio
description: El modelo de dominio clasificado por importancia y los ciclos de vida de las entidades de rup-flow Pro.
badge: pro
since: "1.0"
---

La edición gratuita dibuja entidades, relaciones y multiplicidades. Pro dibuja el mismo modelo **clasificado por importancia**, con los atributos que importan, y añade el ciclo de vida de las entidades cuyo estado cambia el comportamiento.

<a id="ranked-domain-model"></a>
## Modelo de dominio clasificado por importancia

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/domain-model-dark.svg">
  <img alt="El modelo de dominio de la tienda en línea en tres niveles: Order en el núcleo, Customer y OrderLine debajo, Product y Address como detalle, con multiplicidades y OrderLine como clase de asociación entre Order y Product" src="../../_assets/gallery/domain-model-light.svg">
</picture>

- Un paquete por nivel, con el nivel 1 arriba, etiquetado para que la paleta coloree las bandas.
- Las relaciones apuntan hacia abajo cuando el significado lo permite; una relación que apunta hacia arriba es legítima, pero es señal de que conviene revisar los niveles.
- Multiplicidades en todas las relaciones, y composición solo cuando la parte no puede existir sin el todo.
- Una relación con datos propios tiene una clase de asociación: `(Order, Product) .. OrderLine`. Sin operaciones: los métodos pertenecen al diseño.
- Un modelo grande añade una vista por paquete, `domain-model-<package>.puml`; la vista que deja algo fuera lo dice en una leyenda "Not drawn: ...".
- Los atributos que tienen significado de negocio o que un caso de uso necesita. Los triviales se omiten y el README lo indica en una columna de "atributos omitidos y por qué".
- Los enlaces ocultos mantienen el orden de las bandas y de las entidades dentro de cada banda, así que el diagrama se lee igual después de cada cambio.

<a id="entity-lifecycles"></a>
## Ciclos de vida de las entidades

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/entity-states-dark.svg">
  <img alt="El ciclo de vida de un pedido: Draft, Placed, Shipped, Delivered y Cancelled" src="../../_assets/gallery/entity-states-light.svg">
</picture>

Solo las entidades cuyo estado cambia el comportamiento tienen uno. Cada transición nombra el caso de uso que la provoca, así que el ciclo de vida y los casos de uso no pueden desviarse entre sí.

<a id="related"></a>
## Relacionado

[El conjunto de documentación completo](documentation-set.md) · [Temas](themes.md) · [Convenciones de los diagramas](../diagrams/conventions.md)
