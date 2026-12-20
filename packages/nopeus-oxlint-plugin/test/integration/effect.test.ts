import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { expect, test } from "vitest";

import { testWorkspace } from "#test/helpers/workspace.ts";

const packageRoot = fileURLToPath(new URL("../../", import.meta.url));
const oxlint = join(
  dirname(fileURLToPath(import.meta.resolve("oxlint/package.json"))),
  "bin/oxlint",
);

const valid = `
import { Context, Effect, Layer, Schema } from "effect";
import { it } from "@effect/vitest";
import { expect } from "vitest";

const load = Effect.fn("@fixture/Users.load")(() => Effect.void);

const Outcome = Schema.TaggedStruct("Processed", {});

const User = Schema.Struct({ id: Schema.String });
type User = typeof User.Type;
class ReadFailed extends Schema.TaggedError<ReadFailed>()("ReadFailed", { cause: Schema.Unknown }) {}
interface UsersApi { readonly load: (id: string) => Effect.Effect<User, ReadFailed> }
class Database extends Context.Service<Database, UsersApi>()("@fixture/Database") {}

export class Users extends Context.Service<Users, UsersApi>()("@fixture/Users") {}

export const make = Effect.gen(function* () {
  const database = yield* Database;
  const cache = new Map<string, User>();
  return Users.of({ load: id => database.load(id).pipe(Effect.tap(user => Effect.sync(() => { cache.set(id, user); }))) });
});

export const layer = Layer.effect(Users, make);
export const request = (url: string) => Effect.tryPromise({
  try: signal => fetch(url, { signal }),
  catch: cause => new ReadFailed({ cause }),
});
export const codes: ReadonlyMap<string, number> = new Map([["ok", 200]]);
const parsed = Effect.try({ try: () => JSON.parse("{}"), catch: cause => new ReadFailed({ cause }) });
try { JSON.stringify(codes); } finally { JSON.stringify(codes); }
export type HttpModule = typeof import("effect/http");
export type NodePlatformModule = typeof import("@effect/platform-node");
export type LocalModule = typeof import("./valid.test.ts");
it.effect("decodes a user", () => Effect.gen(function* () {
  const user = yield* Schema.decodeUnknownEffect(User)({ id: "1" });
  expect(user.id).toBe("1");
}));
`;

const invalid = [
  ["no-comments", "/** Public doc */\nexport const value = 1;"],
  [
    "no-try-catch",
    'import { Result } from "effect"; function parseRecords(text: string) { try { return Result.succeed(JSON.parse(text)); } catch (error) { return Result.fail(error); } }',
  ],
  [
    "require-effect-namespace",
    'import { Effect } from "effect"; const load = Effect.fn("load")(() => Effect.void);',
  ],
  [
    "require-effect-namespace",
    'import { Effect } from "effect"; Effect.makeSpan("@fixture/Users");',
  ],
  [
    "require-service-key-prefix",
    'import { Context } from "effect"; const Ref = Context.Reference("Ref", { defaultValue: () => 0 });',
  ],

  ["no-module-level-mutable-state", "export const cache = new Map<string, string>();"],
  [
    "require-fetch-abort-signal",
    'import { Effect } from "effect"; export const run = Effect.tryPromise({ try: () => fetch("https://example.com"), catch: cause => cause });',
  ],
  ["no-relative-parent-import-types", 'export type Shared = typeof import("../shared.ts");'],
  ["no-effect-v3-import-types", 'export type Platform = typeof import("@effect/platform");'],
  [
    "no-effect-v3-import-types",
    'export type SqlClient = import("@effect/sql/SqlClient").SqlClient;',
  ],
] as const;

