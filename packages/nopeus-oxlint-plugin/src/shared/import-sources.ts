import type { ESTree, SourceCode } from "@oxlint/plugins";

function isUnshadowedRequire(sourceCode: SourceCode, node: ESTree.IdentifierReference): boolean {
  let scope = sourceCode.getScope(node);
  while (true) {
    const variable = scope.set.get("require");
    if (variable) return variable.defs.length === 0;
    if (!scope.upper) return true;
    scope = scope.upper;
  }
}

export function importSources(
  sourceCode: () => SourceCode,
  check: (node: ESTree.Node, specifier: string) => void,
  { templates = false }: { templates?: boolean | "prefix" } = {},
) {
  function checkLiteral(node: ESTree.Node) {
    if (node.type === "Literal" && typeof node.value === "string") {
      check(node, node.value);
    } else if (templates && node.type === "TemplateLiteral") {
      if (templates !== "prefix" && node.expressions.length > 0) return;
      const value = node.quasis[0]?.value.cooked;
      if (typeof value === "string") check(node, value);
    }
  }

  return {
    TSImportType(node: ESTree.TSImportType) {
      check(node.source, node.source.value);
    },
    TSExternalModuleReference(node: ESTree.TSExternalModuleReference) {
      check(node.expression, node.expression.value);
    },
    ImportDeclaration(node: ESTree.ImportDeclaration) {
      check(node.source, node.source.value);
    },
    ExportNamedDeclaration(node: ESTree.ExportNamedDeclaration) {
      if (node.source) check(node.source, node.source.value);
    },
    ExportAllDeclaration(node: ESTree.ExportAllDeclaration) {
      check(node.source, node.source.value);
    },
    ImportExpression(node: ESTree.ImportExpression) {
      checkLiteral(node.source);
    },
    CallExpression(node: ESTree.CallExpression) {
      const first = node.arguments[0];
      if (
        node.callee.type === "Identifier" &&
        node.callee.name === "require" &&
        first &&
        isUnshadowedRequire(sourceCode(), node.callee)
      ) {
        checkLiteral(first);
      }
    },
  };
}
