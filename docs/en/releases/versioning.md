---
title: Versioning and URLs
description: Match a rup-flow package, free or Pro, to the version of the free skill it contains.
---

Three numbers answer three different questions:

- **Free version:** which release of the free skill is installed?
- **Pro version:** which release of rup-flow Pro, and which free version does it contain?
- **Release line:** which compatible `MAJOR.MINOR` contract describes it?

## Reading your own version

```console
RUP version
rup-flow free 1.6.2

RUP version
rup-flow Pro 2.2.1 (built on rup-flow free 1.6.1)
```

The same number is in the name of the package, `rup-flow-free-1.6.2.zip` or
`rup-flow-pro-2.2.1.zip`, and in the `metadata.version` of `SKILL.md`.

## How the editions map

| Pro | Contains free | Release line |
| --- | --- | --- |
| 2.2.x | 1.6.x | 1.6 |
| 2.1.x | 1.5.x | 1.5 |
| 2.0.x | 1.4.x | 1.4 |
| 1.6.x | 1.3.x | 1.3 |
| 1.5.x | 1.2.x | 1.2 |
| 1.4.x | 1.1.x | 1.1 |
| 1.0.x, 1.1.x, 1.2.x, 1.3.x | 1.0.x | 1.0 |

A Pro release belongs to the line of the free version it contains. Pro pages carry the Pro
version since which a capability exists, so one site covers both editions.

## Where the documentation is

The documentation lives in [`docs/`](https://github.com/hector-ae21/ai_rup-flow/tree/HEAD/docs) of the
free repository, in English and Spanish. It is checked in every pull request and published at
<https://docs.harrechea.dev/rup-flow/>. The site shows the current version.
