import { RuleTester } from "oxlint/plugins-dev";
import { afterAll } from "vitest";

import { noEffectRunnersInLibraryRule } from "#src/effect/rules/no-effect-runners-in-library.ts";
import { testWorkspace } from "#test/helpers/workspace.ts";

const workspace = testWorkspace();
afterAll(workspace.cleanup);
workspace.write("src/main.ts", "export {};\n");
workspace.write(".git", "gitdir: /tmp/example\n");
workspace.write("packages/a/pnpm-workspace.yaml", "packages:\n  - sub/*\n");

const tester = new RuleTester({
  cwd: "/repo",
  languageOptions: { parserOptions: { lang: "ts" } },
});

const nestedCwdTester = new RuleTester({
  cwd: workspace.file("packages/a"),
  languageOptions: { parserOptions: { lang: "ts" } },
});

tester.run("nopeus/no-effect-runners-in-library", noEffectRunnersInLibraryRule, {
  valid: [
    'import { Effect } from "effect"; export const program = Effect.succeed(1);',
    {
      filename: "/repo/src/main.ts",
      code: 'import { Effect, pipe } from "effect"; Effect.runPromise(program); program.pipe(Effect.runSync); pipe(program, Effect.runFork);',
      options: [{ allowFiles: ["src/main.ts"] }],
    },
    'const Effect = { runPromise<A, E>(value: unknown) { return value; } }; Effect.runPromise(program); Effect["runPromise"](program); program.pipe(Effect.runPromise<number, never>); program.pipe(Effect["runPromise"]);',
    'import { pipe } from "effect"; import { Effect } from "other"; program.pipe(Effect.runPromise<number, never>); pipe(program, Effect.runPromise<number, never>); pipe(program, Effect["runPromise"]);',
    'import { Effect } from "effect"; const key = "runPromise"; program.pipe(Effect["asVoid"]); program.pipe(Effect[key]);',
    'import { Effect, pipe } from "effect"; pipe(Effect.runPromise, inspect);',
    'import * as E from "effect"; E.pipe(E.Effect.runPromise, inspect);',
    'import { Effect, Function } from "effect"; Function.pipe(Effect.runPromise, inspect);',
    'import { Effect } from "effect"; const pipe = (value: unknown, fn: unknown) => [value, fn]; pipe(program, Effect.runPromise);',
    'import { Effect } from "effect"; import { pipe } from "other"; pipe(program, Effect.runPromise);',
  ],
  invalid: [
    {
      filename: "/repo/src/users.ts",
      code: 'import { Effect } from "effect"; Effect.runPromise(program);',
      options: [{ allowFiles: ["src/main.ts"] }],
      errors: [{ messageId: "libraryRunner" }],
    },
    {
      filename: "/repo/packages/tool/src/main.ts",
      code: 'import { Effect } from "effect"; Effect.runPromise(program);',
      options: [{ allowFiles: ["src/main.ts"] }],
      errors: [{ messageId: "libraryRunner" }],
    },
    {
      code: 'import { runSync as run, runCallbackWith } from "effect/Effect"; run(program); runCallbackWith(context)(program);',
      options: [{ allowFiles: [] }],
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import { Effect } from "effect"; program.pipe(Effect.runPromise); program.pipe(Effect.map(f), Effect.runSync);',
      options: [{ allowFiles: [] }],
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import { Effect } from "effect"; program["pipe"](Effect.runFork); program.pipe((Effect.runPromise)); program.pipe(Effect.runPromiseWith(context));',
      options: [{ allowFiles: [] }],
      errors: [
        { messageId: "libraryRunner" },
        { messageId: "libraryRunner" },
        { messageId: "libraryRunner" },
      ],
    },
    {
      code: 'import { Effect, pipe } from "effect"; pipe(program, Effect.runPromise); pipe(program, Effect.map(f), Effect.runSync);',
      options: [{ allowFiles: [] }],
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import { pipe as p } from "effect/Function"; import { runPromise } from "effect/Effect"; p(program, runPromise); program.pipe(runPromise);',
      options: [{ allowFiles: [] }],
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import * as E from "effect"; E.pipe(program, E.Effect.runPromise); E.Function.pipe(program, E.Effect.runSync);',
      options: [{ allowFiles: [] }],
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import { Effect, Function } from "effect"; import * as Fn from "effect/Function"; Function.pipe(program, Effect.runPromise); Fn.pipe(program, Effect.runFork);',
      options: [{ allowFiles: [] }],
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import { Effect, pipe } from "effect"; program.pipe(Effect.runPromise<number, never>); pipe(program, Effect.runPromise<number, never>);',
      options: [{ allowFiles: [] }],
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import { Effect, pipe } from "effect"; program.pipe(Effect["runPromise"]); pipe(program, Effect["runPromise"]); program.pipe(Effect["runPromise"]<number, never>); Effect["runPromise"](program);',
      options: [{ allowFiles: [] }],
      errors: [
        { messageId: "libraryRunner" },
        { messageId: "libraryRunner" },
        { messageId: "libraryRunner" },
        { messageId: "libraryRunner" },
      ],
    },
    {
      code: 'import * as E from "effect"; program.pipe(E["Effect"]["runPromise"]);',
      options: [{ allowFiles: [] }],
      errors: [{ messageId: "libraryRunner" }],
    },
  ],
});

nestedCwdTester.run(
  "nopeus/no-effect-runners-in-library (nested cwd)",
  noEffectRunnersInLibraryRule,
  {
    valid: [
      {
        filename: workspace.file("src/main.ts"),
        code: 'import { Effect } from "effect"; Effect.runPromise(program);',
        options: [{ allowFiles: ["src/main.ts"] }],
      },
      {
        filename: workspace.file("packages/a/src/main.ts"),
        code: 'import { Effect } from "effect"; Effect.runPromise(program);',
        options: [{ allowFiles: ["packages/a/src/main.ts"] }],
      },
      {
        filename: workspace.file("packages/a/src/main.ts"),
        code: 'import { Effect } from "effect"; Effect.runPromise(program);',
        options: [{ allowFiles: [workspace.file("packages/a/src/main.ts")] }],
      },
    ],
    invalid: [
      {
        filename: workspace.file("packages/a/src/main.ts"),
        code: 'import { Effect } from "effect"; Effect.runPromise(program);',
        options: [{ allowFiles: ["src/main.ts"] }],
        errors: [{ messageId: "libraryRunner" }],
      },
      {
        filename: workspace.file("packages/a/src/main.ts"),
        code: 'import { Effect } from "effect"; program.pipe(Effect.runPromise);',
        options: [{ allowFiles: ["src/main.ts"] }],
        errors: [{ messageId: "libraryRunner" }],
      },
    ],
  },
);
