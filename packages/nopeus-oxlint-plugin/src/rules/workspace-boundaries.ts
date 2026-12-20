import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join } from "node:path";

import { defineRule } from "@oxlint/plugins";

import { importResolution } from "#src/shared/import-resolution.ts";
import { importSources } from "#src/shared/import-sources.ts";
import { packageOwner, physicalPath } from "#src/shared/package-layout.ts";

function workspaceNames(root: string, groups: Set<string>) {
  const names = new Map<string, string>();
  for (const group of groups) {
    const directory = join(root, group);
    if (!existsSync(directory)) continue;
    for (const folder of readdirSync(directory)) {
      const manifest = join(directory, folder, "package.json");
      if (!existsSync(manifest)) continue;
      const name = JSON.parse(readFileSync(manifest, "utf8"))?.name;
      if (typeof name === "string") names.set(name, group);
    }
  }
  return names;
}

export const workspaceBoundariesRule = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Restrict imports between configured workspace directories." },
    schema: [
      {
        type: "object",
        minProperties: 1,
        patternProperties: {
          "^[\\w-]+$": {
            type: "array",
            items: { type: "string", pattern: "^[\\w-]+$" },
            uniqueItems: true,
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      boundary: "Workspaces in {{from}} cannot import {{specifier}} from {{to}}.",
    },
  },
  create(context) {
    const policy = context.options[0];
    if (!policy || typeof policy !== "object" || Array.isArray(policy)) return {};
    const filename = physicalPath(context.filename);
    const owner = packageOwner(filename);
    if (!owner) return {};
    const directory = dirname(owner.root);
    const from = basename(directory);
    const allowed = policy[from];
    if (!Array.isArray(allowed)) return {};
    const root = dirname(directory);
    const groups = new Set(Object.keys(policy));
    for (const targets of Object.values(policy)) {
      if (Array.isArray(targets)) {
        for (const group of targets) if (typeof group === "string") groups.add(group);
      }
    }
    const resolution = importResolution();
    let names: Map<string, string> | undefined;
    return importSources(
      () => context.sourceCode,
      (node, specifier) => {
        const target = resolution.target(filename, specifier);
        let to: string | undefined;
        if (target) {
          const destination = packageOwner(target);
          if (!destination || destination.root === owner.root) return;
          const parent = dirname(destination.root);
          if (dirname(parent) !== root) return;
          to = basename(parent);
        } else {
          if (/^[.#]|^node:/u.test(specifier) || isAbsolute(specifier)) return;
          const name = specifier
            .split("/")
            .slice(0, specifier.startsWith("@") ? 2 : 1)
            .join("/");
          if (name === owner.name) return;
          names ??= workspaceNames(root, groups);
          to = names.get(name);
        }
        if (to && groups.has(to) && !allowed.includes(to)) {
          context.report({ node, messageId: "boundary", data: { from, to, specifier } });
        }
      },
      { templates: true },
    );
  },
});
