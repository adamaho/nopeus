# @adamaho/nopeus-oxlint-plugin

## 0.16.0

### Minor Changes

- 6339e3c: Allow `nopeus/workspace-boundaries` to target individual workspaces and override their import lists for tests.

## 0.15.0

### Minor Changes

- ba28dcf: Reject relative imports, including same-directory paths, in `/base` and `/effect`. Use `package.json` imports such as `#src/*` and `#test/*` or public package exports.
- 5f2fc62: Add the opt-in `nopeus/workspace-boundaries` rule to restrict imports between workspace directories.

## 0.14.0

### Minor Changes

- 9113552: Restrict Effect runners and `NodeRuntime.runMain` to `*.entry.ts` files.
  Reject importing or re-exporting those files, including type-only imports.
  Remove the `runtimeEntryPoints` preset option and `allowFiles` rule option.
  Rename startup files such as `main.ts` to `server.entry.ts` and update launch scripts.
- 9113552: Restrict Node built-in imports to `*.platform.ts` files in the Effect preset,
  including type imports, tests, and application entry files. The new
  `nopeus/no-node-imports` rule replaces `nopeus/prefer-effect-platform-services`
  in the preset. The narrower rule remains available separately.

## 0.13.0

### Minor Changes

- 9496cd8: Replace `nopeus/require-public-jsdoc` (removed) with `nopeus/no-comments` in
  `/base` (inherited by `/effect`). Reject all JavaScript and TypeScript
  comments—including line, block, JSDoc, JSX, HTML-style script comments, and
  directives—while preserving hashbangs and comment-like text inside strings,
  templates, regexes, and JSX text. Note that Oxlint's engine still honors
  self-suppressing `oxlint-disable` / `oxlint-disable-line` (and `eslint-disable`
  equivalents).

  Move `nopeus/require-effect-construction-spacing` out of `/base` so it is
  enabled only in `/effect`.

- 9496cd8: Add `nopeus/no-relative-parent-import-types` to `/base` (inherited by `/effect`)
  and `nopeus/no-effect-v3-import-types` to `/effect` so TypeScript inline
  `import(...)` and `typeof import(...)` types (`TSImportType`) cannot evade
  parent-directory or Effect v3 split-package restrictions.

  Both rules inspect `TSImportType` nodes only to avoid duplicate diagnostics with
  `import/no-relative-parent-imports` and `eslint/no-restricted-imports`, and the
  Effect rule reuses the `/effect` preset's restricted v3 package definitions.
  Standalone `@adamaho/nopeus-oxlint-config` remains built-in Oxlint rules only.

### Patch Changes

- 9496cd8: Fix Effect lint rule edge cases:

  - `nopeus/no-effect-runners-in-library`: detect Effect runners passed as instance `.pipe(...)` or standalone `pipe(...)` stages, and resolve `runtimeEntryPoints` against a stable repository root so running Oxlint from a nested directory cannot exempt nested files or break configured entrypoints.
  - `nopeus/no-inline-live-layer`: detect curried live Layer constructors and layer arrays passed to `Effect.provide` and Layer combinators.
  - `nopeus/require-fetch-abort-signal`: accept `fetch` options objects and signal values wrapped in `satisfies` or parentheses (such as `{ method: "POST", signal } satisfies RequestInit`).

## 0.12.0

### Minor Changes

- c886799: Support Node.js 26.12.1 or later in the 26.x line alongside Node.js 24.22.1 or later in the 24.x line, and update the Oxlint plugin runtime dependency to 1.92.0.

## 0.11.0

### Minor Changes

- fbe273e: Require Node.js 24.22.1 or later in the 24.x line and update the Oxlint plugin runtime dependency to 1.89.0. Node.js 22 and other release lines are no longer supported.

## 0.10.1

### Patch Changes

- be48b37: Allow Oxfmt versions >=0.71.0 and <1 in the shared formatter config and update the Oxlint plugin runtime dependency to 1.88.0.

## 0.10.0

### Minor Changes

- 59b46e1: Add `nopeus/no-try-catch` to the Effect preset. Reject catch clauses in favor of
  `Result.try`, `Effect.try`, `Effect.tryPromise`, or Effect recovery combinators.
  Cleanup-only `try/finally` remains allowed, and the base preset is unchanged.

## 0.9.0

### Minor Changes

- 122c8ba: Combine Schema grouping and service method spacing into `require-effect-construction-spacing`, and add Layer construction spacing with safe autofixes. Remove the `require-schema-group-spacing` and `require-service-method-spacing` rule IDs.

## 0.8.0

### Minor Changes

