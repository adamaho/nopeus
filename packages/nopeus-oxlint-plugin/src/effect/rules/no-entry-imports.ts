import { defineRule, type ESTree } from "@oxlint/plugins";

import { importResolution } from "#src/shared/import-resolution.ts";
import { importSources } from "#src/shared/import-sources.ts";
import { isEntryFile } from "#src/shared/package-layout.ts";

const conditions = {
  import: ["import", "node", "default"],
  require: ["require", "node", "default"],
  types: ["types", "import", "node", "default"],
  requireTypes: ["types", "require", "node", "default"],
};

function importKind(parent: ESTree.Node | null) {
  switch (parent?.type) {
    case "CallExpression":
      return "require";
    case "TSExternalModuleReference":
      return parent.parent.type === "TSImportEqualsDeclaration" &&
        parent.parent.importKind === "type"
        ? "requireTypes"
        : "require";
    case "TSImportType":
      return "types";
    case "ImportDeclaration":
      if (parent.importKind === "type") return "types";
      if (
        parent.specifiers.some(
          (item) => item.type === "ImportSpecifier" && item.importKind === "type",
        )
      )
        return "mixed";
      break;
    case "ExportAllDeclaration":
    case "ExportNamedDeclaration":
      if (parent.exportKind === "type") return "types";
      if (
        parent.type === "ExportNamedDeclaration" &&
        parent.specifiers.some((item) => item.exportKind === "type")
      )
        return "mixed";
  }
  return "import";
}

export const noEntryImportsRule = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Disallow imports and re-exports of *.entry.ts files." },
    schema: [],
    messages: {
      entryImport:
        "Do not import {{source}}: entry files launch applications. Move shared code or types into a separate module.",
    },
  },
  create(context) {
    const resolvers: Partial<Record<keyof typeof conditions, ReturnType<typeof importResolution>>> =
      {};
    function targetsEntry(path: string, kind: ReturnType<typeof importKind>): boolean {
      if (kind === "mixed") return targetsEntry(path, "types") || targetsEntry(path, "import");
      const resolution = (resolvers[kind] ??= importResolution(conditions[kind]));
      const target = resolution.target(context.filename, path);
      return target !== null && isEntryFile(target);
    }
    return importSources(
      () => context.sourceCode,
      (node, source) => {
        const path = source.replace(/(?!^)[?#].*$/u, "");
        if (isEntryFile(path) || targetsEntry(path, importKind(node.parent))) {
          context.report({ node, messageId: "entryImport", data: { source } });
        }
      },
      { templates: true },
    );
  },
});
