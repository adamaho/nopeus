import { isBuiltin } from "node:module";

import { defineRule } from "@oxlint/plugins";

import { platformReplacement } from "#src/effect/rules/prefer-effect-platform-services.ts";
import { importSources } from "#src/shared/import-sources.ts";
import { isTestFile } from "#src/shared/package-layout.ts";

export const noNodeImportsRule = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Restrict Node.js built-in imports to *.platform.ts files." },
    schema: [],
    messages: {
      nodeImport:
        "Use {{alternative}} instead of importing {{source}}. Isolate required native access in a *.platform.ts file.",
    },
  },
  create(context) {
    if (/[^/\\]\.platform\.ts$/u.test(context.filename)) return {};
    return importSources(
      () => context.sourceCode,
      (node, source) => {
        if (!source.startsWith("node:") && !isBuiltin(source)) return;
        const replacement = platformReplacement(source, node.parent, isTestFile(context.filename));
        const alternative = replacement
          ? `${replacement.effect} (provided by ${replacement.provider})`
          : "Effect platform services";
        context.report({ node, messageId: "nodeImport", data: { source, alternative } });
      },
      { templates: true },
    );
  },
});
