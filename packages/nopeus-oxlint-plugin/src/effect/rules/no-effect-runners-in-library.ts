import { isAbsolute, resolve } from "node:path";

import { defineRule, type ESTree, type SourceCode } from "@oxlint/plugins";

import { physicalPath, repositoryRoot } from "#src/shared/package-layout.ts";

import { isModuleReference, moduleBindings, pipeStages, unwrapExpression } from "./effect-call.ts";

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

function resolvePath(path: string, base: string): string {
  const normalized = path.replaceAll("\\", "/");
  const absolute = isAbsolute(normalized) ? normalized : resolve(base, normalized);
  return physicalPath(absolute);
}

function isAllowed(filename: string, cwd: string, allowFiles: readonly string[]): boolean {
  if (allowFiles.length === 0) return false;
  const resolvedCwd = physicalPath(cwd);
  const resolvedFilename = resolvePath(filename, resolvedCwd);
  const root = repositoryRoot(resolvedFilename, resolvedCwd);
  return allowFiles.some((path) => resolvedFilename === resolvePath(path, root));
}

function isRunner(
  sourceCode: SourceCode,
  expression: ESTree.Expression,
  effect: ReturnType<typeof moduleBindings>,
): boolean {
  return runners.some((name) => isModuleReference(sourceCode, expression, effect, name));
}

export const noEffectRunnersInLibraryRule = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Disallow Effect runtime runners outside configured entrypoint files." },
    schema: [
      {
        type: "object",
        properties: {
          allowFiles: { type: "array", items: { type: "string", minLength: 1 }, uniqueItems: true },
        },
        required: ["allowFiles"],
        additionalProperties: false,
      },
    ],
    defaultOptions: [{ allowFiles: [] }],
    messages: {
      libraryRunner:
        "Run Effects only in a configured application entrypoint; return or compose this Effect instead.",
    },
  },
  createOnce(context) {
    const effect = moduleBindings("effect/Effect", "Effect");
    let allowed: boolean | null = null;
    const isCurrentFileAllowed = () => {
      if (allowed !== null) return allowed;
      const option = context.options?.[0];
      const allowFiles =
        typeof option === "object" &&
        option !== null &&
        !Array.isArray(option) &&
        Array.isArray(option.allowFiles)
          ? option.allowFiles.filter((value): value is string => typeof value === "string")
          : [];
      allowed = isAllowed(context.filename, context.cwd, allowFiles);
      return allowed;
    };
    return {
      Program() {
        allowed = null;
      },
      CallExpression(node) {
        if (allowed === true) return;
        const callee = node.callee.type === "Super" ? null : unwrapExpression(node.callee);
        if (callee !== null && isRunner(context.sourceCode, callee, effect)) {
          if (!isCurrentFileAllowed()) {
            context.report({ node: node.callee, messageId: "libraryRunner" });
          }
          return;
        }
        for (const stage of pipeStages(context.sourceCode, node)) {
          if (stage.type === "SpreadElement") continue;
          if (isRunner(context.sourceCode, unwrapExpression(stage), effect)) {
            if (isCurrentFileAllowed()) return;
            context.report({ node: stage, messageId: "libraryRunner" });
          }
        }
      },
    };
  },
});
