# archkit

> Clean Architecture project generator for TypeScript. Scaffold libraries (v0.1) and full-stack apps (v0.2+) with sensible defaults, working tests, and AI-friendly structure.

[![npm](https://img.shields.io/npm/v/@autosergach/archkit.svg)](https://www.npmjs.com/package/@autosergach/archkit)
[![npm downloads](https://img.shields.io/npm/dm/@autosergach/archkit.svg)](https://www.npmjs.com/package/@autosergach/archkit)
[![CI](https://github.com/autosergach/archkit/actions/workflows/ci.yml/badge.svg)](https://github.com/autosergach/archkit/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/@autosergach/archkit.svg)](LICENSE)

![archkit demo](docs/demo.svg)

## Quick start

```bash
npx @autosergach/archkit create my-lib
cd my-lib
pnpm install
pnpm test
```

> **Tip:** install once globally for the short `archkit` command everywhere:
> ```bash
> npm install -g @autosergach/archkit
> archkit create my-lib
> ```

You get a TypeScript library with:

- ES2022, NodeNext modules, strict TypeScript
- `vitest` for tests
- `eslint` flat config with `typescript-eslint`
- Clean Architecture skeleton: `domain/`, `application/`, `ports/`
- A working example use case (`createUser`) with passing tests

## What you get

```
my-lib/
├── src/
│   ├── domain/        # entities, value objects, errors
│   ├── application/   # use cases (depend only on ports)
│   ├── ports/         # interfaces for external dependencies
│   └── index.ts       # public API barrel
├── tests/
│   └── create-user.test.ts   # 5 passing tests out of the box
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── eslint.config.js
```

Run `pnpm test` immediately after scaffolding — all tests pass:

```
 ✓ tests/create-user.test.ts (5)

 Test Files  1 passed (1)
      Tests  5 passed (5)
```

## Commands

```bash
archkit create [project-name]      # scaffold a new project
archkit create my-lib --dry-run    # preview without writing files
archkit create my-lib --out ./libs # custom output directory
archkit --help
archkit --version
```

### Options

| Flag                    | Default                     | Description                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `--out <dir>`           | `.`                         | Where to create the project directory       |
| `--package-name <name>` | (project name, kebab-cased) | npm `name` field                            |
| `--skip-install`        | —                           | Skip the "run pnpm install?" prompt         |
| `--dry-run`             | —                           | Print planned actions without writing files |

## Why archkit

Most TypeScript scaffolders give you an empty `src/index.ts` and call it a day. archkit gives you:

- **A layered structure** you can extend without rewriting from scratch
- **A working example** (`createUser` use case + `UserRepository` port + `InMemoryUserRepository`) so the architecture is immediately tangible
- **Modern tooling only**: ESM, strict TS 5.7+, vitest 3, eslint 9 flat config — no legacy CJS, no `.eslintrc.cjs`
- **AI-friendly** by design — v0.2 adds `--ai-ready` flag to autogenerate `CLAUDE.md`, `.claude/settings.json`, and `agents.md`

## Roadmap

- ✅ v0.1 — `library-clean` template, `archkit create` command, `--dry-run`
- 🚧 v0.2 — NestJS + React fullstack template, `--ai-ready` flag (autogen `CLAUDE.md`, `.claude/settings.json`, `agents.md`)
- 🚧 v0.3 — Plugin system for custom templates

## Contributing

Feedback and PRs welcome — open a [Discussion](https://github.com/autosergach/archkit/discussions) or an Issue.

See [`docs/architecture.md`](docs/architecture.md) for how archkit itself is structured.

```bash
git clone https://github.com/autosergach/archkit.git
cd archkit
pnpm install
pnpm -r build
pnpm -r test
pnpm test:e2e
```

## License

MIT © [Alex Rogov](https://github.com/autosergach)
