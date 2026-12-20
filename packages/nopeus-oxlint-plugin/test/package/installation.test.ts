import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

const repository = fileURLToPath(new URL("../../../../", import.meta.url));

function run(cwd: string, command: string, args: readonly string[]) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", timeout: 120_000 });
  expect(result.error).toBeUndefined();
  expect(result.status, result.stdout + result.stderr).toBe(0);
  return result.stdout;
}

test("published base presets install and lint without Effect packages", () => {
  const directory = mkdtempSync(join(tmpdir(), "nopeus-package-"));
  try {
    for (const name of ["nopeus-oxlint-config", "nopeus-oxlint-plugin"]) {
      run(join(repository, "packages", name), "pnpm", [
        "pack",
        "--out",
        join(directory, name + ".tgz"),
      ]);
    }
    const root = JSON.parse(readFileSync(join(repository, "package.json"), "utf8"));
    writeFileSync(
      join(directory, "package.json"),
      JSON.stringify({
        private: true,
        type: "module",
        imports: { "#local": "./local.ts" },
        packageManager: root.packageManager,
        devDependencies: {
          "@adamaho/nopeus-oxlint-config": "file:./nopeus-oxlint-config.tgz",
          "@adamaho/nopeus-oxlint-plugin": "file:./nopeus-oxlint-plugin.tgz",
          oxlint: "1.79.0",
        },
      }),
    );
    run(directory, "pnpm", ["install"]);
    const packages = readdirSync(join(directory, "node_modules/.pnpm"));
    expect(
      packages.filter((name) =>
        /^(?:effect@|@effect\+|oxlint-tsgolint@|@oxlint-tsgolint\+)/u.test(name),
      ),
    ).toEqual([]);

    writeFileSync(
      join(directory, "oxlint.config.ts"),
      `
      import base from "@adamaho/nopeus-oxlint-config";
      import syntax from "@adamaho/nopeus-oxlint-plugin/base";
      export default { extends: [base, syntax] };
    `,
    );
    writeFileSync(join(directory, "local.ts"), "export const value = 1;\n");
    writeFileSync(
      join(directory, "valid.ts"),
      'import { Schema } from "@effect/platform";\nimport "#local";\nimport "./local.ts";\n\nexport type Platform = typeof import("@effect/platform");\nexport const cache = new Map();\nexport const First = Schema.Struct({ id: Schema.String });\nexport const Second = Schema.Struct({ id: Schema.Number });\n',
    );
    run(directory, "pnpm", ["exec", "oxlint", "--config", "oxlint.config.ts", "valid.ts"]);

    writeFileSync(
      join(directory, "invalid.ts"),
      "// comment\ndebugger;\nconst value = 1 as number;\n" +
        'require("node:fs"); module.exports = {}; export = value;\nimport "../local.ts";\ntype Parent = typeof import("../local.ts");\n',
    );
    const rejected = spawnSync(
      "pnpm",
      ["exec", "oxlint", "--config", "oxlint.config.ts", "--format", "json", "invalid.ts"],
      {
        cwd: directory,
        encoding: "utf8",
        timeout: 60_000,
      },
    );
    expect(rejected.error).toBeUndefined();
    expect(rejected.status, rejected.stdout + rejected.stderr).toBe(1);
    const codes = JSON.parse(rejected.stdout).diagnostics.map(
      (diagnostic: { code: string }) => diagnostic.code,
    );
    expect(codes).toContain("eslint(no-debugger)");
    expect(codes).toContain("nopeus(no-comments)");
    expect(codes).toContain("nopeus(no-type-assertions)");
    expect(codes).toContain("typescript(no-require-imports)");
    expect(codes).toContain("import(no-commonjs)");
    expect(codes.filter((code: string) => code === "import(no-relative-parent-imports)")).toEqual([
      "import(no-relative-parent-imports)",
    ]);
    expect(
      codes.filter((code: string) => code === "nopeus(no-relative-parent-import-types)"),
    ).toEqual(["nopeus(no-relative-parent-import-types)"]);
    expect(codes).toContain("nopeus(no-export-assignment)");

    writeFileSync(join(directory, "Misplaced.test.ts"), "export {};\n");
    const structure = spawnSync(
      "pnpm",
      ["exec", "oxlint", "--config", "oxlint.config.ts", "--format", "json", "Misplaced.test.ts"],
      { cwd: directory, encoding: "utf8", timeout: 60_000 },
    );
    expect(structure.error).toBeUndefined();
    expect(structure.status, structure.stdout + structure.stderr).toBe(1);
    const structureCodes = JSON.parse(structure.stdout).diagnostics.map(
      (diagnostic: { code: string }) => diagnostic.code,
    );
    expect(structureCodes).toContain("unicorn(filename-case)");
    expect(structureCodes).toContain("nopeus(require-test-location)");

    writeFileSync(
      join(directory, "oxlint.config.ts"),
      `
      import base from "@adamaho/nopeus-oxlint-config";
      import effect from "@adamaho/nopeus-oxlint-plugin/effect";
      export default { extends: [base, effect({ packageName: "fixture" })] };
    `,
    );
    const effectOnly = spawnSync(
      "pnpm",
      ["exec", "oxlint", "--config", "oxlint.config.ts", "--format", "json", "valid.ts"],
      {
        cwd: directory,
        encoding: "utf8",
        timeout: 60_000,
      },
    );
    expect(effectOnly.error).toBeUndefined();
    expect(effectOnly.status, effectOnly.stdout + effectOnly.stderr).toBe(1);
    const effectCodes = JSON.parse(effectOnly.stdout).diagnostics.map(
      (diagnostic: { code: string }) => diagnostic.code,
    );
    expect(effectCodes).toContain("eslint(no-restricted-imports)");
    expect(
      effectCodes.filter((code: string) => code === "nopeus(no-effect-v3-import-types)"),
    ).toEqual(["nopeus(no-effect-v3-import-types)"]);
    expect(effectCodes).toContain("nopeus(no-module-level-mutable-state)");
    expect(effectCodes).toContain("nopeus(require-effect-construction-spacing)");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}, 240_000);
