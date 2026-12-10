# archkit Architecture

## Overview

archkit is a TypeScript monorepo with two packages:

- **`archkit-core`** (private) — domain logic. Pure TS, no Node-specific APIs except `node:path` for path normalization. Side effects abstracted behind `FileSystemPort`.
- **`@autosergach/archkit`** (public, published to npm) — CLI binary. Provides `NodeFileSystemAdapter`, arg parsing via `cac`, an optional project name prompt via `@inquirer/prompts`, and the `runCreate` use case.

## Build

`tsup` bundles `archkit-core` into `packages/cli/dist/index.js` via `noExternal: ['archkit-core']`. The CLI version comes from its package manifest. The npm archive ships the bundled entry point, type declarations and templates. npm installs the external CLI dependencies.

## Templates

Lives in `templates/<template-name>/`. Files with `.tmpl` suffix are rendered with `{{var}}` substitution. Files without `.tmpl` are copied as-is.

The `library-clean` template contains a TypeScript library and the `createUser` example. The source file `.gitignore.tmpl` keeps npm from dropping the ignore file during packing. Rendering removes the suffix.

## Destination handling

The planner rejects an occupied destination using a check that includes dangling symlinks. A dry run ends after planning and rendering. During execution, the first action creates any missing parents and then claims the project directory with a non-recursive mkdir. If two processes plan the same destination, only the winner continues to copy files. An interrupted write may leave a partial project. Inspect it before using a new destination.

## Testing

- Run `pnpm test` for the unit tests in `packages/*/tests/`. They include a deterministic race between planning and execution using `InMemoryFileSystemAdapter`.
- Build with `pnpm build`, then run `pnpm test:e2e`. The suite packs the CLI, installs it outside the workspace and invokes the executable with closed stdin. It verifies destination conflicts and concurrent creates, then installs, tests, type-checks, builds, lints and imports the generated library.

CI runs unit and e2e as separate parallel jobs.

## ADRs

See [`adr/`](adr/) for architectural decision records (added as decisions are made).
