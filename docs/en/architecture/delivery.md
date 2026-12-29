---
title: Delivery and branches
description: How rup-flow is branched, versioned and released, and how this documentation is published.
---

## Two repositories

Each edition has its own repository. The free skill is public; rup-flow Pro is private and
mounts the free repository as a submodule. What Pro publishes is the package built from it,
not the source.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/diagrams/branch-model-dark.svg">
  <img alt="The public free repository releases the free package and is mounted as a submodule by the private Pro repository, which releases the Pro package; the documentation in the public repository describes both" src="../../_assets/diagrams/branch-model-light.svg">
</picture>

[Open the PlantUML source](../../_assets/diagrams/sources/branch-model.puml)

| Repository | Holds | Tag | Package |
| --- | --- | --- | --- |
| [ai_rup-flow](https://github.com/hector-ae21/ai_rup-flow), public | The free edition | `vMAJOR.MINOR.PATCH` | `rup-flow-free-<version>.zip` |
| Pro, private | The overlay, build, tests and license of Pro, with the free edition in `free/` | `pro-vMAJOR.MINOR.PATCH` | `rup-flow-pro-<version>.zip` |

The free repository is complete on its own and contains nothing from Pro. The submodule in Pro
points at a release tag of the free edition, so the Pro build always contains a known free
version, and the Pro package states it. The `main` branch of each repository only takes
changes through pull requests with `CI complete`.

## From change to package

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../_assets/diagrams/release-pipeline-dark.svg">
  <img alt="A pull request runs CI; once CI is complete it is merged; a tag with the version bumped and the changelog written starts the release workflow, which checks, builds and packages; the GitHub release carries the versioned ZIP, which is uploaded to the marketplace listing" src="../../_assets/diagrams/release-pipeline-light.svg">
</picture>

[Open the PlantUML source](../../_assets/diagrams/sources/release-pipeline.puml)

| Job | Checks |
| --- | --- |
| Validate | Skill format, links, no sensitive-looking names, no Pro templates in the free tree |
| Test | The CLI suite on Linux and Windows with Node.js 18 and 22 |
| Render | `init`, `new use-case`, `render` and `check` against a real PlantUML server |
| Pro tests | The built Pro skill: every command, the explorer, the example project and the package |

Validate, Test and Render run in the free repository and Pro tests in the Pro repository.

The release workflow checks that the tag equals the version in the files (in Pro, also that the
submodule is at a release tag of the free edition), runs the tests,
builds the package and attaches it to the GitHub release with the changelog section as its
notes. A release is never overwritten.

## Version identity

A package names its version in three places that must agree: the file name, `SKILL.md`
metadata and the output of `RUP version`. Pro also names the free version it contains. See
[Versioning and URLs](../releases/versioning.md).

## This documentation

The documentation lives in [`docs/`](https://github.com/hector-ae21/ai_rup-flow/tree/HEAD/docs) of the
free repository, in English and Spanish. It is checked in every pull request and published at
<https://docs.harrechea.dev/rup-flow/>. The site shows the current version.
Pro is documented in the same pages.

## Related

[Editions and the extension point](editions.md) · [Quality and decisions](decisions.md)
