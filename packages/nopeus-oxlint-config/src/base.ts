import { defineConfig } from "oxlint";

export default defineConfig({
  plugins: ["eslint", "typescript", "oxc", "unicorn", "import"],
  rules: {
    "import/no-commonjs": ["error", { allowRequire: true }],
    "import/newline-after-import": "error",
    "import/no-relative-parent-imports": "error",
    "typescript/no-require-imports": "error",
    "unicorn/filename-case": ["error", { case: "kebabCase" }],
    "eslint/no-debugger": "error",
    "eslint/no-duplicate-imports": "error",
  },
  overrides: [
    {
      files: ["**/*.{test,spec}.{js,jsx,cjs,mjs,ts,tsx,cts,mts}"],
      plugins: ["eslint", "typescript", "oxc", "unicorn", "import", "vitest"],
      rules: {
        "vitest/no-focused-tests": "error",
      },
    },
  ],
});
