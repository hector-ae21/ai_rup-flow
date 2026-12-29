---
title: Configuración
description: Las claves de rup.config.json, gratuitas y Pro, y cómo las opciones de línea de comandos las sustituyen.
---

`rup.config.json` está en la raíz del proyecto. `init` lo crea; todas las claves son
opcionales porque se aplican los valores por defecto que se indican más abajo.

```json title="rup.config.json"
{
  "project": "my-project",
  "outDir": "docs/rup",
  "docLanguage": "en",
  "codeRoot": ".",
  "paths": {
    "domain": "00-domain-model",
    "requirements": "01-requirements",
    "analysis": "02-analysis",
    "design": "03-design",
    "implementation": "04-implementation",
    "quality": "05-quality"
  },
  "useCaseDir": "use-cases",
  "plantuml": { "url": "http://127.0.0.1:8085", "timeoutMs": 30000 },
  "diagrams": { "language": "plantuml", "outputs": ["svg"] },
  "ids": { "requirement": "RF", "nonFunctional": "RNF", "useCase": "UC", "rule": "RN", "decision": "DEC", "test": "TC" },
  "targetStack": { "language": "", "framework": "", "persistence": "", "testing": "" }
}
```

<a id="keys"></a>
## Claves

| Clave | Valor por defecto | Edición | Significado |
| --- | --- | --- | --- |
| `project` | nombre de la carpeta | **Free** | Nombre usado en los títulos |
| `outDir` | `docs/rup` | **Free** | Raíz de la documentación, relativa a la raíz del proyecto |
| `docLanguage` | `en` | **Free** | Idioma de los documentos: `en`, o `es` desde 1.5.0; los demás códigos reciben los encabezados y el texto generado en inglés. Los nombres de fichero, los ID, las claves del front matter y los identificadores de PlantUML se quedan en inglés |
| `languages` | ninguno | **Free** | Un árbol de documentación por idioma, como `{ "en": "docs/en", "es": "docs/es" }`. Consulta [Idiomas y líneas de producto](../guides/languages-and-lines.md#languages). Desde 1.5.0 |
| `base` | ninguno | **Free** | Referencia de git o carpeta de la que se leen los documentos que esta línea de producto no cambia. Consulta [Líneas de producto](../guides/languages-and-lines.md#lines). Desde 1.5.0 |
| `notes` | `true` | **Free** | `false` deja fuera de los documentos nuevos las notas sobre otras ediciones; `index` quita las ya escritas. Desde 1.5.0 |
| `origin` | `requirements` | **Free** | Origen de los casos de uso nuevos: `requirements`, `code` o `diagram`. **Pro**: `init` fija `code` cuando encuentra ficheros de código. Desde 1.4.1 |
| `codeRoot` | `.`; `init` escribe `src` cuando existe | **Pro** | Dónde está el código; lo leen `scan` y la generación de código |
| `includeTooling` | `false` | **Pro** | Busca puntos de entrada también en las carpetas `tools/`, `scripts/` y de benchmarks. Desde Pro 1.4 |
| `profile` | ninguno; `init` lo fija en un proyecto nuevo | **Pro** | `essential`, `complete` o `large`: qué se escribe y qué pide `check`. Cámbialo con `migrate --profile`, que además adapta los ficheros. Consulta [Perfiles](../pro/profiles.md). Desde Pro 2.0 |
| `interface` | `screens` | **Pro** | Cómo se accede al sistema: `screens`, `api`, `commands`, separados por comas. Una ficha puede sustituirlo. Desde Pro 1.6 |
| `language.ignore` | `[]` | **Pro** | Palabras técnicas que pertenecen al dominio, para que `check` no aconseje sobre ellas. Desde Pro 1.6 |
| `privacy.ignore` | `[]` | **Pro** | Valores que `check` admite en la documentación. Desde Pro 1.6 |
| `writtenBy` | lo fija la CLI | **Pro** | Edición y versión que escribieron por última vez la documentación; lo fijan `init` e `index`. Desde Pro 1.6 |
| `naming.existing` | ninguno | **Pro** | Nombres que el proyecto ya tenía. Sus hallazgos nunca hacen fallar y, desde Pro 2.2.0, se cuentan aparte de los avisos. Consulta [Nombres](../pro/naming.md#existing). Desde Pro 2.1.0 |
| `paths.*` | carpetas numeradas | **Free** | Nombre de la carpeta de cada disciplina dentro de `outDir` |
| `useCaseDir` | `use-cases` | **Free** | Subcarpeta que contiene una carpeta por caso de uso |
| `plantuml.url` | `http://127.0.0.1:8085` | **Free** | Dirección del servidor PlantUML |
| `plantuml.timeoutMs` | `30000` | **Free** | Tiempo máximo para una petición de renderizado |
| `diagrams.language` | `plantuml` | **Free** | `plantuml`. **Pro**: también `mermaid` |
| `diagrams.outputs` | `["svg"]` | **Free** | `svg`. **Pro**: también `png` y `html` |
| `ids.*` | `RF`, `RNF`, `UC`, `RN`, `DEC`, `TC` | **Free** | Prefijos de los identificadores estables |
| `targetStack` | vacío | **Pro** | Lenguaje, framework, persistencia y pruebas del código que se va a generar |
| `traceTag` | `@rup` | **Pro** | Etiqueta de comentario de documentación que enlaza el código con un elemento del modelo |
| `theme.preset` | `default` | **Pro** | Nombre de la paleta |
| `theme.colors.*` | ninguno | **Pro** | Colores personalizados; `levels` admite exactamente cuatro colores |
| `theme.font` | `Verdana, Arial, sans-serif` | **Pro** | Familia tipográfica de los diagramas |
| `theme.fontSize` | `14` | **Pro** | Tamaño de letra en puntos |
| `theme.roundCorner` | `6` | **Pro** | Radio de las esquinas de las cajas |
| `mermaid.image` | imagen fijada | **Pro** | Imagen de contenedor que dibuja Mermaid |
| `mermaid.timeoutMs` | `180000` | **Pro** | Tiempo máximo para un lote de Mermaid |

El proyecto es el directorio más cercano con `rup.config.json`, desde el actual hacia arriba.

<a id="precedence"></a>
## Precedencia

Las opciones de línea de comandos sustituyen al fichero, y el fichero a los valores por defecto:

```text
flags  >  rup.config.json  >  defaults
```

`config` muestra el resultado final.

<a id="changing-paths-on-an-existing-project"></a>
## Cambiar rutas en un proyecto existente

Cambiar `paths` u `outDir` cuando ya hay documentos implica mover las carpetas y
corregir los enlaces. Hazlo como un paso explícito y ejecuta `check` después.

<a id="pro-settings-in-the-free-edition"></a>
## Ajustes de Pro en la edición gratuita

La edición gratuita no ignora en silencio un ajuste de Pro. Un lenguaje Mermaid o una
salida distinta de `svg` en el fichero, o cualquiera de las opciones `--theme`, `--font`, `--font-size`,
`--color-*` o `--preview-png`, detiene el comando con un mensaje que menciona Pro. Las claves `theme` y
`mermaid` solo las lee Pro.
