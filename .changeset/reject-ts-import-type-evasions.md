---
"@adamaho/nopeus-oxlint-plugin": minor
---

Add `nopeus/no-relative-parent-import-types` to `/base` (inherited by `/effect`)
and `nopeus/no-effect-v3-import-types` to `/effect` so TypeScript inline
`import(...)` and `typeof import(...)` types (`TSImportType`) cannot evade
parent-directory or Effect v3 split-package restrictions.

Both rules inspect `TSImportType` nodes only to avoid duplicate diagnostics with
`import/no-relative-parent-imports` and `eslint/no-restricted-imports`, and the
Effect rule reuses the `/effect` preset's restricted v3 package definitions.
Standalone `@adamaho/nopeus-oxlint-config` remains built-in Oxlint rules only.
