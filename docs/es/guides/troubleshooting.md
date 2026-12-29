---
title: Resolución de problemas
description: Mensajes que te puedes encontrar en la edición gratuita y qué hacer con ellos.
---

<a id="the-server-is-not-reachable"></a>
## No se puede acceder al servidor

`PlantUML server not usable at http://127.0.0.1:8085`. Arranca Docker y después ejecuta
`server up` y `health`. Si el puerto está ocupado, cambia `plantuml.url` en
`rup.config.json` (el puerto que aparece ahí es el que publica el contenedor).

## `docker compose failed. Is Docker running?`

Docker Desktop o el demonio de Docker está parado. Arráncalo y vuelve a intentarlo.

<a id="a-diagram-fails-to-render"></a>
## Un diagrama no se renderiza

El informe de renderizado nombra el fichero y dice por qué, con la línea cuando el servidor
la da:

```text
PlantUML reported an error in this diagram at line 2: Syntax Error? (Assumed diagram type: class)
```

Corrige la fuente; no pegues colores ni líneas `!include`, porque el servidor está
aislado en un sandbox.

<a id="is-part-of-rup-flow-pro"></a>
## `... is part of rup-flow Pro`

Has pedido algo que esta edición no incluye: un tema, Mermaid, vistas
PNG, el explorador, `scan` y los documentos de Pro. El mensaje incluye la
dirección de la página de Pro. Consulta la [Comparativa de Free y Pro](../pro/compare.md).

<a id="output-directory-not-found"></a>
## No se encuentra el directorio de salida

`check` necesita primero la estructura. Ejecuta `init`.

<a id="base-is-neither-a-folder-nor-a-git-ref"></a>
## `base "..." is neither a folder nor a git ref`

La [línea de producto](languages-and-lines.md#lines) no puede leer su base. Trae la rama
(`git fetch origin <branch>`) o corrige `base` en `rup.config.json`.

## `the tree of "es" does not exist`

Un idioma de [`languages`](languages-and-lines.md#languages) todavía no tiene carpeta. Ejecuta `init`.

<a id="the-agent-invents-things"></a>
## El agente se inventa cosas

Recuérdale las reglas: marcar cada afirmación como confirmada, asumida o abierta, y
enviar las reglas desconocidas a `open-questions.md`. Si improvisa más allá de lo que ofrece la edición
gratuita, pídele que en su lugar nombre lo que falta.

<a id="paths-with-spaces-on-windows"></a>
## Rutas con espacios en Windows

Ponlas entre comillas: `--root "C:\My Projects\shop"`.
