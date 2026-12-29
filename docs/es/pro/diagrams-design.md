---
title: Diagramas de análisis y diseño
description: Los diagramas de clases de análisis, colaboración, clases de diseño, secuencia, modelo de datos, componentes y despliegue de rup-flow Pro.
badge: pro
since: "1.0"
---

<a id="analysis-classes"></a>
## Clases de análisis

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/analysis-classes-dark.svg">
  <img alt="Clases de análisis de la tienda en línea con sus símbolos: cuatro vistas en la caja View, OrderController y ValidateStockController en Control, y Order, Product y Address en Model, con una leyenda que dice que Customer y OrderLine no se dibujan" src="../../_assets/gallery/analysis-classes-light.svg">
</picture>

Pro dibuja las clases de análisis con los mismos símbolos y cajas de capa que las colaboraciones. No hay límite de elementos: un modelo grande tiene un diagrama general y una vista por paquete, actor o parte, y la vista que deja algo fuera lo dice en una leyenda "Not drawn: ...".

<a id="analysis-collaboration"></a>
## Colaboración de análisis

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/collaboration-dark.svg">
  <img alt="Colaboración del caso de uso createOrder() en el paquete Ordering: el Customer, CreateOrderView en la caja View, OrderController y ValidateStockController en Control, y Order, Product y Address en Model, con seis mensajes numerados" src="../../_assets/gallery/collaboration-light.svg">
</picture>

Una por caso de uso: el actor, la frontera que usa, el control que coordina y las entidades afectadas, con mensajes numerados. Cada clase se dibuja con su símbolo de frontera, control o entidad, en una caja de color por capa dentro del paquete del caso de uso. Un sistema externo, como otro servicio, una base de datos o el reloj, va en su propia caja, External systems. Las fronteras solo hablan con controles; las entidades nunca llaman hacia arriba.

<a id="design-classes"></a>
## Clases de diseño

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/design-classes-dark.svg">
  <img alt="Clases de diseño de createOrder() agrupadas en los paquetes api, application, domain y persistence, con una leyenda que dice lo que no se dibuja" src="../../_assets/gallery/design-classes-light.svg">
</picture>

Paquetes por capa o por funcionalidad, según se haya registrado en una decisión, con las operaciones que expone cada clase. Las interfaces aparecen donde hay que invertir una dependencia.

<a id="design-sequence"></a>
## Secuencia de diseño

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/sequence-dark.svg">
  <img alt="Secuencia de createOrder(): una dirección incompleta responde 422; si no, empieza una transacción, cada línea se bloquea en un bucle, superar las existencias responde 409 y con existencias suficientes se guarda el pedido y se responde 201; las ramas llevan los identificadores A1 y A2 y una nota dice que A3 no envía nada" src="../../_assets/gallery/sequence-light.svg">
</picture>

Mensajes entre elementos de diseño concretos. Las ramas y repeticiones de la especificación son bloques `alt`, `opt` y `loop`, aparece cada error que nombra, y una nota marca el límite de la transacción. Debe seguir los mismos caminos que la especificación.

<a id="data-model"></a>
## Modelo de datos

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/data-model-dark.svg">
  <img alt="Modelo de datos con las tablas order, order_line y product, sus claves y claves foráneas" src="../../_assets/gallery/data-model-light.svg">
</picture>

Tablas o colecciones con sus claves, relaciones y restricciones, obtenidas a partir de las entidades y listadas con esa correspondencia. Solo se dibujan líneas para las claves foráneas.

<a id="components"></a>
## Componentes

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/components-dark.svg">
  <img alt="Componentes agrupados por capa con las interfaces que ofrecen y requieren" src="../../_assets/gallery/components-light.svg">
</picture>

Los componentes agrupados por capa, las interfaces que ofrecen y requieren, y qué componente implementa cada interfaz. Las dependencias apuntan a interfaces, no a implementaciones.

<a id="deployment"></a>
## Despliegue

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/deployment-dark.svg">
  <img alt="Despliegue del nodo de la aplicación y la base de datos" src="../../_assets/gallery/deployment-light.svg">
</picture>

Nodos, contenedores, sistemas externos y los protocolos de los enlaces.

<a id="related"></a>
## Relacionado

[El conjunto de documentación completo](documentation-set.md) · [De RUP a código](rup-to-code.md)
