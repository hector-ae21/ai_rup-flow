# Contributing

Thank you for improving rup-flow. Bug reports and feature requests go to the [issues](https://github.com/hector-ae21/ai_rup-flow/issues); changes arrive as pull requests.

## Setup

Node.js 18+ is the only requirement; there are no dependencies to install. Docker is needed only to render diagrams.

```bash
npm run check
node tools/package-web.mjs
```

## Branches and pull requests

`main` is protected. Fork the repository or create a branch, use [Conventional Commits](https://www.conventionalcommits.org/) (`feat(cli): ...`) and open a pull request. CI must pass (`CI complete`). Describe the why in the body.

## Layout

| Path | What it is |
| --- | --- |
| `skills/rup-flow/` | The skill: `SKILL.md`, `editions.json`, `references/`, `templates/`, `scripts/rup.mjs`, `runtime/compose.yaml` |
| `.claude-plugin/` | Plugin and marketplace manifests |
| `examples/` | Generated sample documentation |
| `tools/` | Validation and the web ZIP |
| `test/` | CLI tests |

## Rules

- The CLI has no dependencies and runs with a plain Node.js 18+.
- A change in what the CLI does needs a test.
- What a capability outside this edition does is stop with a notice; it never fails silently.
- What only one agent needs stays out of `skills/rup-flow/`: it goes in an adapter (`install.mjs`, or the targets of `instructions.mjs`).
- `SKILL.md` stays short; detail goes in `references/`.
- The `description` in `SKILL.md` is at most 200 characters; `npm run validate` enforces it.
- A new template needs an entry in `init` or `new use-case` in `rup.mjs`, an entry in `editions.json` and a test.
- Templates and references are written in English. Generated documentation language is the user's `docLanguage`.
- Keep environment reads and sensitive-looking names (see `RISKY` in `tools/validate.mjs`) out of code, workflows and manifests.
- Contributions are accepted under the [MIT license](LICENSE).

## Releasing

For maintainers:

1. Move the `Unreleased` entries of `CHANGELOG.md` to a new `## [x.y.z]` section.
2. Bump the version in `package.json`, `skills/rup-flow/SKILL.md` and `.claude-plugin/plugin.json`.
3. Merge to `main`, then tag `vX.Y.Z`.
4. The release workflow checks, builds `rup-flow-free-<version>.zip` and attaches it to the GitHub release.
