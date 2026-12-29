---
title: Contributing
description: How to improve the rup-flow documentation and report problems in the skill.
---

## The documentation

The documentation lives in [`docs/`](https://github.com/hector-ae21/ai_rup-flow/tree/HEAD/docs)
of the free repository, in English and Spanish. It is checked in every pull request and published at
<https://docs.harrechea.dev/rup-flow/>. The site shows the current version. Work on a branch and
open a pull request.

Rules that keep the site honest:

- Document released behaviour. The free edition and rup-flow Pro are both documented; mark
  every page, table row or step that belongs to Pro with `edition: pro` in the front matter
  or the Pro tag.
- Never document behaviour that does not exist, and never promise a roadmap item as if it
  shipped.
- Examples contain no credentials or private data.
- Diagrams are PlantUML sources in `docs/_assets/diagrams/sources`, drawn in a light and a
  dark look; edit the source, never the SVG, and run `npm run diagrams`.

## The skill

The free edition is developed in [ai_rup-flow](https://github.com/hector-ae21/ai_rup-flow): report a
problem or propose a change there. rup-flow Pro has a private source: report a problem with it in
the [issues of the free repository](https://github.com/hector-ae21/ai_rup-flow/issues). In both cases say which
edition and version (`RUP version`) you use.

## Reporting a problem

Open an [issue](https://github.com/hector-ae21/ai_rup-flow/issues). Report vulnerabilities privately as described
in the security policy.
