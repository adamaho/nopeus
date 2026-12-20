import { symlinkSync } from "node:fs";

import { RuleTester } from "oxlint/plugins-dev";
import { afterAll } from "vitest";

import { workspaceBoundariesRule } from "#src/rules/workspace-boundaries.ts";
import { testWorkspace } from "#test/helpers/workspace.ts";

const workspace = testWorkspace();
afterAll(workspace.cleanup);
const options = [
  {
    packages: ["packages"],
    clients: ["packages", "clients"],
    programs: ["packages", "clients"],
    tools: ["packages", "tools"],
  },
];
const library = workspace.file("packages/a/src/main.ts");
const tests = workspace.file("packages/a/test/main.test.ts");
const server = workspace.write("programs/http/src/index.ts", "export const serve = 1;");
workspace.write(
  "programs/http/package.json",
  JSON.stringify({
    name: "@fixture/server",
    exports: { ".": "./src/index.ts", "./public": "./src/index.ts" },
  }),
);
symlinkSync(
  workspace.file("programs/http"),
  workspace.file("packages/a/node_modules/@fixture/server"),
  "junction",
);
workspace.write("programs/background/package.json", '{"name":"worker"}');
workspace.write("clients/sdk/package.json", '{"name":"@fixture/client"}');
workspace.write("tools/cli/package.json", '{"name":"cli"}');
const client = workspace.write("clients/sdk/src/main.ts", "export {};");
const tool = workspace.write("tools/cli/src/main.ts", "export {};");
workspace.write(
  "packages/a/tsconfig.json",
  JSON.stringify({
    compilerOptions: { paths: { "@alias": ["../../programs/http/src/index.ts"] } },
  }),
);

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });
tester.run("nopeus/workspace-boundaries", workspaceBoundariesRule, {
  valid: [
    { filename: library, code: 'import "@fixture/b/session";' },
    { filename: library, code: 'import "node:fs"; import "external";' },
    {
      filename: server,
      code: 'import "./index.ts"; import "@fixture/client"; import "@fixture/a";',
    },
    { filename: tool, code: 'import "@fixture/b";' },
    { filename: client, code: 'import "@fixture/b";' },
    { filename: library, code: 'function f(require) { require("worker"); }' },
  ].map((entry) => ({ ...entry, options })),
  invalid: [
    { filename: library, code: 'import "@fixture/server";' },
    { filename: library, code: 'export * from "@fixture/server/public";' },
    { filename: library, code: 'import "@alias";' },
    { filename: library, code: 'import "../../../programs/http/src/index.ts";' },
    { filename: library, code: 'import type { Api } from "@fixture/client";' },
    { filename: tests, code: 'type Api = typeof import("@fixture/server");' },
    { filename: client, code: "import(`@fixture/server/public`);" },
    { filename: server, code: 'require("worker");' },
    { filename: tool, code: 'import "@fixture/client";' },
  ].map((entry) => ({ ...entry, options, errors: [{ messageId: "boundary" }] })),
});
