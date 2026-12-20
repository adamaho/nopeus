---
"@adamaho/nopeus-oxlint-plugin": minor
---

Restrict Node built-in imports to `*.platform.ts` files in the Effect preset,
including type imports, tests, and application entry files. The new
`nopeus/no-node-imports` rule replaces `nopeus/prefer-effect-platform-services`
in the preset. The narrower rule remains available separately.
