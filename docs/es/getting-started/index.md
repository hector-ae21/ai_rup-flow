---
title: Primeros pasos
description: Instala rup-flow, documenta un primer sistema y entiende cómo trabajan juntos la skill, la CLI y tu agente.
nav: Introducción
---

rup-flow es una skill: una carpeta de instrucciones y una pequeña línea de comandos que tu
agente de IA para programar carga bajo demanda. Tú hablas con el agente; el agente sigue la
skill y ejecuta la CLI.

> [!NOTE]
> **Qué necesitas:** Node.js 18 o posterior, una terminal y un agente de IA para programar. Docker es
> opcional y solo sirve para dibujar los diagramas.

<a id="journey"></a>
## Recorrido

<!-- cards steps -->

1. **[Instala rup-flow](installation.md)**

   <a id="install-rup-flow"></a>
   *Instalar*

   Descomprime la skill en la carpeta de skills de tu agente.

   [Elige tu agente](installation.md)

2. **[Documenta tu primer sistema](first-documentation.md)**

   <a id="document-your-first-system"></a>
   *Documentar*

   Un prompt, una carpeta de documentos y diagramas, y una comprobación.

   [Lanza el primer prompt](first-documentation.md)

3. **[Mira cómo funciona](how-it-works.md)**

   <a id="see-how-it-works"></a>
   *Entender*

   La skill, la CLI, el servidor PlantUML y de qué se encarga cada uno.

   [Lee cómo funciona](how-it-works.md)

4. **[Comprueba tu agente](compatible-agents.md)**

   <a id="check-your-agent"></a>
   *Encajar*

   Qué agentes leen la skill directamente y cuáles leen un fichero de instrucciones.

   [Consulta los agentes compatibles](compatible-agents.md)

<!-- /cards -->

<a id="what-the-free-edition-produces"></a>
## Qué produce la edición gratuita

| Disciplina | Carpeta | Obtienes |
| --- | --- | --- |
| Modelo de dominio | `00-domain-model` | Diagrama simplificado, diccionario de entidades, reglas de negocio |
| Requisitos | `01-requirements` | Actores, catálogo de requisitos, fichas de casos de uso con un diagrama de estados de especificación |
| Análisis | `02-analysis` | Clases de análisis (boundary, control, entity) |
| Calidad | `05-quality` | Preguntas abiertas |

> [!PRO]
> **En Pro**
>
> El diseño, la implementación, la trazabilidad, las auditorías y el código en ambos sentidos
> completan las demás carpetas. Consulta [el conjunto de documentación completo](../pro/documentation-set.md).
