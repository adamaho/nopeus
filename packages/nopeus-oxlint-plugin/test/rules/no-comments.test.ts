import { RuleTester } from "oxlint/plugins-dev";

import { noCommentsRule } from "#src/rules/no-comments.ts";

const tsTester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });
const tsxTester = new RuleTester({ languageOptions: { parserOptions: { lang: "tsx" } } });
const jsScriptTester = new RuleTester({
  languageOptions: { sourceType: "script", parserOptions: { lang: "js" } },
});

const error = { messageId: "noComments" };

tsTester.run("nopeus/no-comments", noCommentsRule, {
  valid: [
    "export const value = 1;",
    "#!/usr/bin/env node\nexport const value = 1;",
    'const line = "// not a comment";\nconst block = "/* also not */";\nconst doc = `/** template */`;\nconst pattern = /\\/\\* regex \\*\\//;\nexport { line, block, doc, pattern };',
  ],
  invalid: [
    {
      code: "// explain\nexport const value = 1;",
      errors: [error],
    },
    {
      code: "export const value = 1; // trailing",
      errors: [error],
    },
    {
      code: "/* block */\nexport const value = 1;",
      errors: [error],
    },
    {
      code: "/** Public summary. */\nexport const value = 1;",
      errors: [error],
    },
    {
      code: "#!/usr/bin/env node\n// comment after hashbang\nexport const value = 1;",
      errors: [{ ...error, line: 2 }],
    },
    {
      code: '/// <reference types="node" />\n// @ts-expect-error\n// @ts-ignore\n// @ts-nocheck\n/* @__PURE__ */\n// oxfmt-ignore\n/* v8 ignore next */\nexport const value = 1;',
      errors: [error, error, error, error, error, error, error],
    },
    {
      code: "// only a comment",
      errors: [error],
    },
  ],
});

tsxTester.run("nopeus/no-comments (tsx)", noCommentsRule, {
  valid: [
    "export const View = () => <div>// not a comment /* also text */</div>;",
    'export const View = () => <a href="https://example.com">// text</a>;',
  ],
  invalid: [
    {
      code: "export const View = () => <div>{/* jsx comment */}</div>;",
      errors: [error],
    },
  ],
});

jsScriptTester.run("nopeus/no-comments (js script)", noCommentsRule, {
  valid: ["#!/usr/bin/env node\nconst value = 1;\nvoid value;"],
  invalid: [
    {
      code: "<!-- html comment\nconst value = 1;\n--> closing\nvoid value;",
      errors: [error, error],
    },
  ],
});
