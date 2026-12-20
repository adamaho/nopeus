---
"@adamaho/nopeus-oxlint-plugin": minor
---

Restrict Effect runners and `NodeRuntime.runMain` to `*.entry.ts` files.
Reject importing or re-exporting those files, including type-only imports.
Remove the `runtimeEntryPoints` preset option and `allowFiles` rule option.
Rename startup files such as `main.ts` to `server.entry.ts` and update launch scripts.
