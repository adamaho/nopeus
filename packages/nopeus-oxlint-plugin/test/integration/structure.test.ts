import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

import { testWorkspace } from "#test/helpers/workspace.ts";

const packageRoot = fileURLToPath(new URL("../../", import.meta.url));
const oxlint = join(
  dirname(fileURLToPath(import.meta.resolve("oxlint/package.json"))),
  "bin/oxlint",
);

test("the shared default policy rejects parent imports and accepts package-local Node aliases", () => {
  const workspace = testWorkspace();
  try {
    const config = fileURLToPath(import.meta.resolve("@adamaho/nopeus-oxlint-config"));
    workspace.write(
      "packages/policy/package.json",
      JSON.stringify({
        name: "@fixture/policy",
        type: "module",
        imports: { "#src/*": "./src/*", "#test/*": "./test/*" },
      }),
    );
    workspace.write("packages/policy/src/local.ts", "export const value = 1;");
    workspace.write("packages/policy/test/helpers/local.ts", "export const value = 1;");
    for (const cwd of [workspace.root, workspace.file("packages/policy")]) {
      for (const path of ["src/nested/policy.ts", "test/nested/policy.test.ts"]) {
        for (const [code, rejected] of [
          ['import "../local.ts";', true],
          ['import { value } from "../../src/local.ts";\n\nexport { value };', true],
          ['import type { Value } from "../../src/local.ts";\n\nexport type { Value };', true],
          ['export { value } from "../../src/local.ts";', true],
          ['export * from "../../src/local.ts";', true],
          ['void import("../../src/local.ts");', true],
          ['import "#src/local.ts"; import "#test/helpers/local.ts";', false],
          ['export { value } from "#src/local.ts";', false],
          ['void import("#src/local.ts");', false],
          ['import "./local.ts";', false],
          ['import "node:fs"; import "@fixture/b/session";', false],
        ] as const) {
          const filename = workspace.write("packages/policy/" + path, code);
          const result = spawnSync(
            process.execPath,
            [oxlint, "--config", config, "--format", "json", "--threads", "1", filename],
            { cwd, encoding: "utf8", timeout: 60_000 },
          );
          expect(result.error).toBeUndefined();
          expect(result.status, code + "\n" + result.stdout + result.stderr).toBe(rejected ? 1 : 0);
          expect(JSON.parse(result.stdout).diagnostics).toEqual(
            rejected
              ? [
                  expect.objectContaining({
                    code: "import(no-relative-parent-imports)",
                    severity: "error",
                  }),
                ]
              : [],
          );
        }
      }
    }
  } finally {
    workspace.cleanup();
  }
}, 120_000);

test("structure checks use package ownership from both repository and package cwd", () => {
  const workspace = testWorkspace();
  try {
    workspace.write(
      "oxlint.json",
      JSON.stringify({
        plugins: ["unicorn"],
        jsPlugins: [{ name: "nopeus", specifier: join(packageRoot, "src/index.ts") }],
        rules: {
          "unicorn/filename-case": ["error", { case: "kebabCase" }],
          "nopeus/no-cross-package-internals": "error",
          "nopeus/no-test-imports": "error",
          "nopeus/require-test-location": "error",
        },
      }),
    );
    const valid = workspace.write(
      "packages/a/test/users.test.ts",
      'import "../src/local.ts"; import "@fixture/b/session";',
    );
    const invalid = workspace.write(
      "packages/a/src/invalid.ts",
      'import "@private/internal"; import "@tests/helpers/users";',
    );
    const misplaced = workspace.write("packages/a/src/misplaced.test.ts", "export {};");
    const casing = workspace.write("packages/a/src/BadName.ts", "export {};");
    for (const cwd of [workspace.root, workspace.file("packages/a")]) {
      const run = (files: string[]) =>
        spawnSync(
          process.execPath,
          [
            oxlint,
            "--config",
            workspace.file("oxlint.json"),
            "--format",
            "json",
            "--threads",
            "1",
            ...files,
          ],
          { cwd, encoding: "utf8", timeout: 60_000 },
        );
      const accepted = run([valid]);
      expect(accepted.error).toBeUndefined();
      expect(accepted.status, accepted.stdout + accepted.stderr).toBe(0);
      const rejected = run([invalid, valid, misplaced, casing]);
      expect(rejected.error).toBeUndefined();
      expect(rejected.status, rejected.stdout + rejected.stderr).toBe(1);
      const { diagnostics } = JSON.parse(rejected.stdout);
      for (const rule of [
        "no-cross-package-internals",
        "no-test-imports",
        "require-test-location",
        "filename-case",
      ]) {
        expect(diagnostics).toContainEqual(
          expect.objectContaining({ code: expect.stringContaining(rule) }),
        );
      }
      expect(diagnostics).toHaveLength(4);
    }
  } finally {
    workspace.cleanup();
  }
}, 120_000);

