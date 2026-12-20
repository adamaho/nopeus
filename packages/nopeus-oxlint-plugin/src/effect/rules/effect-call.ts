import type { ESTree, Scope, SourceCode, Variable } from "@oxlint/plugins";

export interface ModuleBindings {
  readonly barrelSource: string;
  readonly barrelName: string;
  readonly moduleName: string;
}

export function moduleBindings(
  moduleName: string,
  barrelName: string,
  barrelSource = "effect",
): ModuleBindings {
  return { barrelSource, barrelName, moduleName };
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
        definition.parent.source.value === bindings.barrelSource &&
        definition.node.type === "ImportSpecifier" &&
        importedName(definition.node) === bindings.barrelName
      );
    }) === true
  );
}

function hasPropertyName(
  member: ESTree.MemberExpression,
  name: string,
  allowStringLiteral: boolean,
): boolean {
  if (!member.computed && member.property.type === "Identifier") {
    return member.property.name === name;
  }
  if (!allowStringLiteral || !member.computed) return false;
  const property = unwrapExpression(member.property);
  return property.type === "Literal" && property.value === name;
}

function isBarrelModule(
  sourceCode: SourceCode,
  expression: ESTree.MemberExpression,
  bindings: ModuleBindings,
  allowStringLiteral = false,
): boolean {
  const object = allowStringLiteral ? unwrapExpression(expression.object) : expression.object;
  return (
    object.type === "Identifier" &&
    hasPropertyName(expression, bindings.barrelName, allowStringLiteral) &&
    isNamespaceImport(sourceCode, object, bindings.barrelSource)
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

const functionBindings = moduleBindings("effect/Function", "Function");

function isStandalonePipe(sourceCode: SourceCode, callee: ESTree.Expression): boolean {
  if (isModuleReference(sourceCode, callee, functionBindings, "pipe")) return true;
  if (callee.type === "Identifier") {
    return isNamedImport(sourceCode, callee, "effect", "pipe");
  }
  if (callee.type !== "MemberExpression" || !hasPropertyName(callee, "pipe", true)) return false;
  const object = unwrapExpression(callee.object);
  return object.type === "Identifier" && isNamespaceImport(sourceCode, object, "effect");
}

export function unwrapExpression(expression: ESTree.Expression): ESTree.Expression {
  let current = expression;
  while (
    current.type === "ParenthesizedExpression" ||
    current.type === "TSAsExpression" ||
    current.type === "TSSatisfiesExpression" ||
    current.type === "TSTypeAssertion" ||
    current.type === "TSNonNullExpression" ||
    current.type === "TSInstantiationExpression"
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
    hasPropertyName(callee, "pipe", true)
  ) {
    return call.arguments;
  }
  return [];
}

function matchesModuleMember(
  sourceCode: SourceCode,
  callee: ESTree.CallExpression["callee"],
  bindings: ModuleBindings,
  name: string,
  allowStringLiteral: boolean,
): boolean {
  if (callee.type === "Identifier") {
    return isNamedModuleImport(sourceCode, callee, bindings, name);
  }
  if (callee.type !== "MemberExpression" || !hasPropertyName(callee, name, allowStringLiteral)) {
    return false;
  }
  const object = allowStringLiteral ? unwrapExpression(callee.object) : callee.object;
  return (
    (object.type === "Identifier" && isModuleNamespace(sourceCode, object, bindings)) ||
    (object.type === "MemberExpression" &&
      isBarrelModule(sourceCode, object, bindings, allowStringLiteral))
  );
}

export function isModuleCall(
  sourceCode: SourceCode,
  callee: ESTree.CallExpression["callee"],
  bindings: ModuleBindings,
  name: string,
): boolean {
  return matchesModuleMember(sourceCode, callee, bindings, name, false);
}

export function isModuleReference(
  sourceCode: SourceCode,
  expression: ESTree.Expression,
  bindings: ModuleBindings,
  name: string,
): boolean {
  return matchesModuleMember(sourceCode, expression, bindings, name, true);
}
