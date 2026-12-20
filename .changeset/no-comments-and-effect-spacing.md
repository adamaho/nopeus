---
"@adamaho/nopeus-oxlint-plugin": minor
---

Replace `nopeus/require-public-jsdoc` (removed) with `nopeus/no-comments` in
`/base` (inherited by `/effect`). Reject all JavaScript and TypeScript
comments—including line, block, JSDoc, JSX, HTML-style script comments, and
directives—while preserving hashbangs and comment-like text inside strings,
templates, regexes, and JSX text. Note that Oxlint's engine still honors
self-suppressing `oxlint-disable` / `oxlint-disable-line` (and `eslint-disable`
equivalents).

Move `nopeus/require-effect-construction-spacing` out of `/base` so it is
enabled only in `/effect`.