test("the syntax policy rejects CommonJS in source and tests", () => {
  const workspace = testWorkspace();
  try {
    const config = join(packageRoot, "oxlint.config.ts");
    for (const [code, rule] of [
      ['require("node:fs");', "no-require-imports"],
      ['if (flag) { require("node:fs"); }', "no-require-imports"],
      ['import fs = require("node:fs");', "no-require-imports"],
      ["module.exports = {};", "no-commonjs"],
      ["exports.value = 1;", "no-commonjs"],
      ["const value = 1; export = value;", "no-export-assignment"],
    ] as const) {
      for (const path of ["packages/a/src/common.cts", "packages/a/test/common.test.ts"]) {
        const filename = workspace.write(path, code);
        const result = spawnSync(
          process.execPath,
          [oxlint, "--config", config, "--format", "json", "--threads", "1", filename],
          { cwd: workspace.root, encoding: "utf8", timeout: 60_000 },
        );
        expect(result.error).toBeUndefined();
        expect(result.status, code + "\n" + result.stdout + result.stderr).toBe(1);
        expect(JSON.parse(result.stdout).diagnostics).toContainEqual(
          expect.objectContaining({ code: expect.stringContaining(rule) }),
        );
      }
    }
  } finally {
    workspace.cleanup();
  }
}, 120_000);

test("the no-comments rule enforces CLI behavior and exposes Oxlint disable-directive limits", () => {
  const workspace = testWorkspace();
  try {
    const config = join(packageRoot, "oxlint.config.ts");
    const run = (path: string, code: string) => {
      const filename = workspace.write(path, code);
      const result = spawnSync(
        process.execPath,
        [oxlint, "--config", config, "--format", "json", "--threads", "1", filename],
        { cwd: workspace.root, encoding: "utf8", timeout: 60_000 },
      );
      expect(result.error).toBeUndefined();
      return { status: result.status, diagnostics: JSON.parse(result.stdout).diagnostics };
    };

    const allowed = run(
      "packages/a/src/clean.tsx",
      '#!/usr/bin/env node\nexport const View = () => <div>// text /* ok */</div>;\nexport const text = "// ok /* ok */";\n',
    );
    expect(allowed.status).toBe(0);

    for (const [path, code] of [
      ["packages/a/src/jsx-comment.tsx", "export const View = () => <div>{/* note */}</div>;\n"],
      ["packages/a/src/ts-directive.ts", "// @ts-expect-error\nexport const value = 1;\n"],
      [
        "packages/a/src/disable-other.ts",
        "// oxlint-disable-next-line eslint/no-debugger\nexport const value = 1;\n",
      ],
      [
        "packages/a/src/disable-next.ts",
        "// oxlint-disable-next-line nopeus/no-comments\n// suppressed\nexport const value = 1;\n",
      ],
    ] as const) {
      const rejected = run(path, code);
      expect(rejected.status, path).toBe(1);
      expect(rejected.diagnostics, path).toEqual([
        expect.objectContaining({ code: "nopeus(no-comments)", severity: "error" }),
      ]);
    }

    for (const [path, code] of [
      [
        "packages/a/src/disable-block.ts",
        "/* oxlint-disable nopeus/no-comments */\n// hidden\nexport const value = 1;\n",
      ],
      [
        "packages/a/src/disable-line.ts",
        "export const value = 1; // oxlint-disable-line nopeus/no-comments\n",
      ],
    ] as const) {
      const suppressed = run(path, code);
      expect(suppressed.status, path).toBe(0);
      expect(suppressed.diagnostics, path).toEqual([]);
    }
  } finally {
    workspace.cleanup();
  }
}, 120_000);

