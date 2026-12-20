import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";

import { parseSync } from "oxc-parser";

const sourceExtensions = /\.(?:[cm]?[jt]s|[jt]sx)$/i;

function offsetToLineColumn(source, offset) {
  let line = 1;
  let column = 1;
  for (let index = 0; index < offset && index < source.length; index += 1) {
    if (source.charCodeAt(index) === 10) {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }
  return { line, column };
}

function previewComment(source, start, end) {
  const snippet = source.slice(start, end).replace(/\s+/g, " ").trim();
  return snippet.length > 80 ? `${snippet.slice(0, 77)}...` : snippet;
}

const rawFiles = execFileSync(
  "git",
  ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
  { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
);

const files = [
  ...new Set(rawFiles.split("\0").filter((file) => file && sourceExtensions.test(file))),
];

const violations = [];

for (const file of files) {
  const stat = lstatSync(file, { throwIfNoEntry: false });
  if (!stat?.isFile()) continue;

  const source = readFileSync(file, "utf8");
  const result = parseSync(file.toLowerCase(), source);
  const hashbang = result.program.hashbang;

  for (const comment of result.comments) {
    if (hashbang && comment.start === hashbang.start && comment.end === hashbang.end) continue;
    const { line, column } = offsetToLineColumn(source, comment.start);
    violations.push(
      `${file}:${line}:${column}: comment disallowed (${previewComment(source, comment.start, comment.end)})`,
    );
  }

  for (const error of result.errors) {
    const offset = error.labels[0]?.start ?? 0;
    const { line, column } = offsetToLineColumn(source, offset);
    violations.push(`${file}:${line}:${column}: parse error (${error.message})`);
  }
}

if (violations.length > 0) {
  for (const violation of violations) {
    console.error(violation);
  }
  console.error(
    `Found ${violations.length} disallowed comment or parse error(s) across ${files.length} JS/TS files.`,
  );
  process.exit(1);
}
