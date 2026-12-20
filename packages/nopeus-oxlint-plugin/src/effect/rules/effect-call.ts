import type { ESTree, Scope, SourceCode, Variable } from "@oxlint/plugins";

export interface ModuleBindings {
  readonly barrelName: string;
  readonly moduleName: string;
}

export function moduleBindings(moduleName: string, barrelName: string): ModuleBindings {
  return { barrelName, moduleName };
}

function importedName(specifier: ESTree.ImportSpecifier): string {
  return specifier.imported.type === "Identifier"
    ? specifier.imported.name
    : specifier.imported.value;
}

function resolveVariable(
  sourceCode: SourceCode,
  identifier: ESTree.IdentifierReference,
): Variable | null {
  let scope: Scope | null = sourceCode.getScope(identifier);
  while (scope !== null) {
    const variable = scope.set.get(identifier.name);
    if (variable !== undefined) return variable;
    scope = scope.upper;
  }
  return null;
}

export function isGlobalIdentifier(
  sourceCode: SourceCode,
  identifier: ESTree.IdentifierReference,
  name: string,
): boolean {
  if (identifier.name !== name) return false;
  if (sourceCode.isGlobalReference(identifier)) return true;
  const variable = resolveVariable(sourceCode, identifier);
  return variable === null || variable.defs.length === 0;
}

function isNamedImport(
  sourceCode: SourceCode,
  identifier: ESTree.IdentifierReference,
  source: string,
  name: string,
): boolean {
  const variable = resolveVariable(sourceCode, identifier);
  return (
    variable?.defs.some(
      (definition) =>
        definition.type === "ImportBinding" &&
        definition.parent?.type === "ImportDeclaration" &&
        definition.parent.source.value === source &&
        definition.node.type === "ImportSpecifier" &&
        importedName(definition.node) === name,
    ) === true
  );
}

function isNamespaceImport(
  sourceCode: SourceCode,
  identifier: ESTree.IdentifierReference,
  source: string,
): boolean {
  const variable = resolveVariable(sourceCode, identifier);
  return (
    variable?.defs.some(
      (definition) =>
        definition.type === "ImportBinding" &&
        definition.parent?.type === "ImportDeclaration" &&
        definition.parent.source.value === source &&
        definition.node.type === "ImportNamespaceSpecifier",
    ) === true
  );
}

function isNamedModuleImport(
  sourceCode: SourceCode,
  identifier: ESTree.IdentifierReference,
  bindings: ModuleBindings,
  name: string,
): boolean {
  return isNamedImport(sourceCode, identifier, bindings.moduleName, name);
}

function isModuleNamespace(
  sourceCode: SourceCode,
  identifier: ESTree.IdentifierReference,
  bindings: ModuleBindings,
): boolean {
  const variable = resolveVariable(sourceCode, identifier);
  return (
    variable?.defs.some((definition) => {
      if (definition.type !== "ImportBinding" || definition.parent?.type !== "ImportDeclaration") {
        return false;
      }
      if (definition.parent.source.value === bindings.moduleName) {
        return definition.node.type === "ImportNamespaceSpecifier";
      }
      return (
        definition.parent.source.value === "effect" &&
        definition.node.type === "ImportSpecifier" &&
        importedName(definition.node) === bindings.barrelName
      );
    }) === true
  );
}

function isBarrelModule(
  sourceCode: SourceCode,
  expression: ESTree.MemberExpression,
  bindings: ModuleBindings,
): boolean {
  if (
    expression.object.type !== "Identifier" ||
    expression.computed ||
    expression.property.type !== "Identifier" ||
    expression.property.name !== bindings.barrelName
  )
    return false;
  const variable = resolveVariable(sourceCode, expression.object);
  return (
    variable?.defs.some(
      (definition) =>
        definition.type === "ImportBinding" &&
        definition.parent?.type === "ImportDeclaration" &&
        definition.parent.source.value === "effect" &&
        definition.node.type === "ImportNamespaceSpecifier",
    ) === true
  );
}

export function isModuleType(
  sourceCode: SourceCode,
  typeName: ESTree.TSTypeName,
  bindings: ModuleBindings,
  name: string,
): boolean {
  if (typeName.type === "Identifier") {
    return isNamedModuleImport(sourceCode, typeName, bindings, name);
  }
  return (
    typeName.type === "TSQualifiedName" &&
    typeName.left.type === "Identifier" &&
    isModuleNamespace(sourceCode, typeName.left, bindings) &&
    typeName.right.name === name
  );
}

function isPipeProperty(member: ESTree.MemberExpression): boolean {
  if (!member.computed && member.property.type === "Identifier") {
    return member.property.name === "pipe";
  }
  return member.computed && member.property.type === "Literal" && member.property.value === "pipe";
}

const functionBindings = moduleBindings("effect/Function", "Function");

function isStandalonePipe(sourceCode: SourceCode, callee: ESTree.Expression): boolean {
  if (isModuleCall(sourceCode, callee, functionBindings, "pipe")) return true;
  if (callee.type === "Identifier") {
    return isNamedImport(sourceCode, callee, "effect", "pipe");
  }
  if (callee.type !== "MemberExpression" || !isPipeProperty(callee)) return false;
  if (callee.object.type === "Identifier") {
    return (
      isNamespaceImport(sourceCode, callee.object, "effect") ||
      isModuleNamespace(sourceCode, callee.object, functionBindings)
    );
  }
  return (
    callee.object.type === "MemberExpression" &&
    isBarrelModule(sourceCode, callee.object, functionBindings)
  );
}

export function unwrapExpression(expression: ESTree.Expression): ESTree.Expression {
  let current = expression;
  while (
    current.type === "ParenthesizedExpression" ||
    current.type === "TSAsExpression" ||
    current.type === "TSSatisfiesExpression" ||
    current.type === "TSTypeAssertion" ||
    current.type === "TSNonNullExpression"
  ) {
    current = current.expression;
  }
  return current;
}

export function pipeStages(
  sourceCode: SourceCode,
  call: ESTree.CallExpression,
): readonly ESTree.CallExpression["arguments"][number][] {
  if (call.callee.type === "Super") return [];
  const callee = unwrapExpression(call.callee);
  if (isStandalonePipe(sourceCode, callee)) {
    return call.arguments.slice(1);
  }
  if (
    callee.type === "MemberExpression" &&
    callee.object.type !== "Super" &&
    isPipeProperty(callee)
  ) {
    return call.arguments;
  }
  return [];
}

export function isModuleCall(
  sourceCode: SourceCode,
  callee: ESTree.CallExpression["callee"],
  bindings: ModuleBindings,
  name: string,
): boolean {
  if (callee.type === "Identifier") {
    return isNamedModuleImport(sourceCode, callee, bindings, name);
  }
  return (
    callee.type === "MemberExpression" &&
    !callee.computed &&
    ((callee.object.type === "Identifier" &&
      isModuleNamespace(sourceCode, callee.object, bindings)) ||
      (callee.object.type === "MemberExpression" &&
        isBarrelModule(sourceCode, callee.object, bindings))) &&
    callee.property.type === "Identifier" &&
    callee.property.name === name
  );
}