test("the base preset rejects parent TSImportType without duplicating builtin parent import diagnostics", () => {
  const workspace = testWorkspace();
  try {
    const builtinsConfig = fileURLToPath(import.meta.resolve("@adamaho/nopeus-oxlint-config"));
    const combinedConfig = workspace.write(
      "combined.config.ts",
      `import builtins from ${JSON.stringify(builtinsConfig)};
import base from ${JSON.stringify(join(packageRoot, "src/base.ts"))};

export default {
  extends: [
    builtins,
    {
      ...base,
      jsPlugins: [{ name: "nopeus", specifier: ${JSON.stringify(join(packageRoot, "src/index.ts"))} }],
    },
  ],
};
`,
    );
    workspace.write(
      "packages/policy/package.json",
      JSON.stringify({
        name: "@fixture/policy",
        type: "module",
        imports: { "#src/*": "./src/*" },
      }),
    );
    workspace.write("packages/policy/src/shared.ts", "export const value = 1;\n");
    workspace.write("packages/policy/src/nested/local.ts", "export const local = 1;\n");

    const run = (config: string, code: string) => {
      const filename = workspace.write("packages/policy/src/nested/feature.ts", code);
      const result = spawnSync(
        process.execPath,
        [oxlint, "--config", config, "--format", "json", "--threads", "1", filename],
        { cwd: workspace.root, encoding: "utf8", timeout: 60_000 },
      );
      expect(result.error).toBeUndefined();
      return {
        status: result.status,
        diagnostics: JSON.parse(result.stdout).diagnostics as {
          code: string;
          severity: string;
        }[],
      };
    };

    const standalone = run(builtinsConfig, 'export type Shared = typeof import("../shared.ts");\n');
    expect(standalone.status).toBe(0);
    expect(standalone.diagnostics).toEqual([]);

    for (const code of [
      'export type Shared = typeof import("../shared.ts");\n',
      'export type Value = import("../shared.ts").value;\n',
      'export type Deep = import("./sub/../../shared.ts").value;\n',
      'import "./local.ts";\n',
    ]) {
      const rejected = run(combinedConfig, code);
      expect(rejected.status, code).toBe(1);
      expect(rejected.diagnostics, code).toEqual([
        expect.objectContaining({
          code: "nopeus(no-relative-imports)",
          severity: "error",
        }),
      ]);
    }

    const staticParent = run(
      combinedConfig,
      'import { value } from "../shared.ts";\n\nexport { value };\n',
    );
    expect(staticParent.status).toBe(1);
    expect(staticParent.diagnostics).toEqual([
      expect.objectContaining({
        code: "nopeus(no-relative-imports)",
        severity: "error",
      }),
    ]);

    const allowed = run(
      combinedConfig,
      'export type Alias = typeof import("#src/shared.ts");\nexport type Local = typeof import("#src/nested/local.ts");\nexport type EffectV3AllowedInBase = typeof import("@effect/platform");\n',
    );
    expect(allowed.status).toBe(0);
    expect(allowed.diagnostics).toEqual([]);
  } finally {
    workspace.cleanup();
  }
}, 120_000);
