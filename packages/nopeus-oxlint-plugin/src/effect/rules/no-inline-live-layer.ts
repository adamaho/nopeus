import { defineRule, type ESTree, type SourceCode } from "@oxlint/plugins";

import {
  isModuleCall,
  moduleBindings,
  pipeStages,
  unwrapExpression,
} from "#src/effect/rules/effect-call.ts";

const liveConstructors = [
  "effect",
  "effectContext",
  "effectDiscard",
  "sync",
  "syncContext",
  "unwrap",
] as const;

function isLiveConstructor(
  sourceCode: SourceCode,
  expression: ESTree.Expression,
  layer: ReturnType<typeof moduleBindings>,
): boolean {
  return liveConstructors.some((name) => isModuleCall(sourceCode, expression, layer, name));
}

function isInlineLayer(
  sourceCode: SourceCode,
  argument: ESTree.CallExpression["arguments"][number] | undefined,
  layer: ReturnType<typeof moduleBindings>,
): boolean {
  if (argument === undefined) return false;
  if (argument.type === "SpreadElement") {
    return isInlineLayer(sourceCode, argument.argument, layer);
  }
  const current = unwrapExpression(argument);
  if (current.type === "ArrayExpression") {
    return current.elements.some(
      (element) => element !== null && isInlineLayer(sourceCode, element, layer),
    );
  }
  if (current.type !== "CallExpression") return false;
  const callee = current.callee.type === "Super" ? null : unwrapExpression(current.callee);
  if (callee === null) return false;
  if (isLiveConstructor(sourceCode, callee, layer)) {
    return true;
  }
  if (
    pipeStages(sourceCode, current).some(
      (stage) =>
        stage.type !== "SpreadElement" &&
        isLiveConstructor(sourceCode, unwrapExpression(stage), layer),
    )
  ) {
    return true;
  }
  if (current.arguments.some((child) => isInlineLayer(sourceCode, child, layer))) {
    return true;
  }
  if (callee.type === "MemberExpression") {
    return callee.object.type !== "Super" && isInlineLayer(sourceCode, callee.object, layer);
  }
  return isInlineLayer(sourceCode, callee, layer);
}

export const noInlineLiveLayerRule = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Disallow constructing live Layers inside Effect.provide calls." },
    messages: {
      extractLayer:
        "Extract this live Layer to a module-level binding and provide it at the application boundary.",
    },
  },
  createOnce(context) {
    const effect = moduleBindings("effect/Effect", "Effect");
    const layer = moduleBindings("effect/Layer", "Layer");
    return {
      CallExpression(node) {
        const callee = node.callee.type === "Super" ? null : unwrapExpression(node.callee);
        if (callee === null || !isModuleCall(context.sourceCode, callee, effect, "provide")) return;
        if (node.arguments.some((argument) => isInlineLayer(context.sourceCode, argument, layer))) {
          context.report({ node, messageId: "extractLayer" });
        }
      },
    };
  },
});
