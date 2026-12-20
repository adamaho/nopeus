import { expect, test } from "vitest";

import base from "#src/base.ts";
import effect, { serviceKeyPrefixFromPackageName } from "#src/effect.ts";
import plugin from "#src/index.ts";

const canonicalRules = [
  "nopeus/no-export-assignment",
  "nopeus/no-cross-package-internals",
  "nopeus/no-test-imports",
  "nopeus/require-test-location",
  "eslint/no-restricted-imports",
  "nopeus/no-module-level-mutable-state",
  "nopeus/require-fetch-abort-signal",
  "nopeus/no-effect-runners-in-library",
  "nopeus/no-entry-imports",
  "nopeus/no-effect-v3-import-types",
  "nopeus/no-fallible-effect-promise",
  "nopeus/no-try-catch",
  "nopeus/no-inline-live-layer",
  "nopeus/require-effect-construction-spacing",
  "nopeus/no-unscoped-fork",
  "nopeus/no-untyped-effect-errors",
  "nopeus/no-comments",
  "nopeus/no-conditional-empty-object-spread",
  "nopeus/no-known-value-widening",
  "nopeus/no-module-mocking",
  "nopeus/no-object-parameters",
  "nopeus/no-reflect-apply",
  "nopeus/no-reflect-get",
  "nopeus/no-relative-imports",
  "nopeus/no-runtime-typeof",
  "nopeus/no-type-assertions",
  "nopeus/no-unknown-returns",
  "nopeus/no-unknown-type-aliases",
  "nopeus/no-unsafe-dictionary-type",
  "nopeus/no-node-imports",
  "nopeus/prefer-effect-void",
  "nopeus/require-effect-fn-name",
  "nopeus/require-effect-namespace",
  "nopeus/require-service-key-prefix",
  "nopeus/require-service-constructor-names",
].sort();

test("derives a service-key prefix from an unscoped package name", () => {
  expect(serviceKeyPrefixFromPackageName("goho")).toBe("@goho/");
});

test("derives a service-key prefix from the project part of a scoped package name", () => {
  expect(serviceKeyPrefixFromPackageName("@adamaho/goho")).toBe("@goho/");
});

test("enables every canonical rule without overrides", () => {
  const config = effect({ packageName: "nopeus" });

  const { "import/no-relative-parent-imports": parent, ...rules } = config.rules;
  expect(parent).toBe("off");
  expect(Object.keys(rules).sort()).toEqual(canonicalRules);
  expect("overrides" in config).toBe(false);
  for (const value of Object.values(rules)) {
    expect(Array.isArray(value) ? value[0] : value).toBe("error");
  }
});

test("configures the namespace rule from the package name", () => {
  const config = effect({ packageName: "nopeus" });

  expect(config.rules?.["nopeus/require-effect-namespace"]).toEqual([
    "error",
    { prefix: "@nopeus/" },
  ]);
});

test("keeps Effect-only rules out of the general TypeScript preset", () => {
  expect(base.rules).toHaveProperty("nopeus/no-comments", "error");
  expect(base.rules).toHaveProperty("nopeus/no-relative-imports", "error");
  expect(base.rules).not.toHaveProperty("nopeus/require-public-jsdoc");
  expect(base.rules).not.toHaveProperty("nopeus/no-try-catch");
  expect(base.rules).not.toHaveProperty("nopeus/no-node-imports");
  expect(base.rules).not.toHaveProperty("nopeus/no-entry-imports");
  expect(base.rules).not.toHaveProperty("nopeus/no-effect-v3-import-types");
  expect(base.rules).not.toHaveProperty("nopeus/require-effect-construction-spacing");
});

test("keeps the syntax policy independent of the native Effect toolchain", () => {
  const config = effect({ packageName: "nopeus" });
  expect("options" in config).toBe(false);
  expect("plugins" in config).toBe(false);
  expect(Object.keys(config.rules).some((name) => name.startsWith("effecttsgo/"))).toBe(false);
});

test("allows typeof only inside explicit type guards", () => {
  const config = effect({ packageName: "nopeus" });

  expect(config.rules?.["nopeus/no-runtime-typeof"]).toEqual([
    "error",
    { allowInTypeGuards: true },
  ]);
});

test("rejects a package name without a project segment", () => {
  expect(() => serviceKeyPrefixFromPackageName("@adamaho/")).toThrowError(
    new TypeError("packageName must contain a project name"),
  );
});

test("the Effect preset leaves optional rules disabled", () => {
  const config = effect({ packageName: "nopeus" });
  const enabled = Object.keys(config.rules)
    .filter((name) => name.startsWith("nopeus/"))
    .map((name) => name.slice("nopeus/".length));
  expect(Object.keys(plugin.rules).sort()).toEqual(
    [
      ...enabled,
      "prefer-effect-platform-services",
      "no-relative-parent-import-types",
      "workspace-boundaries",
    ].sort(),
  );
});