test("the syntax policy accepts v4 code and rejects policy violations", () => {
  const directory = mkdtempSync(join(packageRoot, ".effect-v4-"));
  try {
    mkdirSync(join(directory, "test"));
    writeFileSync(
      join(directory, "package.json"),
      JSON.stringify({ name: "fixture", type: "module" }),
    );
    writeFileSync(
      join(directory, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: {
          target: "ES2022",
          module: "NodeNext",
          moduleResolution: "NodeNext",
          strict: true,
          noEmit: true,
          skipLibCheck: true,
        },
        include: ["test/*.ts"],
      }),
    );
    writeFileSync(
      join(directory, "oxlint.config.ts"),
      `
      import effect from "../src/effect.ts";
      const policy = effect({ packageName: "fixture" });
      export default {
        ...policy,
        jsPlugins: [{ name: "nopeus", specifier: "../src/index.ts" }],
      };
    `,
    );
    writeFileSync(join(directory, "test/valid.test.ts"), valid);
    const run = (files: readonly string[]) =>
      spawnSync(
        process.execPath,
        [oxlint, "--config", join(directory, "oxlint.config.ts"), "--format", "json", ...files],
        { cwd: directory, encoding: "utf8", timeout: 60_000 },
      );

    const accepted = run(["test/valid.test.ts"]);
    expect(accepted.error).toBeUndefined();
    expect(accepted.status, accepted.stdout + accepted.stderr).toBe(0);

    for (const [rule, code] of invalid) {
      const filename = "test/" + rule + ".test.ts";
      writeFileSync(join(directory, filename), code);
      const rejected = run([filename]);
      expect(rejected.error).toBeUndefined();
      expect(rejected.status, rejected.stdout + rejected.stderr).toBe(1);
      const output = JSON.parse(rejected.stdout);
      expect.soft(output.diagnostics, rule).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            code: expect.stringContaining(rule),
            filename: expect.stringContaining(rule + ".test.ts"),
          }),
        ]),
      );
    }

    writeFileSync(join(directory, "test/static-v3.test.ts"), 'import "@effect/platform";\n');
    const staticV3 = run(["test/static-v3.test.ts"]);
    expect(staticV3.error).toBeUndefined();
    expect(staticV3.status, staticV3.stdout + staticV3.stderr).toBe(1);
    const staticV3Codes = JSON.parse(staticV3.stdout).diagnostics.map(
      (diagnostic: { code: string }) => diagnostic.code,
    );
    expect(staticV3Codes).toEqual(["eslint(no-restricted-imports)"]);

    writeFileSync(
      join(directory, "test/inline-v3.test.ts"),
      'export type Platform = typeof import("@effect/platform");\n',
    );
    const inlineV3 = run(["test/inline-v3.test.ts"]);
    expect(inlineV3.error).toBeUndefined();
    expect(inlineV3.status, inlineV3.stdout + inlineV3.stderr).toBe(1);
    const inlineV3Codes = JSON.parse(inlineV3.stdout).diagnostics.map(
      (diagnostic: { code: string }) => diagnostic.code,
    );
    expect(inlineV3Codes).toEqual(["nopeus(no-effect-v3-import-types)"]);

    writeFileSync(
      join(directory, "test/pipe-runners.test.ts"),
      [
        'import { Effect, pipe } from "effect";',
        "const program = Effect.succeed(1);",
        "void program.pipe(Effect.runPromise<number, never>);",
        "void pipe(program, Effect.runPromise<number, never>);",
        'void program.pipe(Effect["runPromise"]);',
        "",
      ].join("\n"),
    );
    const pipeRunners = run(["test/pipe-runners.test.ts"]);
    expect(pipeRunners.error).toBeUndefined();
    expect(pipeRunners.status, pipeRunners.stdout + pipeRunners.stderr).toBe(1);
    const pipeRunnerCodes = JSON.parse(pipeRunners.stdout).diagnostics.map(
      (diagnostic: { code: string }) => diagnostic.code,
    );
    expect(pipeRunnerCodes).toEqual([
      "nopeus(no-effect-runners-in-library)",
      "nopeus(no-effect-runners-in-library)",
      "nopeus(no-effect-runners-in-library)",
    ]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}, 120_000);

