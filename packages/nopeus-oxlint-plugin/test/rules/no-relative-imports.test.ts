import { RuleTester } from "oxlint/plugins-dev";

import { noRelativeImportsRule } from "#src/rules/no-relative-imports.ts";

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });

tester.run("nopeus/no-relative-imports", noRelativeImportsRule, {
  valid: [
    'import "#src/local.ts";',
    'type Fixture = import("#test/helpers.ts").Fixture;',
    'export * from "@fixture/api/users";',
    'import "node:fs";',
    'function load(require) { require("./local"); }',
    "import(`#src/${name}`);",
    "import(path);",
  ],
  invalid: [
    'import "./local.ts";',
    'import type { User } from "../users.ts";',
    'export * from "./nested/child.ts";',
    'export { user } from "../users.ts";',
    'type User = import("./users.ts").User;',
    'type Module = typeof import("..");',
    'import(".");',
    'import(".\\\\local.ts");',
    "import(`./local.ts`);",
    "import(`../${name}.ts`);",
    'require("./local");',
    'import local = require("../local");',
  ].map((code) => ({ code, errors: [{ messageId: "relative" }] })),
});
