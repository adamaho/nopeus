# Contributing

Nopeus houses AI-assisted development tools. Keep changes small, explicit,
and easy to review.

## Prerequisites

Install these before working in the repo:

- [Node.js](https://nodejs.org/en/download) 26.12.1 or later in the 26.x line, matching `engines.node` in `package.json`
- [pnpm](https://pnpm.io/installation) at the version pinned in `packageManager`

## Development Setup

Use the Node.js and pnpm versions declared in `package.json`. Existing tools
in a local machine or sandbox are fine when they meet those requirements.
Install pnpm directly using its [installation instructions](https://pnpm.io/installation);
use the pinned version and do not use Corepack.

Install dependencies:

```bash
pnpm install --frozen-lockfile
```

## Verification

Run the full local verification command before opening a PR or committing a
completed change:

```bash
pnpm check
```

This runs the repository format check and standalone no-comments preflight
first, then lets Turbo run package-level lint, Vitest, and TypeScript tasks in
parallel where packages define them.

Useful focused commands:

- `pnpm fmt` formats the repository
- `pnpm fmt:check` checks formatting without writing changes
- `pnpm lint:comments` runs the standalone parser-based no-comments preflight across repository JS/TS/JSX files
- `pnpm lint` runs the standalone no-comments preflight and package lint tasks through Turbo
- `pnpm turbo run test:unit` runs all package Vitest suites through Turbo
- `pnpm tsc` runs package TypeScript tasks through Turbo

## Workspace Layout

Use the existing top-level workspace directories consistently:

- `programs/*` for deployable applications, APIs, workers, and other executables
- `packages/*` for shared features, reusable libraries, and external service clients
- `tools/*` for internal tooling packages

Programs are deployable entry points and should stay thin.
Keep code used by only one deployable local to it, such as under
`programs/web/src/features/*`. Move a feature or capability into `packages/*`
when it becomes shared or needs an explicit public API and dependency boundary.

Keep package directory names concise and domain-based. Publishable packages use
the `@adamaho` scope and the `nopeus-` name prefix. For example,
`packages/nopeus-oxlint-plugin/package.json` uses the published name
`@adamaho/nopeus-oxlint-plugin`.

## Source and Test Layout

Use lowercase kebab-case for ordinary source and test filenames. Use `test/`
(singular) alongside `src/` in each package or program, and name executable
tests `*.test.ts` (or the corresponding JavaScript/TSX extension). Module tests
should mirror the source path; a test for `src/users/service.ts` belongs at
`test/users/service.test.ts`. Mirroring is guidance, not a requirement to create
a test for every source file.

| Location                                  | Purpose                                                  |
| ----------------------------------------- | -------------------------------------------------------- |
| `src/users/service.ts`                    | Feature implementation                                   |
| `test/users/service.test.ts`              | Focused feature behavior                                 |
| `test/integration/users-database.test.ts` | Behavior across real dependencies                        |
| `test/e2e/server.test.ts`                 | Requests against a running program                       |
| `test/package/installation.test.ts`       | Installation and loading of a distributable package      |
| `test/helpers/users-test-layer.ts`        | Test dependencies shared by multiple tests               |
| `test/fixtures/`                          | Static inputs and intentionally invalid fixture projects |

Create only the directories a project needs. Programs such as an Effect web
server usually use feature tests and, when needed, integration or end-to-end
tests. Package installation tests are for distributable libraries and tools.
Keep helpers local until multiple tests need them. Effect tests provide test
Layers through the same service contracts used in production.

Tests may import their own package's source, including internals when needed.
Production files under `src/` must not import tests, helpers, or fixtures.
Within a package, use Node aliases declared in its `package.json` `imports`
field, such as `#src/users/service.ts`, instead of parent-directory (`../`)
imports. Same-directory `./` imports remain allowed.
Across packages, use the package name and its public exports, including public
subpath exports, instead of relative paths into another package. TypeScript
aliases must not bypass that boundary.

Lint both `src/` and `test/`, and typecheck test helpers as well as test files.
Keep production build entrypoints scoped to `src/`. Deliberately invalid fixture
files need an explicit, narrow lint/typecheck exclusion; ordinary tests retain
the project's lint policy. Do not exclude the entire `test/` directory.

All Vitest suites use the package's `test:unit` script, including module tests,
CLI integration tests, and isolated package installation tests. Run them across
packages with `pnpm turbo run test:unit`. CI runs this command in the dedicated
test job; the build job only runs builds. Fixture/helper files are not test suites.

## Dependency Management

Prefer centralizing shared dependency versions in `pnpm-workspace.yaml` using
the catalog. This keeps package manifests small and makes upgrades easier to
review.

## Changesets

Add a changeset when a pull request changes the public behavior of a publishable
package:

```bash
pnpm changeset
```

Select every affected package, choose the appropriate semantic version bump,
and commit the generated `.changeset/*.md` file with the change.

A changeset is not required for documentation, infrastructure,
application-only, or private-package changes. Run `pnpm changeset:status` to
inspect pending releases.

## Source Comments

Do not write comments in JavaScript or TypeScript source, test, or config
files. The shared `@adamaho/nopeus-oxlint-plugin` policy enforces
`nopeus/no-comments`, rejecting line comments, block comments, JSDoc, JSX
comments, and inline directives while preserving hashbangs (`#!`) and
comment-like text inside strings, templates, regexes, and JSX text.

Express intent through clear names, explicit types, structured modules, tests,
and package READMEs instead of inline comments. Do not use self-suppressing
`oxlint-disable` or `eslint-disable` comments to bypass the rule.

Because Oxlint 1.92 has no native switch to ignore `oxlint-disable*` directives,
root `pnpm lint`, `pnpm check`, and CI lint also run `pnpm lint:comments`
(`scripts/check-no-comments.mjs`), a standalone `oxc-parser` preflight across
tracked and non-ignored JS/TS/JSX files. It rejects all comments—including
blanket, named, line, and next-line `oxlint-disable` and `eslint-disable`
directives—independent of Oxlint suppression, while keeping hashbangs and
preserving comment-like text in strings, regexes, and JSX text.

## Commit Messages

Prefer using the configured coding agent commit workflow when creating commits.
The agent formats the repo, stages the intended changes, writes a compliant
commit message, and pushes to the current branch.

Commit subjects must use scoped Conventional Commit format:

```text
<type>(<scope>): <description>
```

Allowed types:

- `feat`
- `fix`
- `docs`
- `chore`
- `refactor`
- `test`

Use the affected workspace directory name as the commit scope. For root-only
changes, use `nopeus`.

Examples:

```text
chore(nopeus): add contributor documentation
feat(nopeus-oxlint-plugin): add strict Effect rule
fix(nopeus-oxlint-plugin): recognize aliased imports
```

## Coding Agents

Start coding agents from the repository root with Node.js and pnpm on `PATH`.
Use the same setup and verification commands as local development:

```bash
pnpm check
```
