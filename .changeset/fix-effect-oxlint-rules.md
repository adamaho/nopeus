---
"@adamaho/nopeus-oxlint-plugin": patch
---

Fix Effect lint rule edge cases:

- `nopeus/no-effect-runners-in-library`: detect Effect runners passed as instance `.pipe(...)` or standalone `pipe(...)` stages, and resolve `runtimeEntryPoints` against a stable repository root so running Oxlint from a nested directory cannot exempt nested files or break configured entrypoints.
- `nopeus/no-inline-live-layer`: detect curried live Layer constructors and layer arrays passed to `Effect.provide` and Layer combinators.
- `nopeus/require-fetch-abort-signal`: accept `fetch` options objects and signal values wrapped in `satisfies` or parentheses (such as `{ method: "POST", signal } satisfies RequestInit`).
