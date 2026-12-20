import { rmSync } from "node:fs";

import { expect, test } from "vitest";

import { packageOwner, physicalPath, repositoryRoot } from "#src/shared/package-layout.ts";

import { testWorkspace } from "./helpers/workspace.ts";

test("module-format manifests do not replace real package boundaries", () => {
  const workspace = testWorkspace();
  try {
    for (const type of ["module", "commonjs"]) {
      workspace.write("packages/b/src/package.json", JSON.stringify({ type }));
      expect(packageOwner(workspace.file("packages/b/src/index.ts"))?.root).toBe(
        workspace.file("packages/b"),
      );
    }
    for (const manifest of [{ name: "nested", type: "module" }, { private: true }, {}]) {
      workspace.write("packages/b/src/package.json", JSON.stringify(manifest));
      expect(packageOwner(workspace.file("packages/b/src/index.ts"))?.root).toBe(
        workspace.file("packages/b/src"),
      );
    }
  } finally {
    workspace.cleanup();
  }
});

test("repositoryRoot stays stable across git, workspace, and package markers", () => {
  const workspace = testWorkspace();
  try {
    const root = physicalPath(workspace.root);
    const nestedFile = physicalPath(workspace.file("packages/a/src/main.ts"));
    const nestedCwd = physicalPath(workspace.file("packages/a"));

    expect(repositoryRoot(nestedFile, nestedCwd)).toBe(root);

    workspace.write("pnpm-workspace.yaml", "packages:\n  - packages/*\n");
    workspace.write("packages/a/pnpm-workspace.yaml", "packages:\n  - sub/*\n");
    expect(repositoryRoot(nestedFile, nestedCwd)).toBe(root);
    rmSync(workspace.file("pnpm-workspace.yaml"));

    workspace.write(
      "package.json",
      JSON.stringify({ name: "workspace", private: true, workspaces: ["packages/*"] }),
    );
    workspace.write(
      "packages/a/package.json",
      JSON.stringify({ name: "@fixture/a", type: "module", workspaces: ["sub/*"] }),
    );
    expect(repositoryRoot(nestedFile, nestedCwd)).toBe(root);

    workspace.write(".git", "gitdir: /tmp/worktree\n");
    workspace.write("package.json", JSON.stringify({ name: "workspace", private: true }));
    expect(repositoryRoot(nestedFile, nestedCwd)).toBe(root);

    expect(repositoryRoot("/virtual-repo/src/main.ts", "/virtual-repo")).toBe("/virtual-repo");
  } finally {
    workspace.cleanup();
  }
});
