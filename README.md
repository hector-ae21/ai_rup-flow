# rup-flow

RUP documentation with your AI coding agent. Describe what your system must do and get a domain
model, actors, requirements, use cases and analysis classes, with PlantUML diagrams, in one fixed
structure that you can read, review and version with your code.

rup-flow is an [Agent Skill](https://agentskills.io/specification) with a small command line
(Node.js, no dependencies). It does not invent what you did not say: every statement is marked
**confirmed**, **assumed** or **open**, and unknown business rules become questions.

Documentation: <https://hector-ae21.github.io/ai_rup-flow-docs/>

## Example

Ask your agent:

```text
Use rup-flow to document an online shop in docs. Objective: let customers buy products and let the
shop fulfil orders. Actor: Customer. Requirement RF-001: a customer can place an order for one or
more products. Rules: an order has at least one line; a line quantity cannot exceed stock.
```

Among other files you get the use-case card of `createOrder` and its specification, the
conversation between actor and system as a statechart:

![Specification of the createOrder use case](examples/shop/docs/01-requirements/use-cases/createOrder/specification.svg)

The complete output is in [examples/shop](examples/shop/README.md).

## Install

### Claude Code, as a plugin

```text
/plugin marketplace add hector-ae21/ai_rup-flow
/plugin install rup-flow@rup-flow
```

The skill is then available as `/rup-flow:rup-flow`, and Claude also loads it when your request
matches it.

### Any agent that reads Agent Skills

```bash
npx skills add hector-ae21/ai_rup-flow
```

### By hand

Clone this repository and run the installer:

```bash
node install.mjs                   # Claude Code: ~/.claude/skills
node install.mjs --target agents   # clients that read ~/.agents/skills, such as Codex
node install.mjs --dir <folder>    # the skills folder of any other client
```

Or download `rup-flow-free-<version>.zip` from the
[releases](https://github.com/hector-ae21/ai_rup-flow/releases) and unzip it into the skills folder
of your client. The same file can be uploaded to Claude on the web.

rup-flow is also listed on [Agensi](https://www.agensi.io/skills/rup-flow-rup-documentation-from-requirements).

### Agents without skill support

After installing, add a short rup-flow block to the instruction file of your agent:

```bash
node <skill-dir>/scripts/rup.mjs instructions --target cursor
```

`instructions --list` shows every target.

## Publishing the documentation

The documents and diagrams do not name the tool, except for the quoted notes that point at rup-flow
Pro. Set `"notes": false` in `rup.config.json` to leave them out: `index` removes those already
written. Rendered diagrams use installed fonts (Verdana or DejaVu Sans), so they look the same when
shown as images.

## rup-flow Pro

rup-flow Pro adds design, code in both directions, traceability, audits, themes and an interactive
explorer. See the [documentation](https://hector-ae21.github.io/ai_rup-flow-docs/latest/pro/).

## Compatibility

- Claude Code, Claude on the web, Codex, Gemini CLI, Cursor, GitHub Copilot, Windsurf, Cline and
  any agent that reads Agent Skills or an instruction file and can run a shell.
- Node.js 18 or later.
- Docker is optional and only renders diagrams, with a PlantUML server on your machine.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and [PRIVACY.md](PRIVACY.md).

## License

[MIT](LICENSE).
