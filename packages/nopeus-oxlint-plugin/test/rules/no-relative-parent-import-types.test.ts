import { RuleTester } from "oxlint/plugins-dev";

import { noRelativeParentImportTypesRule } from "#src/rules/no-relative-parent-import-types.ts";

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });

tester.run("nopeus/no-relative-parent-import-types", noRelativeParentImportTypesRule, {
  valid: [
    'type Local = import("./local.ts").Local;',
    'type LocalModule = typeof import("./local.ts");',
    'type LocalValue = typeof import("./local.ts").value;',
    'type Nested = import("./nested/child.ts").Child;',
    'type NormalizedSameDir = import("./nested/../local.ts").Local;',
    'type BackslashSameDir = import(".\\\\local.ts").Local;',
    'type MixedNormalizedSameDir = import(".\\\\nested/../local.ts").Local;',
    'type LeadingDotsFilename = import("./..weird.ts").Weird;',
    'type CurrentIndex = typeof import(".");',
    'type CurrentDir = import("./").Local;',
    'type Alias = import("#src/shared.ts").Shared;',
    'type AliasModule = typeof import("#src/shared.ts");',
    'type TestHelper = typeof import("#test/helpers/users.ts");',
    'type PackageType = import("@fixture/b/session").Session;',
    'type Builtin = typeof import("node:fs");',
    'type BareLeadingDots = import("..package").Value;',
    'type QueryParam = import("./local.ts?ref=/../../other").Local;',
    'import { shared } from "../shared.ts"; export { shared };',
    'import type { Shared } from "../shared.ts"; export type { Shared };',
    'export { shared } from "../shared.ts";',
    'export * from "../shared.ts";',
    'export const loaded = import("../shared.ts");',
  ],
  invalid: [
    {
      code: 'type SharedModule = typeof import("../shared.ts");',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type SharedValue = typeof import("../shared.ts").value;',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type Shared = import("../shared.ts").Shared;',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type DeepShared = import("../../src/shared.ts").Shared;',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type ParentIndex = typeof import("..");',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type ParentDir = import("../").Shared;',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type NormalizedParent = import("./../shared.ts").Shared;',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type DeepNormalizedParent = typeof import("./sub/../../shared.ts");',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type BackslashParent = typeof import("..\\\\shared.ts");',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type BackslashParentDir = import("..\\\\").Shared;',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type MixedParent = import("./..\\\\shared.ts").Shared;',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type MixedNormalizedParent = typeof import(".\\\\sub\\\\..\\\\../shared.ts");',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type SiblingBounce = import("../nested/local.ts").Local;',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type WithAttributes = import("../shared.ts", { with: { "resolution-mode": "import" } }).Shared;',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'type QueryParent = typeof import("../shared.ts?raw");',
      errors: [{ messageId: "parentImportType" }],
    },
    {
      code: 'export type Loader = (input: import("../shared.ts").Shared) => Promise<typeof import("../../shared.ts")>;',
      errors: [{ messageId: "parentImportType" }, { messageId: "parentImportType" }],
    },
  ],
});
