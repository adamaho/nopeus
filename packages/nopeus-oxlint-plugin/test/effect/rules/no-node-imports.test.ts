import { RuleTester } from "oxlint/plugins-dev";

import { noNodeImportsRule } from "#src/effect/rules/no-node-imports.ts";

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });
const server = 'import { createServer } from "node:http";';

tester.run("nopeus/no-node-imports", noNodeImportsRule, {
  valid: [
    { filename: "src/server.platform.ts", code: server },
    { filename: "src/storage.node.platform.ts", code: 'import { readFile } from "fs/promises";' },
    'import { NodeHttpServer } from "@effect/platform-node"; export const live = NodeHttpServer.layerTest;',
    'import "http-errors"; import "node-fetch"; import "./path.ts";',
    'function load(require: (id: string) => unknown) { return require("node:fs"); }',
  ],
  invalid: [
    ...[
      "server.entry.ts",
      "server.platform.test.ts",
      "platform.ts",
      "src.platform.ts/server.ts",
    ].map((filename) => ({ filename, code: server, errors: [{ messageId: "nodeImport" }] })),
    ...[
      'import { Worker } from "worker_threads";',
      'import "node:test";',
      'import type { IncomingMessage } from "http";',
      'export type { Stats } from "node:fs";',
      'export * from "fs/promises";',
      'type Stream = import("node:stream").Readable;',
      'import fs = require("node:fs");',
      'require("crypto");',
      'void import("node:timers/promises");',
      "void import(`node:path`);",
    ].map((code) => ({ code, errors: [{ messageId: "nodeImport" }] })),
  ],
});
