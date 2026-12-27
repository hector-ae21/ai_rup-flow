# Security policy

## Reporting a vulnerability

Report it privately through [GitHub security advisories](https://github.com/hector-ae21/ai_rup-flow/security/advisories/new). Do not open a public issue.

## Scope and design choices

- The CLI has no runtime dependencies and only talks to the PlantUML server you configure.
- The bundled `compose.yaml` publishes the server on `127.0.0.1` only and runs it with `PLANTUML_SECURITY_PROFILE=SANDBOX`, which blocks file and URL access from diagrams. Do not expose that port to a network without adding authentication.
- Generated documentation can contain whatever you or the code base contain. Review it before publishing.
