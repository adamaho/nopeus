import { RuleTester } from "oxlint/plugins-dev";
import { afterAll } from "vitest";

import { noEntryImportsRule } from "#src/effect/rules/no-entry-imports.ts";
import { testWorkspace } from "#test/helpers/workspace.ts";

const workspace = testWorkspace();
afterAll(workspace.cleanup);
const filename = workspace.file("packages/a/src/main.ts");
workspace.write("packages/a/src/server.entry.ts", "export {};");
workspace.write(
  "packages/a/package.json",
  JSON.stringify({
    name: "@fixture/a",
    type: "module",
    imports: {
      "#start": "./src/server.entry.ts",
      "#conditional": { import: "./src/local.ts", require: "./src/server.entry.ts" },
      "#typed": { types: "./src/server.entry.ts", import: "./src/local.ts" },
      "#typed-require": { require: { types: "./src/server.entry.ts", default: "./src/local.ts" } },
    },
  }),
);
workspace.write("packages/b/src/worker.entry.ts", "export {};");
workspace.write(
  "packages/b/package.json",
  JSON.stringify({
    name: "@fixture/b",
    exports: { ".": { types: "./src/index.ts", import: "./src/worker.entry.ts" } },
  }),
);

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });
tester.run("nopeus/no-entry-imports", noEntryImportsRule, {
  valid: [
    { filename, code: 'import "#conditional";' },
    { filename, code: 'import local = require("#typed-require");' },
    { filename, code: 'import "#typed"; import type { Config } from "@fixture/b";' },
    { filename, code: 'import "./local.ts"; export * from "./server.entry.test.ts";' },
    { filename, code: 'new URL("./server.entry.ts", import.meta.url);' },
    {
      filename,
      code: 'function load(require: (id: string) => unknown) { return require("./server.entry.ts"); }',
    },
  ],
  invalid: [
    ...[
      'import "./server.entry.ts";',
      'export { start } from "./server.entry.js";',
      'export * from "#start";',
      'import "@fixture/b";',
      'import type { Config } from "#typed";',
      'import { value, type Config } from "#typed";',
      'export type * from "#typed";',
      'export { type Config } from "#typed";',
      'type Config = import("#typed").Config;',
      'import type { Config } from "@local/server.entry";',
      'type Config = import("./server.entry.ts").Config;',
      "void import(`./server.entry.ts`);",
      'void import("./server.entry.ts?reload");',
      'require("./server.entry.ts");',
      'require("#conditional");',
      'import type Config = require("#typed-require");',
      'import service = require("./server.entry.ts");',
    ].map((code) => ({ filename, code, errors: [{ messageId: "entryImport" }] })),
    {
      filename: workspace.file("packages/a/src/server.entry.ts"),
      code: 'import "./other.entry.ts";',
      errors: [{ messageId: "entryImport" }],
    },
  ],
});
