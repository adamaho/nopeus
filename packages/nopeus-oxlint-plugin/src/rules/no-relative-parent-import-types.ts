import { posix } from "node:path";

import { defineRule } from "@oxlint/plugins";

function isRelativeParentSpecifier(specifier: string): boolean {
  const path = (specifier.split(/[?#]/u, 1)[0] ?? specifier).replaceAll("\\", "/");
  if (path !== ".." && !path.startsWith("../") && !path.startsWith("./")) {
    return false;
  }
  const normalized = posix.normalize(path);
  return normalized === ".." || normalized.startsWith("../");
}

export const noRelativeParentImportTypesRule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description: "Disallow relative parent-directory paths in TypeScript import() types.",
    },
    schema: [],
    messages: {
      parentImportType:
        "Do not use relative parent-directory paths in import() types; use a package-local import alias or package entrypoint instead.",
    },
  },
  createOnce(context) {
    return {
      TSImportType(node) {
        if (isRelativeParentSpecifier(node.source.value)) {
          context.report({ node: node.source, messageId: "parentImportType" });
        }
      },
    };
  },
});
