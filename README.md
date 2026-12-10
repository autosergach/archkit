# archkit

> Generate a TypeScript library with domain types, application logic, ports and a tested example of rejecting duplicate registrations.

[![npm](https://img.shields.io/npm/v/@autosergach/archkit.svg)](https://www.npmjs.com/package/@autosergach/archkit)
[![npm downloads](https://img.shields.io/npm/dm/@autosergach/archkit.svg)](https://www.npmjs.com/package/@autosergach/archkit)
[![CI](https://github.com/autosergach/archkit/actions/workflows/ci.yml/badge.svg)](https://github.com/autosergach/archkit/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/@autosergach/archkit.svg)](LICENSE)

## Quick start

Use Node.js 20 or newer and pnpm. Choose a **new directory** for your library.

```bash
npx @autosergach/archkit create my-lib
cd my-lib
pnpm install
pnpm test
```

With a project name supplied, the CLI runs without questions. It prints the next steps and leaves dependency installation to you. Run `archkit create` without a name in a terminal to enter one interactively. In scripts, always pass the name.

If the destination already exists (even an empty folder, a file or a symlink), the CLI stops with a nonzero exit code. Choose a different name or parent directory. A preview checks the same destination and writes nothing.

For a short command, install the CLI with `npm install -g @autosergach/archkit`. The examples below use the `archkit` executable.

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

After installing dependencies, run `pnpm test` to check the example.

```
 ✓ tests/create-user.test.ts (5)

 Test Files  1 passed (1)
      Tests  5 passed (5)
```

## Commands

```bash
archkit create                     # ask for a project name in a terminal
archkit create my-lib --dry-run    # preview without writing files
archkit create my-lib --out ./libs # custom output directory
archkit create MyLib --package-name @team/my-lib
archkit --help
archkit --version
```

### Options

| Flag                    | Default                     | Description                                        |
| ----------------------- | --------------------------- | -------------------------------------------------- |
| `--out <dir>`           | `.`                         | Where to create the project directory              |
| `--package-name <name>` | (project name, kebab-cased) | npm `name` field                                   |
| `--skip-install`        | —                           | Compatibility flag. Installation is always manual. |
| `--dry-run`             | —                           | Print planned actions without writing files        |

## What's new in 0.1.2

- Repeated or concurrent creates cannot reuse an existing project directory.
- `--version` and help show the package version. Invalid arguments report an error and exit with a nonzero status.
- Creating a project with an explicit name works with stdin closed. For example, `archkit create MyLib` creates `MyLib/` with the npm name `my-lib`.
- The published template includes a `.gitignore` and declares its ESLint globals dependency.

## Roadmap

The next experiment is adding a use case, test and export to an existing library. A NestJS + React template, agent instructions and plugins are under consideration. The current CLI supports `create` with the `library-clean` template.

## Contributing

Feedback and PRs welcome — open a [Discussion](https://github.com/autosergach/archkit/discussions) or an Issue.

See [`docs/architecture.md`](https://github.com/autosergach/archkit/blob/main/docs/architecture.md) for how archkit itself is structured.

```bash
git clone https://github.com/autosergach/archkit.git
cd archkit
pnpm install
pnpm build
pnpm test
pnpm test:e2e
```

The end-to-end tests install a packed CLI and the generated library's dependencies in temporary directories. They require registry access.

## License

MIT © [Alex Rogov](https://github.com/autosergach)
