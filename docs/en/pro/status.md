---
title: Status panel
description: How far each use case has come, drawn on the context diagram of each actor and listed in a table.
badge: pro
since: "1.6"
---

`status` shows how far each use case has come, on the context diagram of each actor. This is the one of the Customer in the example shop.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/gallery/status-dark.svg">
  <img alt="Status panel of the Customer: the context diagram with createOrder marked implemented, 4 of 5, and cancelOrder marked designed, 3 of 5, each transition in the color of its stage, with a legend of the stages" src="../../_assets/gallery/status-light.svg">
</picture>

```console
RUP status
RUP render
```

`status` writes `05-quality/status/`: a `README.md` with the number of use cases that reached each
stage and a table of all of them, and one `status-<actor>` diagram per context diagram. In PlantUML
each transition links to its card. Do not edit these files; run `status` again after changes, and
`check` warns when the panel is out of date.

## Stages

A stage counts when its files exist, hold no template names, receive every
[alternative flow](flow-tracing.md) and the stages before it count too.

| Stage | Needs |
| --- | --- |
| specified | Card with its flows filled and specification |
| analyzed | Analysis card and collaboration |
| designed | Design card and sequence |
| implemented | A code location in the implementation card |
| tested | A test location, and no test marked "not run" or failing |

A dashed transition is pending and a bold one is tested. The color of each stage comes from the
[theme](themes.md). Mermaid panels state the stage in the label only.

## Related

[Branches and fields](flow-tracing.md) · [Command line](../reference/cli.md#status)
