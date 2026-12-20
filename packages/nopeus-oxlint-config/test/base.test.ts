import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

interface Diagnostic {
  readonly code: string;
  readonly severity: string;
  readonly filename: string;
}

interface LintOutput {
  readonly diagnostics: readonly Diagnostic[];
}

const configPath = fileURLToPath(new URL("../src/base.ts", import.meta.url));
const oxlintBin = join(
  dirname(fileURLToPath(import.meta.resolve("oxlint/package.json"))),
  "bin/oxlint",
);

const extensions = ["js", "jsx", "cjs", "mjs", "ts", "tsx", "cts", "mts"] as const;

function withTempWorkspace(
  run: (write: (relPath: string, content: string) => string, root: string) => void,
) {
  const root = mkdtempSync(join(tmpdir(), "nopeus-oxlint-config-"));
  const write = (relPath: string, content: string) => {
    const filename = join(root, relPath);
    mkdirSync(dirname(filename), { recursive: true });
    writeFileSync(filename, content);
    return filename;
  };
  try {
    run(write, root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function lintFiles(cwd: string, files: readonly string[]) {
  const result = spawnSync(
    process.execPath,
    [oxlintBin, "--config", configPath, "--format", "json", "--threads", "1", ...files],
    { cwd, encoding: "utf8", timeout: 60_000 },
  );
  assert.equal(result.error, undefined);
  const output: LintOutput = JSON.parse(result.stdout);
  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
    diagnostics: output.diagnostics,
  };
}

test("rejects focused Vitest tests across test and spec JS/TS extensions including module extensions", () => {
  withTempWorkspace((write, root) => {
    const expectedFiles: string[] = [];
    const paths: string[] = [];
    for (const ext of extensions) {
      const rootTest = `focused.test.${ext}`;
      const nestedSpec = `nested/focused.spec.${ext}`;
      const testSource =
        ext === "cjs"
          ? 'test.only("focused", () => {});\n'
          : 'import { test } from "vitest";\n\ntest.only("focused", () => {});\n';
      const specSource =
        ext === "cjs"
          ? 'it.only("focused", () => {});\n'
          : 'import { it } from "vitest";\n\nit.only("focused", () => {});\n';
      expectedFiles.push(rootTest, nestedSpec);
      paths.push(write(rootTest, testSource), write(nestedSpec, specSource));
    }

    const result = lintFiles(root, paths);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.equal(result.diagnostics.length, expectedFiles.length);
    for (const diagnostic of result.diagnostics) {
      assert.equal(diagnostic.code, "vitest(no-focused-tests)");
      assert.equal(diagnostic.severity, "error");
    }
    const reportedFiles = result.diagnostics
      .map((diagnostic) => diagnostic.filename.replaceAll("\\", "/"))
      .sort();
    assert.deepEqual(reportedFiles, [...expectedFiles].sort());
  });
});

test("rejects common focused Vitest call forms", () => {
  withTempWorkspace((write, root) => {
    const cases: readonly (readonly [string, string])[] = [
      ["test/test-only.test.ts", 'import { test } from "vitest";\n\ntest.only("a", () => {});\n'],
      ["test/it-only.test.ts", 'import { it } from "vitest";\n\nit.only("a", () => {});\n'],
      [
        "test/describe-only.test.ts",
        'import { describe, it } from "vitest";\n\ndescribe.only("s", () => {\n  it("a", () => {});\n});\n',
      ],
      [
        "test/suite-only.test.ts",
        'import { suite, test } from "vitest";\n\nsuite.only("s", () => {\n  test("a", () => {});\n});\n',
      ],
      ["test/fit.test.ts", 'fit("a", () => {});\n'],
      ["test/fdescribe.test.ts", 'fdescribe("s", () => {});\n'],
      [
        "test/only-each.test.ts",
        'import { test } from "vitest";\n\ntest.only.each([1])("a %i", () => {});\n',
      ],
      [
        "test/concurrent-only.test.ts",
        'import { test } from "vitest";\n\ntest.concurrent.only("a", () => {});\n',
      ],
    ];
    const paths = cases.map(([relPath, source]) => write(relPath, source));
    const result = lintFiles(root, paths);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.equal(result.diagnostics.length, cases.length);
    for (const diagnostic of result.diagnostics) {
      assert.equal(diagnostic.code, "vitest(no-focused-tests)");
      assert.equal(diagnostic.severity, "error");
    }
    const reportedFiles = result.diagnostics
      .map((diagnostic) => diagnostic.filename.replaceAll("\\", "/"))
      .sort();
    assert.deepEqual(reportedFiles, cases.map(([relPath]) => relPath).sort());
  });
});

test("accepts ordinary Vitest tests and leaves non-test source files unaffected", () => {
  withTempWorkspace((write, root) => {
    const paths = [
      write(
        "test/ordinary.test.ts",
        'import { describe, it, test } from "vitest";\n\ndescribe("suite", () => {\n  it("runs", () => {});\n  test("also runs", () => {});\n  test.skip("skipped", () => {});\n  test.each([1])("case %i", () => {});\n});\n',
      ),
      write(
        "test/ordinary.test.mts",
        'import { test } from "vitest";\n\ntest("module ts", () => {});\n',
      ),
      write("test/ordinary.spec.cjs", 'test("commonjs spec", () => {});\n'),
      write(
        "src/runner.ts",
        'const test = { only: (_name: string, fn: () => void) => fn() };\ntest.only("not a test file", () => {});\n',
      ),
      write(
        "src/runner.mts",
        'const describe = { only: (_name: string, fn: () => void) => fn() };\ndescribe.only("not a test file", () => {});\n',
      ),
      write(
        "src/runner.js",
        'const it = { only: (_name, fn) => fn() };\nit.only("not a test file", () => {});\n',
      ),
    ];

    const result = lintFiles(root, paths);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.deepEqual(result.diagnostics, []);
  });
});

test("preserves base lint rules in test files alongside vitest/no-focused-tests", () => {
  withTempWorkspace((write, root) => {
    const bothFile = write(
      "test/both.test.mts",
      'import { test } from "vitest";\n\ntest.only("focused", () => {\n  debugger;\n});\n',
    );
    const debuggerOnlyFile = write(
      "test/debugger.spec.mjs",
      'import { test } from "vitest";\n\ntest("ordinary", () => {\n  debugger;\n});\n',
    );

    const both = lintFiles(root, [bothFile]);
    assert.equal(both.status, 1, both.stdout + both.stderr);
    assert.deepEqual(
      both.diagnostics.map((diagnostic) => `${diagnostic.severity}:${diagnostic.code}`).sort(),
      ["error:eslint(no-debugger)", "error:vitest(no-focused-tests)"],
    );

    const debuggerOnly = lintFiles(root, [debuggerOnlyFile]);
    assert.equal(debuggerOnly.status, 1, debuggerOnly.stdout + debuggerOnly.stderr);
    assert.deepEqual(
      debuggerOnly.diagnostics.map((diagnostic) => `${diagnostic.severity}:${diagnostic.code}`),
      ["error:eslint(no-debugger)"],
    );
  });
});
