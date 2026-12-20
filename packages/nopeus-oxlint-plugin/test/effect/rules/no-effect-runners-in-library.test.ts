import { RuleTester } from "oxlint/plugins-dev";

import { noEffectRunnersInLibraryRule } from "#src/effect/rules/no-effect-runners-in-library.ts";

const tester = new RuleTester({
  cwd: "/repo",
  languageOptions: { parserOptions: { lang: "ts" } },
});

tester.run("nopeus/no-effect-runners-in-library", noEffectRunnersInLibraryRule, {
  valid: [
    'import { Effect } from "effect"; export const program = Effect.succeed(1);',
    {
      filename: "/repo/src/server.entry.ts",
      code: 'import { Effect, pipe } from "effect"; Effect.runPromise(program); program.pipe(Effect.runSync); pipe(program, Effect.runFork);',
    },
    {
      filename: "/repo/src/broker.worker.entry.ts",
      code: 'import { NodeRuntime } from "@effect/platform-node"; program.pipe(NodeRuntime.runMain);',
    },
    'import { NodeRuntime } from "other"; NodeRuntime.runMain(program);',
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
    ...["users.ts", "main.ts", "entry.ts", "server.entry.test.ts", "server.entry.ts/index.ts"].map(
      (filename) => ({
        filename: `/repo/src/${filename}`,
        code: 'import { Effect } from "effect"; Effect.runPromise(program);',
        errors: [{ messageId: "libraryRunner" }],
      }),
    ),
    {
      code: 'import { runMain as run } from "@effect/platform-node/NodeRuntime"; run(program);',
      errors: [{ messageId: "libraryRunner" }],
    },
    {
      code: 'import { runSync as run, runCallbackWith } from "effect/Effect"; run(program); runCallbackWith(context)(program);',
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import { Effect } from "effect"; program.pipe(Effect.runPromise); program.pipe(Effect.map(f), Effect.runSync);',
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import { Effect } from "effect"; program["pipe"](Effect.runFork); program.pipe((Effect.runPromise)); program.pipe(Effect.runPromiseWith(context));',
      errors: [
        { messageId: "libraryRunner" },
        { messageId: "libraryRunner" },
        { messageId: "libraryRunner" },
      ],
    },
    {
      code: 'import { Effect, pipe } from "effect"; pipe(program, Effect.runPromise); pipe(program, Effect.map(f), Effect.runSync);',
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import { pipe as p } from "effect/Function"; import { runPromise } from "effect/Effect"; p(program, runPromise); program.pipe(runPromise);',
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import * as E from "effect"; E.pipe(program, E.Effect.runPromise); E.Function.pipe(program, E.Effect.runSync);',
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import { Effect, Function } from "effect"; import * as Fn from "effect/Function"; Function.pipe(program, Effect.runPromise); Fn.pipe(program, Effect.runFork);',
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import { Effect, pipe } from "effect"; program.pipe(Effect.runPromise<number, never>); pipe(program, Effect.runPromise<number, never>);',
      errors: [{ messageId: "libraryRunner" }, { messageId: "libraryRunner" }],
    },
    {
      code: 'import { Effect, pipe } from "effect"; program.pipe(Effect["runPromise"]); pipe(program, Effect["runPromise"]); program.pipe(Effect["runPromise"]<number, never>); Effect["runPromise"](program);',
      errors: [
        { messageId: "libraryRunner" },
        { messageId: "libraryRunner" },
        { messageId: "libraryRunner" },
        { messageId: "libraryRunner" },
      ],
    },
    {
      code: 'import * as E from "effect"; program.pipe(E["Effect"]["runPromise"]);',
      errors: [{ messageId: "libraryRunner" }],
    },
  ],
});
