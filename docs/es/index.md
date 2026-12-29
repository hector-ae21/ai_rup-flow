---
title: Documentación RUP y código, con cualquier agente de IA para programar
description: Convierte requisitos en documentación RUP con tu agente de IA para programar. La edición gratuita cubre lo básico; rup-flow Pro cubre todo el flujo de trabajo, en ambos sentidos.
nav: Inicio
hero:
  eyebrow: Skill de documentación RUP · rup-flow 1.6
  title: Documenta tu sistema y constrúyelo
  highlight: a partir de los mismos modelos
  lead: rup-flow enseña a tu agente de IA para programar a convertir requisitos en modelos y diagramas RUP. La edición gratuita cubre las primeras disciplinas. rup-flow Pro cubre todo el flujo de trabajo, de los requisitos al código y del código heredado de vuelta a los modelos.
actions:
  - label: Primeros pasos
    page: getting-started/index
    primary: true
  - label: Descubre qué añade Pro
    page: pro/index
    primary: false
facts:
  - value: MIT
    label: Licencia de la edición gratuita
  - value: Node.js 18+
    label: Docker solo para dibujar diagramas
  - value: 15 diagramas
    label: 3 en Free y 12 en Pro, míralos
  - value: Cualquier agente
    label: "Con terminal: Claude, Codex, Gemini, Cursor y más"
---

prompt para tu agente

```text
Use rup-flow to document this system in docs/rup, in English:
an online shop where customers place orders for products.
```

lo que obtienes en docs/rup

```text
README.md
00-domain-model/   dictionary, rules, diagram
01-requirements/   actors, requirements, use cases
02-analysis/       analysis classes
05-quality/        open questions
```

rup-flow funciona con [Claude, Codex, Gemini, Cursor y más](getting-started/compatible-agents.md).

<a id="three-steps"></a>
## Tres pasos

<!-- cards steps -->

1. **[Añade la skill](getting-started/installation.md)**

   <a id="add-the-skill"></a>
   *Instalar*

   Descomprime rup-flow en la carpeta de skills de tu agente.

   [Instalar rup-flow](getting-started/installation.md)

2. **[Describe tu sistema](getting-started/first-documentation.md)**

   <a id="describe-your-system"></a>
   *Pedir*

   El agente pregunta solo lo que no puede saber y después escribe los documentos.

   [Escribe el primer prompt](getting-started/first-documentation.md)

3. **[Renderiza y verifica](guides/render-and-check.md)**

   <a id="render-and-verify"></a>
   *Comprobar*

   Dibuja los diagramas y ejecuta `check` sobre la estructura, los enlaces y las imágenes generadas.

   [Dibujar y revisar](guides/render-and-check.md)

<!-- /cards -->

<a id="one-workflow-two-editions"></a>
## Un flujo de trabajo, dos ediciones

Cada página de este sitio dice qué edición
describe. Las páginas y filas marcadas con **Pro** pertenecen a
rup-flow Pro; todo lo demás está en la edición gratuita.

<!-- cards -->

- **[Free](getting-started/index.md)**

  <a id="free-free"></a>
  El modelo de dominio simplificado, los actores, los requisitos, los casos de uso
  con su diagrama de estados de especificación, las clases de análisis y las
  preguntas abiertas, dibujados con PlantUML. Licencia MIT.

  [Empieza con la edición gratuita](getting-started/index.md)

- **[Pro](pro/index.md)**

  <a id="pro-pro"></a>
  El modelo de dominio por niveles, quince tipos de diagrama, diseño,
  implementación y trazabilidad, código en ambos sentidos, temas, Mermaid, el
  explorador interactivo, paquetes de framework, bibliotecas de dominio y
  subagentes.

  [Explora Pro](pro/index.md)

- **[Comparativa](pro/compare.md)**

  <a id="compared"></a>
  Cada diagrama, documento, flujo de trabajo y herramienta, marcado como Free o Pro.

  [Compara las ediciones](pro/compare.md)

<!-- /cards -->

<a id="honest-by-construction"></a>
## Honesto por diseño

<a id="every-statement-has-a-source"></a>
### Cada afirmación tiene un origen

*Confirmado* por ti, *observado* en el código, *asumido* por el agente o *abierto*
como pregunta. Una suposición nunca se escribe como un hecho.

<a id="unknown-rules-become-questions"></a>
### Las reglas desconocidas se convierten en preguntas

Las reglas de negocio que faltan van a `open-questions.md` en lugar de inventarse
para que un documento parezca completo.

<a id="it-says-what-it-did-not-do"></a>
### Dice lo que no ha hecho

No da un diagrama por renderizado o revisado si no se ha ejecutado el renderizado y
se ha mirado el resultado. Lo que queda fuera de tu edición se nombra, no se improvisa.

<a id="the-diagrams"></a>
## Los diagramas

- ![Modelo de dominio simplificado](../_assets/gallery/free/domain-model-simple.svg)

  [Modelo de dominio simplificado](diagrams/domain-model-simple.md) **Free**

- ![Clases de análisis](../_assets/gallery/free/analysis-classes.svg)

  [Clases de análisis](diagrams/analysis-classes.md) **Free**

- <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../_assets/gallery/sequence-dark.svg">
    <img alt="Secuencia de diseño" src="../_assets/gallery/sequence-light.svg">
  </picture>

  [Secuencia de diseño](pro/diagrams-design.md) **Pro**

[Abre el catálogo de diagramas](diagrams/index.md)

<a id="find-your-way"></a>
## Oriéntate

<!-- cards two -->

- **[Guías](guides/index.md)**

  <a id="guides"></a>
  Documentar un sistema, cambiar casos de uso, dibujar diagramas y resolver problemas.

  [Abre las guías](guides/index.md)

- **[Referencia](reference/index.md)**

  <a id="reference"></a>
  Comandos, configuración, carpetas, identificadores y marcas de procedencia.

  [Abre la referencia](reference/index.md)

- **[Arquitectura](architecture/index.md)**

  <a id="architecture"></a>
  Estructura, comportamiento, ediciones, confianza y entrega, con diagramas.

  [Abre la arquitectura](architecture/index.md)

- **[Versiones](releases/index.md)**

  <a id="releases"></a>
  Free `1.6` y Pro `2.2`: qué ha cambiado y cómo se corresponden las versiones.

  [Abre las versiones](releases/index.md)

<!-- /cards -->

> [!NOTE]
> **Documentación actual:** este sitio describe rup-flow `1.6` (gratuita) y rup-flow
> Pro `2.2.1`.
> [Cómo se corresponden las versiones](releases/versioning.md)
