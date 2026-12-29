---
title: Versionado y URL
description: Relaciona un paquete de rup-flow, Free o Pro, con la versión de la skill gratuita que contiene.
---

Tres números responden a tres preguntas distintas:

- **Versión Free:** ¿qué versión de la skill gratuita está instalada?
- **Versión Pro:** ¿qué versión de rup-flow Pro, y qué versión Free contiene?
- **Línea de versiones:** ¿qué contrato `MAJOR.MINOR` compatible la describe?

<a id="reading-your-own-version"></a>
## Consultar tu versión

```console
RUP version
rup-flow free 1.6.1

RUP version
rup-flow Pro 2.2.1 (built on rup-flow free 1.6.1)
```

El mismo número está en el nombre del paquete, `rup-flow-free-1.6.1.zip` o
`rup-flow-pro-2.2.1.zip`, y en `metadata.version` de `SKILL.md`.

<a id="how-the-editions-map"></a>
## Cómo se corresponden las ediciones

| Pro | Contiene Free | Línea de versiones |
| --- | --- | --- |
| 2.2.x | 1.6.x | 1.6 |
| 2.1.x | 1.5.x | 1.5 |
| 2.0.x | 1.4.x | 1.4 |
| 1.6.x | 1.3.x | 1.3 |
| 1.5.x | 1.2.x | 1.2 |
| 1.4.x | 1.1.x | 1.1 |
| 1.0.x, 1.1.x, 1.2.x, 1.3.x | 1.0.x | 1.0 |

Una versión de Pro pertenece a la línea de la versión Free que contiene. Las páginas de Pro
indican la versión de Pro desde la que existe cada capacidad, así que un solo sitio cubre las
dos ediciones.

<a id="where-the-documentation-is"></a>
## Dónde está la documentación

La documentación está en [`docs/`](https://github.com/hector-ae21/ai_rup-flow/tree/HEAD/docs) del
repositorio gratuito, en inglés y en español. Se comprueba en cada pull request y se publica en
<https://docs.harrechea.dev/es/rup-flow/>. El sitio muestra la versión actual.
