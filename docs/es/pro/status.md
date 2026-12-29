---
title: Panel de estado
description: Hasta dónde ha llegado cada caso de uso, dibujado sobre el diagrama de contexto de cada actor y listado en una tabla.
badge: pro
since: "1.6"
---

`status` muestra hasta dónde ha llegado cada caso de uso, sobre el diagrama de contexto de cada actor. Este es el del Customer en la tienda de ejemplo.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/status-dark.svg">
  <img alt="Panel de estado del Customer: el diagrama de contexto con createOrder marcado como implemented, 4 de 5, y cancelOrder como designed, 3 de 5, cada transición en el color de su etapa, con una leyenda de las etapas" src="../../_assets/gallery/status-light.svg">
</picture>

```console
RUP status
RUP render
```

`status` escribe `05-quality/status/`: un `README.md` con el número de casos de uso que han llegado
a cada etapa y una tabla con todos, y un diagrama `status-<actor>` por cada diagrama de contexto.
En PlantUML cada transición enlaza con su ficha. No edites estos ficheros; vuelve a ejecutar
`status` después de los cambios, y `check` avisa cuando el panel está obsoleto.

<a id="stages"></a>
## Etapas

Una etapa cuenta cuando sus ficheros existen, no conservan nombres de plantilla, reciben todos los
[flujos alternativos](flow-tracing.md) y las etapas anteriores también cuentan.

| Etapa | Necesita |
| --- | --- |
| specified | Ficha con sus flujos rellenos y especificación |
| analyzed | Ficha de análisis y colaboración |
| designed | Ficha de diseño y secuencia |
| implemented | Una ubicación del código en la ficha de implementación |
| tested | Una ubicación de la prueba y ninguna prueba marcada "not run" o fallida |

Una transición discontinua está pendiente y una en negrita está probada. El color de cada etapa sale
del [tema](themes.md). Los paneles en Mermaid indican la etapa solo en la etiqueta.

<a id="related"></a>
## Relacionado

[Ramas y campos](flow-tracing.md) · [Línea de comandos](../reference/cli.md#status)
