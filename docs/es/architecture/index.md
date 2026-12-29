---
title: Arquitectura
description: Por qué rup-flow es una skill más una pequeña línea de comandos, cómo encajan sus partes y dónde queda registrada cada decisión de diseño.
nav: Introducción a la arquitectura
---

rup-flow es una skill más una pequeña línea de comandos. La skill le dice a un agente de IA
para programar qué hacer y qué no hacer nunca; la línea de comandos hace el trabajo que
tiene que ser exacto: crear la estructura, mantener un índice sincronizado, dibujar los
diagramas y comprobar el resultado. No hay ningún servicio, ninguna cuenta ni ninguna
dependencia que instalar aparte de Node.js 18.

Esta sección explica cómo encajan las piezas, en el orden en que las necesita alguien que
acaba de llegar.

<a id="the-shape-in-one-picture"></a>
## El conjunto en una imagen

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/diagrams/system-context-dark.svg">
  <img alt="Una persona pide algo a un agente de IA para programar; el agente lee la skill rup-flow, ejecuta su CLI y escribe los ficheros del proyecto; la CLI dibuja los diagramas mediante un servidor PlantUML en la misma máquina" src="../../_assets/diagrams/system-context-light.svg">
</picture>

[Abrir el código PlantUML](../../_assets/diagrams/sources/system-context.puml)

La persona nunca habla directamente con rup-flow. Habla con un agente. El agente lee las
reglas de la skill, ejecuta la CLI para los pasos mecánicos y escribe él mismo los
documentos, porque entender un negocio es la parte que necesita un modelo de lenguaje. Cada
lado hace lo que se le da bien, y la frontera entre ambos es una línea de comandos corriente
que puede usar cualquier agente con una shell.

<a id="principles"></a>
## Principios

| Principio | Qué significa en la práctica |
| --- | --- |
| Un único núcleo portable | La skill sigue el formato abierto Agent Skills. Todo lo que sea específico de un agente vive en un pequeño adaptador y nunca en la skill |
| El agente analiza, la CLI hace el trabajo repetitivo | La estructura, los índices, el renderizado y las comprobaciones son código determinista; el criterio sigue siendo del agente |
| Honestidad antes que exhaustividad | Las reglas prohíben inventar contenido, y la CLI rechaza lo que una edición no incluye en lugar de simularlo |
| Nada que instalar | Basta con Node.js 18 o posterior; Docker solo dibuja diagramas |
| Dos ediciones, una sola base de código | La CLI gratuita carga una extensión cuando la encuentra; no hay ningún fork |

<a id="where-to-read-next"></a>
## Por dónde seguir

<!-- cards -->

- **[Estructura](structure.md)**

  <a id="structure"></a>
  El contexto del sistema, los contenedores en ejecución y los componentes de la CLI.

  [Lee la estructura](structure.md)

- **[Comportamiento en ejecución](behavior.md)**

  <a id="runtime-behaviour"></a>
  Qué ocurre cuando el agente añade un caso de uso, renderiza los diagramas o arranca la CLI.

  [Lee el comportamiento](behavior.md)

- **[Ediciones y punto de extensión](editions.md)**

  <a id="editions-and-the-extension-point"></a>
  Cómo una sola línea de comandos es a la vez la edición gratuita y la Pro.

  [Lee sobre las ediciones](editions.md)

- **[Confianza y flujo de datos](trust-and-data.md)**

  <a id="trust-and-data-flow"></a>
  Qué se lee, qué se escribe y qué sale de tu máquina.

  [Lee sobre la confianza](trust-and-data.md)

- **[Calidad y decisiones](decisions.md)**

  <a id="quality-and-decisions"></a>
  Las cualidades que protege el diseño y las decisiones que hay detrás.

  [Lee las decisiones](decisions.md)

- **[Entrega](delivery.md)**

  <a id="delivery"></a>
  Las ramas, las versiones y cómo se publica esta documentación.

  [Lee sobre la entrega](delivery.md)

<!-- /cards -->
