import { defineRule } from "@oxlint/plugins";

import { importSources } from "#src/shared/import-sources.ts";

export const noRelativeImportsRule = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Require package-local imports or public package exports." },
    schema: [],
    messages: {
      relative:
        "Use a package.json import such as #src/* or #test/* within a package, or a public package export.",
    },
  },
  createOnce(context) {
    return importSources(
      () => context.sourceCode,
      (node, specifier) => {
        const complete = node.type !== "TemplateLiteral" || node.expressions.length === 0;
        if (
          /^\.\.?[/\\]/u.test(specifier) ||
          (complete && (specifier === "." || specifier === ".."))
        ) {
          context.report({ node, messageId: "relative" });
        }
      },
      { templates: "prefix" },
    );
  },
});