- 1025da2: Require blank lines around multiline declarations in Effect service factories that return `Service.of(...)`, and separate top-level schema declarations while keeping decoder helpers with their schema.

## 0.7.1

### Patch Changes

- b3d3d4e: Document commands for checking installed Oxlint and TypeScript configs.

## 0.7.0

### Minor Changes

- a71031f: Extend `prefer-effect-platform-services` with symbol-aware diagnostics for Node APIs that have Effect v4 replacements.

## 0.6.0

### Minor Changes

- a92195d: Limit require-effect-namespace to traced functions and explicit span names, requiring @project/Domain.operation with PascalCase domain segments and a camelCase operation. Restore the separate service-key prefix rule in the Effect preset and extend it to Context.Reference with scope-aware import resolution. Stop enforcing trace prefixes on schema identifiers, data/error/request tags, and metrics so adopting the trace policy does not change serialization contracts.

## 0.5.0

### Minor Changes

- dbb0bdb: Enforce the repository namespace across Effect service/reference keys, traced functions and spans, schema class identifiers, tagged data/errors/requests, and metric names. The Effect preset replaces require-service-key-prefix with require-effect-namespace; the original service-only rule remains available for manual configurations. Existing identifiers may need renaming, including their serialized tags and matching code. Accept namespaced Effect.fn owner names and resolve imported bindings without confusing shadowed locals.

### Patch Changes

- 596c9d8: Update the Oxlint plugin runtime dependency to 1.81.0.

## 0.4.0

### Minor Changes

- 55b5db9: Enforce kebab-case source filenames and add canonical package/test boundaries.
  The base and Effect presets require named tests under each package's sibling
  test directory, prevent production imports of test code, and require public
  entrypoints for cross-package imports. TypeScript aliases and workspace symlinks
  are resolved through the new oxc-resolver dependency.

  Previously accepted filenames, test locations, and internal imports may now
  report errors. Move tests from src to test, rename spec files to test files,
  and replace cross-package filesystem imports with public package imports.

- 29cd132: Fix package ownership for public exports inside directories whose package.json
  only declares a module type. These directories no longer incorrectly create
  separate package boundaries; real nested packages remain isolated.

  Require ESM source and tests. The built-in config now rejects require calls,
  TypeScript import-equals, module.exports, and exports assignments. The plugin's
  base and Effect presets also reject TypeScript export assignments with the new
  no-export-assignment rule.

  Replace CommonJS syntax with ESM import/export syntax when upgrading both
  packages. ESM imports of dependencies implemented in CommonJS remain allowed.

## 0.3.0

### Minor Changes

- 4414544: Replace `require-service-make-layer` with `require-service-constructor-names`,
  always enabled in the canonical Effect preset. Public Layers use `layer` or
  `layerX`; public service constructors use `make` or `makeX`. Neither requires the
  other, constructors may remain private, and suffixes do not need to match.

  Allow parameterized factories, inline construction, config wrappers, and Layer
  composition. Remove the old pairing rule entirely. Consumers that explicitly
  reference its name must remove that entry when upgrading; canonical preset
  consumers receive the replacement automatically.

## 0.2.0

### Minor Changes

- 298bfdf: Add canonical rules for construction-owned mutable state and forwarding
  Effect.tryPromise cancellation to global fetch. Document their supported syntax
  and intentional exceptions with Effect v4 examples.

  The plugin retains its ordinary Oxlint installation. Official Effect type-aware
  diagnostics are enforced separately by the shared TypeScript configuration and
  patched tsc; the README links to that setup. Existing Nopeus rules remain
  enabled, and previously accepted code can now report the two additional errors.

  Expose the plugin's general custom rules through `/base`; `/effect` includes them
  and adds Effect-specific syntax checks. Move v4 import restrictions from the
  built-in base config to the Effect preset. Neither published preset requires
  Effect runtime or LSP packages. The private TypeScript configs now expose the
  Effect compiler policy as an explicit `/effect` overlay.

## 0.1.2

### Patch Changes

- 196ba7b: Publish compiled JavaScript entrypoints so Node.js can load both packages from `node_modules` while workspace consumers continue using the TypeScript source.

## 0.1.1

### Patch Changes

- 800e9be: Publish the config and plugin privately under the `@adamaho/nopeus-*` names through GitHub Packages.

## 0.1.0

### Minor Changes

- Add the initial Nopeus Oxlint plugin with a canonical `effect` profile, strict type-evidence rules, and Effect-style public API JSDoc enforcement.

- Add Effect v4 runtime-boundary, typed-error, platform-service, void, fiber, Layer
  composition, and service make/layer rules to the canonical Effect profile.
