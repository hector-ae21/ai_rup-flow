---
title: Clases de análisis
description: Las clases de frontera, control y entidad de la disciplina de análisis.
---

La primera estructura del software derivada de los casos de uso: lo que toca el usuario
(frontera), lo que coordina (control) y lo que guarda información (entidad).

![Clases de análisis de la tienda online: la vista de creación del pedido, un controlador y entidades](../../_assets/gallery/free/analysis-classes.svg)

[Abrir el código PlantUML](../../_assets/gallery/free/sources/analysis-classes.puml)

<a id="stereotypes"></a>
## Estereotipos

| Estereotipo | Función |
| --- | --- |
| `<<boundary>>` | Interfaz entre el actor y el sistema: una pantalla, un endpoint |
| `<<control>>` | Coordinación de un caso de uso |
| `<<entity>>` | Información del dominio, tomada del modelo de dominio |

<a id="conventions"></a>
## Convenciones

- Las flechas apuntan hacia abajo, de frontera a control y de control a entidad.
- Una clase de control coordina los casos de uso de una entidad, o un caso de uso de varias.
- Los nombres de las entidades son los del modelo de dominio.

> [!PRO]
> **En Pro**
>
> Pro añade una colaboración de análisis por caso de uso, con mensajes numerados, y
> la ficha de análisis que la enlaza con los requisitos y el diseño.
