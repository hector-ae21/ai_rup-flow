---
title: Modelo de dominio simplificado
description: El diagrama de dominio gratuito, cómo dibujarlo y cómo leerlo.
---

Los conceptos de negocio del proyecto y las relaciones entre ellos. Se omiten los
atributos y los niveles de importancia; el detalle está en el diccionario de entidades.

![Modelo de dominio simplificado de una tienda online con Order, OrderLine, Customer, Product y Address](../../_assets/gallery/free/domain-model-simple.svg)

[Abrir el código PlantUML](../../_assets/gallery/free/sources/domain-model-simple.puml)

<a id="how-to-draw-it"></a>
## Cómo dibujarlo

- Fichero `00-domain-model/domain-model-simple.puml`.
- Multiplicidades en los dos extremos de cada relación y `top to bottom direction`.
- Solo entidades y relaciones. Elige cada relación por su significado: composición solo
  cuando la parte no puede existir sin el todo.
- Limítalo a doce entidades o menos; divídelo antes que apretarlo.
- Los nombres son los términos de negocio registrados en el diccionario de entidades.

<a id="companion-documents"></a>
## Documentos complementarios

`00-domain-model/README.md` contiene el diccionario de entidades (definición, atributos
clave, fuente) y las reglas de negocio (`RN-xxx`).

> [!PRO]
> **En Pro**
>
> Pro dibuja el mismo modelo ordenado por importancia, con
> atributos, y añade el ciclo de vida de las entidades cuyo estado cambia el
> comportamiento. Consulta el [catálogo](index.md).
