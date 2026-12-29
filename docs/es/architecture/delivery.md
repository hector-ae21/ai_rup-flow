---
title: Entrega y ramas
description: Cómo se gestionan las ramas, las versiones y los lanzamientos de rup-flow, y cómo se publica esta documentación.
---

<a id="two-repositories"></a>
## Dos repositorios

Cada edición tiene su propio repositorio. La skill gratuita es pública; rup-flow Pro es
privado e incorpora el repositorio gratuito como submódulo. Lo que Pro publica es el paquete
construido a partir de él, no el código fuente.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/diagrams/branch-model-dark.svg">
  <img alt="El repositorio público gratuito publica el paquete gratuito y el repositorio privado Pro lo incorpora como submódulo y publica el paquete Pro; la documentación del repositorio público describe ambos" src="../../_assets/diagrams/branch-model-light.svg">
</picture>

[Abrir el código PlantUML](../../_assets/diagrams/sources/branch-model.puml)

| Repositorio | Contiene | Etiqueta de Git | Paquete |
| --- | --- | --- | --- |
| [ai_rup-flow](https://github.com/hector-ae21/ai_rup-flow), público | La edición gratuita | `vMAJOR.MINOR.PATCH` | `rup-flow-free-<version>.zip` |
| Pro, privado | La capa, la construcción, los tests y la licencia de Pro, con la edición gratuita en `free/` | `pro-vMAJOR.MINOR.PATCH` | `rup-flow-pro-<version>.zip` |

El repositorio gratuito está completo por sí solo y no contiene nada de Pro. El submódulo de
Pro apunta a una etiqueta de publicación de la edición gratuita, así que la construcción de
Pro siempre contiene una versión gratuita conocida, y el paquete Pro la indica. La rama
`main` de cada repositorio solo admite cambios mediante pull requests con `CI complete`.

<a id="from-change-to-package"></a>
## Del cambio al paquete

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/diagrams/release-pipeline-dark.svg">
  <img alt="Una pull request ejecuta la CI; cuando la CI está completa, se fusiona; una etiqueta de Git con la versión incrementada y el registro de cambios escrito inicia el workflow de publicación, que comprueba, construye y empaqueta; la release de GitHub lleva el ZIP versionado, que se sube a la ficha del marketplace" src="../../_assets/diagrams/release-pipeline-light.svg">
</picture>

[Abrir el código PlantUML](../../_assets/diagrams/sources/release-pipeline.puml)

| Job | Comprobaciones |
| --- | --- |
| Validate | Formato de la skill, enlaces, ningún nombre con aspecto de ser sensible, ninguna plantilla Pro en el árbol gratuito |
| Test | La batería de tests de la CLI en Linux y Windows con Node.js 18 y 22 |
| Render | `init`, `new use-case`, `render` y `check` contra un servidor PlantUML real |
| Pro tests | La skill Pro construida: todos los comandos, el explorador, el proyecto de ejemplo y el paquete |

Validate, Test y Render se ejecutan en el repositorio gratuito, y Pro tests en el repositorio
Pro.

El workflow de publicación comprueba que la etiqueta de Git coincide con la versión de los
ficheros (en Pro, también que el submódulo esté en una etiqueta de publicación de la edición
gratuita), ejecuta los tests, construye el paquete y lo adjunta a la release de GitHub con la
sección del registro de cambios como notas. Una versión publicada nunca se sobrescribe.

<a id="version-identity"></a>
## Identidad de la versión

Un paquete nombra su versión en tres sitios que deben coincidir: el nombre del fichero, los
metadatos de `SKILL.md` y la salida de `RUP version`. Pro nombra además la versión gratuita
que contiene. Consulta [Versionado y URL](../releases/versioning.md).

<a id="this-documentation"></a>
## Esta documentación

La documentación está en [`docs/`](https://github.com/hector-ae21/ai_rup-flow/tree/HEAD/docs) del
repositorio gratuito, en inglés y en español. Se comprueba en cada pull request y se publica en
<https://docs.harrechea.dev/es/rup-flow/>. El sitio muestra la versión actual.
Pro se documenta en las mismas páginas.

<a id="related"></a>
## Relacionado

[Ediciones y punto de extensión](editions.md) · [Calidad y decisiones](decisions.md)
