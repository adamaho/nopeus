import builtins from "@adamaho/nopeus-oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [builtins],
  options: {
    respectEslintDisableDirectives: false,
  },
  jsPlugins: [{ name: "nopeus", specifier: "./src/index.ts" }],
  rules: {
    "nopeus/no-comments": "error",
    "nopeus/no-export-assignment": "error",
    "import/no-relative-parent-imports": "off",
    "nopeus/no-relative-imports": "error",
    "nopeus/no-cross-package-internals": "error",
    "nopeus/no-test-imports": "error",
    "nopeus/require-test-location": "error",
  },
  ignorePatterns: ["test/fixtures/**"],
});
