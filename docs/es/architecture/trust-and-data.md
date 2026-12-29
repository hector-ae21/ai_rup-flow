---
title: Confianza y flujo de datos
description: Qué lee y escribe rup-flow, qué envía por la red y qué no hace nunca.
---

rup-flow no tiene cuentas, ni analítica, ni ningún servicio propio. Esta página enumera todas
las fronteras que toca.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/diagrams/trust-boundaries-dark.svg">
  <img alt="En tu máquina, la CLI lee y escribe los ficheros del proyecto y envía el código fuente de los diagramas a un contenedor de PlantUML en la interfaz de loopback; el proveedor del agente procesa los prompts y los ficheros según sus propias condiciones; solo se contacta con un registro de contenedores la primera vez que arranca el contenedor" src="../../_assets/diagrams/trust-boundaries-light.svg">
</picture>

[Abrir el código PlantUML](../../_assets/diagrams/sources/trust-boundaries.puml)

<a id="on-your-machine"></a>
## En tu máquina

| Qué hace | Dónde |
| --- | --- |
| Lee y escribe ficheros | Dentro de las carpetas que le indiques: el directorio de documentación y `rup.config.json` |
| Envía el código fuente de los diagramas | Al servidor PlantUML que ejecutas en local, `http://127.0.0.1:8085` por defecto |
| Descarga una imagen de contenedor | La imagen de PlantUML desde su registro público, la primera vez que arrancas el servidor |

No se envía nada más a ningún sitio. rup-flow Pro añade una imagen más, el renderizador de
Mermaid, que se descarga la primera vez que eliges Mermaid.

<a id="the-agent"></a>
## El agente

El agente de IA que usas con la skill procesa tus prompts y los ficheros que lee según las
condiciones y la política de privacidad de su proveedor, no las de rup-flow. rup-flow no
puede verlo ni limitarlo. Elige un agente cuyas condiciones sean adecuadas para el material
que documentas.

<a id="the-plantuml-container"></a>
## El contenedor de PlantUML

El fichero de compose incluido publica el contenedor solo en `127.0.0.1` y lo ejecuta con el
perfil de seguridad `SANDBOX`, que impide que los diagramas accedan a ficheros y
direcciones. No expongas ese puerto a una red sin añadir autenticación. La CLI nunca usa un
`!include` de un fichero o de una dirección en los fuentes que escribe.

<a id="written-output"></a>
## Lo que se escribe

La documentación generada contiene lo que tú o el código contengáis. Revísala antes de
publicarla, sobre todo la que se deriva del código en rup-flow Pro: rutas, configuración y
nombres de tablas.

<a id="the-explorer-pro"></a>
## El explorador **Pro**

`explorer.html` lleva una política de seguridad de contenido que bloquea toda carga externa,
e inserta los diagramas y los documentos como nodos, nunca como HTML sin procesar. Se puede
compartir como un fichero.

<a id="reporting-a-vulnerability"></a>
## Informar de una vulnerabilidad

Comunica las vulnerabilidades en privado a quien mantiene el proyecto; no abras una issue
pública. La
[política de seguridad](https://github.com/hector-ae21/ai_rup-flow/blob/HEAD/SECURITY.md)
explica dónde.
