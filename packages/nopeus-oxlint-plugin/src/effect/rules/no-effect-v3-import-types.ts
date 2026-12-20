import { defineRule } from "@oxlint/plugins";

import { effectV3RestrictedImportMessage } from "#src/effect/restricted-v3-imports.ts";

export const noEffectV3ImportTypesRule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description: "Disallow Effect v3 split package specifiers in TypeScript import() types.",
    },
    schema: [],
    messages: {
      restrictedImportType: "{{message}}",
    },
  },
  createOnce(context) {
    return {
      TSImportType(node) {
        const message = effectV3RestrictedImportMessage(node.source.value);
        if (message !== null) {
          context.report({
            node: node.source,
            messageId: "restrictedImportType",
            data: { message },
          });
        }
      },
    };
  },
});
