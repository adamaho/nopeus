import { defineRule } from "@oxlint/plugins";

export const noCommentsRule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description: "Disallow comments in JavaScript and TypeScript source files.",
    },
    schema: [],
    messages: {
      noComments: "Remove this comment; express intent directly through clear code and types.",
    },
  },
  createOnce(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (comment.type === "Shebang") continue;
          context.report({ loc: comment.loc, messageId: "noComments" });
        }
      },
    };
  },
});
