import { defineRule, type ESTree, type SourceCode } from "@oxlint/plugins";

import {
  isModuleReference,
  moduleBindings,
  pipeStages,
  unwrapExpression,
} from "#src/effect/rules/effect-call.ts";
import { isEntryFile } from "#src/shared/package-layout.ts";

const effect = moduleBindings("effect/Effect", "Effect");
const nodeRuntime = moduleBindings(
  "@effect/platform-node/NodeRuntime",
  "NodeRuntime",
  "@effect/platform-node",
);

const runners = [
  "runCallback",
  "runCallbackWith",
  "runFork",
  "runForkWith",
  "runPromise",
  "runPromiseExit",
  "runPromiseExitWith",
  "runPromiseWith",
  "runSync",
  "runSyncExit",
  "runSyncExitWith",
  "runSyncWith",
] as const;

function isRunner(sourceCode: SourceCode, expression: ESTree.Expression): boolean {
  return (
    isModuleReference(sourceCode, expression, nodeRuntime, "runMain") ||
    runners.some((name) => isModuleReference(sourceCode, expression, effect, name))
  );
}

export const noEffectRunnersInLibraryRule = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Restrict Effect runtime runners to *.entry.ts files." },
    schema: [],
    messages: {
      libraryRunner: "Run Effects only in *.entry.ts files. Return or compose this Effect instead.",
    },
  },
  createOnce(context) {
    return {
      before() {
        return !isEntryFile(context.filename);
      },
      CallExpression(node) {
        const callee = node.callee.type === "Super" ? null : unwrapExpression(node.callee);
        if (callee !== null && isRunner(context.sourceCode, callee)) {
          context.report({ node: node.callee, messageId: "libraryRunner" });
          return;
        }
        for (const stage of pipeStages(context.sourceCode, node)) {
          if (stage.type === "SpreadElement") continue;
          if (isRunner(context.sourceCode, unwrapExpression(stage))) {
            context.report({ node: stage, messageId: "libraryRunner" });
          }
        }
      },
    };
  },
});
