---
title: Contribuir
description: Cómo mejorar la documentación de rup-flow e informar de problemas en la skill.
---

<a id="the-documentation"></a>
## La documentación

La documentación está en [`docs/`](https://github.com/hector-ae21/ai_rup-flow/tree/HEAD/docs)
del repositorio gratuito, en inglés y en español. Se comprueba en cada pull request y se publica en
<https://docs.harrechea.dev/es/rup-flow/>. El sitio muestra la versión actual. Trabaja en una rama y
abre una pull request.

Reglas que mantienen el sitio honesto:

- Documenta el comportamiento ya publicado. Se documentan tanto la edición gratuita como rup-flow Pro; marca
  cada página, fila de tabla o paso que pertenezca a Pro con `edition: pro` en el front matter
  o con la marca Pro.
- No documentes nunca un comportamiento que no existe, ni prometas un elemento de la hoja de ruta como si ya
  estuviera publicado.
- Los ejemplos no contienen credenciales ni datos privados.
- Los diagramas son fuentes PlantUML en `docs/_assets/diagrams/sources`, dibujadas con un aspecto claro y otro
  oscuro; edita la fuente, nunca el SVG, y ejecuta `npm run diagrams`.

<a id="the-skill"></a>
## La skill

La edición gratuita se desarrolla en [ai_rup-flow](https://github.com/hector-ae21/ai_rup-flow):
informa allí de un problema o propón un cambio. El código fuente de rup-flow Pro es privado:
informa de sus problemas en las
[issues del repositorio gratuito](https://github.com/hector-ae21/ai_rup-flow/issues). En ambos casos indica qué edición y versión (`RUP version`) usas.

<a id="reporting-a-problem"></a>
## Informar de un problema

Abre una [issue](https://github.com/hector-ae21/ai_rup-flow/issues). Comunica las vulnerabilidades en privado como se describe
en la política de seguridad.