test("constructor naming checks stay independent across files", () => {
  const directory = mkdtempSync(join(packageRoot, ".constructor-names-"));
  try {
    writeFileSync(
      join(directory, "oxlint.json"),
      JSON.stringify({
        jsPlugins: [{ name: "nopeus", specifier: join(packageRoot, "src/index.ts") }],
        rules: { "nopeus/require-service-constructor-names": "error" },
      }),
    );
    for (const name of ["InvalidA", "InvalidB"]) {
      writeFileSync(
        join(directory, name + ".ts"),
        `import { Context, Layer } from "effect";
         export class Service extends Context.Service<Service, {}>()("@fixture/${name}") {}
         export const authLayer = () => Layer.succeed(Service, {});`,
      );
    }
    writeFileSync(
      join(directory, "factory.ts"),
      `import { Context, Layer } from "effect";
       export class Service extends Context.Service<Service, {}>()("@fixture/Auth") {}
       export function layer(options: Options) { return Layer.succeed(Service, options); }`,
    );
    const result = spawnSync(
      process.execPath,
      [
        oxlint,
        "--config",
        "oxlint.json",
        "--no-ignore",
        "--threads",
        "1",
        "--format",
        "json",
        "InvalidA.ts",
        "factory.ts",
        "InvalidB.ts",
      ],
      { cwd: directory, encoding: "utf8", timeout: 60_000 },
    );
    expect(result.error).toBeUndefined();
    expect(result.status, result.stdout + result.stderr).toBe(1);
    const { diagnostics } = JSON.parse(result.stdout);
    expect(diagnostics, result.stdout).toHaveLength(2);
    for (const name of ["InvalidA", "InvalidB"]) {
      expect(diagnostics).toContainEqual(
        expect.objectContaining({
          filename: expect.stringContaining(name + ".ts"),
          code: expect.stringContaining("require-service-constructor-names"),
          message: expect.stringContaining("Name this exported Layer"),
        }),
      );
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}, 60_000);

test("effect CLI checks pipe runners, nested cwd entrypoints, curried/array layers, and satisfies fetch options", () => {
  const workspace = testWorkspace();
  try {
    workspace.write(
      "package.json",
      JSON.stringify({ name: "workspace", private: true, type: "module" }),
    );
    workspace.write(".git", "gitdir: /tmp/example\n");
    const effectModule = pathToFileURL(join(packageRoot, "src/effect.ts")).href;
    const pluginModule = join(packageRoot, "src/index.ts");
    const configPath = workspace.write(
      "oxlint.config.ts",
      `
      import effect from ${JSON.stringify(effectModule)};
      const policy = effect({
        packageName: "fixture",
        runtimeEntryPoints: ["src/main.ts", "packages/b/src/main.ts"],
      });
      export default {
        ...policy,
        jsPlugins: [{ name: "nopeus", specifier: ${JSON.stringify(pluginModule)} }],
      };
    `,
    );

    const rootEntry = workspace.write(
      "src/main.ts",
      `import { Effect, pipe } from "effect";
      const program = Effect.succeed(1);
      void program.pipe(Effect.runPromise);
      void pipe(program, Effect.runSync);
      const request = (url: string) =>
        Effect.tryPromise({
          try: (signal) => fetch(url, { method: "POST", signal } satisfies RequestInit),
          catch: (cause) => cause,
        });
      void request;
      `,
    );

    const allowedPackageEntry = workspace.write(
      "packages/b/src/main.ts",
      `import { Effect } from "effect";
      void Effect.succeed(1).pipe(Effect.runPromise);
      `,
    );

    const disallowedPackageMain = workspace.write(
      "packages/a/src/main.ts",
      `import { Context, Effect, Layer, pipe } from "effect";
      class Users extends Context.Service<Users, { readonly id: string }>()("@fixture/Users") {}
      const program = Effect.succeed(1);
      void Effect.runPromise(program);
      void program.pipe(Effect.runSync);
      void pipe(program, Effect.runFork);
      void program.pipe(Effect.provide(Layer.effect(Users)(Effect.succeed({ id: "1" }))));
      void program.pipe(Effect.provide([Layer.sync(Users)(() => ({ id: "1" }))]));
      `,
    );

    for (const cwd of [
      workspace.root,
      workspace.file("packages/a"),
      workspace.file("packages/b"),
      workspace.file("packages/b/src"),
    ]) {
      const accepted = spawnSync(
        process.execPath,
        [
          oxlint,
          "--config",
          configPath,
          "--no-ignore",
          "--threads",
          "1",
          "--format",
          "json",
          rootEntry,
          allowedPackageEntry,
        ],
        { cwd, encoding: "utf8", timeout: 60_000 },
      );
      expect(accepted.error).toBeUndefined();
      expect(accepted.status, accepted.stdout + accepted.stderr).toBe(0);

      const rejected = spawnSync(
        process.execPath,
        [
          oxlint,
          "--config",
          configPath,
          "--no-ignore",
          "--threads",
          "1",
          "--format",
          "json",
          disallowedPackageMain,
        ],
        { cwd, encoding: "utf8", timeout: 60_000 },
      );
      expect(rejected.error).toBeUndefined();
      expect(rejected.status, rejected.stdout + rejected.stderr).toBe(1);
      const codes = JSON.parse(rejected.stdout).diagnostics.map(
        (diagnostic: { code: string }) => diagnostic.code,
      );
      expect(codes).toEqual([
        "nopeus(no-effect-runners-in-library)",
        "nopeus(no-effect-runners-in-library)",
        "nopeus(no-effect-runners-in-library)",
        "nopeus(no-inline-live-layer)",
        "nopeus(no-inline-live-layer)",
      ]);
    }

    const relativeDisallowed = spawnSync(
      process.execPath,
      [
        oxlint,
        "--config",
        configPath,
        "--no-ignore",
        "--threads",
        "1",
        "--format",
        "json",
        "src/main.ts",
      ],
      { cwd: workspace.file("packages/a"), encoding: "utf8", timeout: 60_000 },
    );
    expect(relativeDisallowed.error).toBeUndefined();
    expect(relativeDisallowed.status, relativeDisallowed.stdout + relativeDisallowed.stderr).toBe(
      1,
    );
    expect(
      JSON.parse(relativeDisallowed.stdout).diagnostics.filter((diagnostic: { code: string }) =>
        diagnostic.code.includes("no-effect-runners-in-library"),
      ),
    ).toHaveLength(3);

    const relativeAllowed = spawnSync(
      process.execPath,
      [
        oxlint,
        "--config",
        configPath,
        "--no-ignore",
        "--threads",
        "1",
        "--format",
        "json",
        "src/main.ts",
      ],
      { cwd: workspace.file("packages/b"), encoding: "utf8", timeout: 60_000 },
    );
    expect(relativeAllowed.error).toBeUndefined();
    expect(relativeAllowed.status, relativeAllowed.stdout + relativeAllowed.stderr).toBe(0);
  } finally {
    workspace.cleanup();
  }
}, 120_000);
