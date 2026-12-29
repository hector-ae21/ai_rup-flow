---
title: Diagramas de requisitos
description: La especificación de caso de uso, los diagramas de casos de uso y los wireframes de rup-flow Pro.
badge: pro
since: "1.0"
---

<a id="use-case-specification"></a>
## Especificación de caso de uso

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/specification-dark.svg">
  <img alt="Diagrama de estados de createOrder() en Pro: la cesta, el turno del cliente, una decisión sobre las existencias y otra sobre la dirección, el camino principal hasta el pedido confirmado, dos caminos de fallo y uno de cancelación, cada uno con su estilo de línea y su color y el identificador de su flujo alternativo, de A1 a A3" src="../../_assets/gallery/specification-light.svg">
</picture>

Pro dibuja la especificación con los caminos coloreados por el tema: `-[bold]->` es el camino principal, `-[dashed]->` un fallo, con la etiqueta `error: ...`, y `-[dotted]->` una cancelación, con la etiqueta `cancel`. Cada decisión es un `<<choice>>` con la condición en cada rama, y las condiciones y las respuestas del sistema van en notas cortas.

<a id="use-case-diagram"></a>
## Diagrama de casos de uso

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/use-case-overview-dark.svg">
  <img alt="Diagrama de casos de uso de la tienda en línea con los actores Customer y Warehouse, los paquetes Ordering y Fulfilment y una relación include" src="../../_assets/gallery/use-case-overview-light.svg">
</picture>

- Los actores quedan fuera del límite del sistema; los paquetes agrupan dentro de él los casos de uso relacionados.
- Las relaciones `include` y `extend` salen del front matter de las fichas. `include` es solo para el comportamiento que se ejecuta siempre; el comportamiento opcional o condicional es `extend`, declarado por la ficha que extiende.
- Un actor no se une a un caso de uso al que llega a través de otro de los suyos: uno que otro
  incluye, o uno que extiende a otro. Todo actor conserva al menos un enlace. Desde Pro 2.0.1.
- `RUP index` lo vuelve a generar a partir de las fichas: no lo edites nunca a mano.

<a id="large-sets"></a>
## Conjuntos grandes

Desde Pro 1.6, por encima de 12 casos de uso en más de un paquete, la vista general dibuja solo los
actores y los paquetes, cada uno con su número de casos de uso, y cada paquete tiene su propio
diagrama, `use-cases-package_<name>`. El índice enumera esas vistas bajo "By package".

<a id="one-diagram-per-actor"></a>
## Un diagrama por actor

Cuando hay varios actores, Pro dibuja además un diagrama por actor solo con los casos de uso que ese actor inicia, más los que estos incluyen o extienden. Una leyenda, "Not drawn: ...", dice cuántos casos de uso de otros actores quedan fuera.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/use-cases-customer-dark.svg">
  <img alt="Diagrama de casos de uso del actor Customer: Create order, que incluye Validate stock, y Cancel order, con una leyenda que dice que no se dibuja un caso de uso de otros actores" src="../../_assets/gallery/use-cases-customer-light.svg">
</picture>

## Wireframes

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/wireframes-dark.svg">
  <img alt="Wireframe del caso de uso createOrder(): líneas de la cesta, dirección de envío y botón Place order" src="../../_assets/gallery/wireframes-light.svg">
</picture>

- Un boceto por cada pantalla del flujo, dibujado como diseño salt de PlantUML para que siga siendo texto.
- Cada campo mostrado corresponde a un atributo del dominio o a un parámetro del caso de uso; cada atributo que necesita el caso de uso aparece en alguna pantalla.
- Los wireframes son de PlantUML también cuando el proyecto usa Mermaid, porque Mermaid no tiene diagramas de wireframe.

<a id="related"></a>
## Relacionado

[Fichas de casos de uso](use-case-cards.md) · [Especificación de caso de uso](../diagrams/specification.md)
