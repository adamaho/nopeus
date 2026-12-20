import { existsSync, readFileSync, realpathSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";

export interface PackageOwner {
  readonly root: string;
  readonly name: string | null;
  readonly hasExports: boolean;
}

export function physicalPath(filename: string): string {
  const absolute = resolve(filename);
  return existsSync(absolute) ? realpathSync(absolute) : absolute;
}

export function packageOwner(filename: string): PackageOwner | null {
  let directory = dirname(physicalPath(filename));
  while (true) {
    const manifest = join(directory, "package.json");
    if (existsSync(manifest)) {
      const value = JSON.parse(readFileSync(manifest, "utf8"));
      if (
        !(
          (value?.type === "module" || value?.type === "commonjs") &&
          Object.keys(value).length === 1
        )
      ) {
        return {
          root: directory,
          name: typeof value?.name === "string" ? value.name : null,
          hasExports: value !== null && Object.hasOwn(value, "exports"),
        };
      }
    }
    const parent = dirname(directory);
    if (parent === directory) return null;
    directory = parent;
  }
}

function readManifestInfo(manifest: string): { isPackage: boolean; hasWorkspaces: boolean } {
  try {
    const value = JSON.parse(readFileSync(manifest, "utf8"));
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return { isPackage: false, hasWorkspaces: false };
    }
    if ((value.type === "module" || value.type === "commonjs") && Object.keys(value).length === 1) {
      return { isPackage: false, hasWorkspaces: false };
    }
    const hasWorkspaces =
      Array.isArray(value.workspaces) ||
      (typeof value.workspaces === "object" && value.workspaces !== null);
    return { isPackage: true, hasWorkspaces };
  } catch {
    return { isPackage: false, hasWorkspaces: false };
  }
}

export function repositoryRoot(filename: string, cwd: string): string {
  let directory = dirname(filename);
  let outermostWorkspace: string | null = null;
  let outermostPackage: string | null = null;
  while (true) {
    if (basename(directory) === "node_modules") break;
    if (existsSync(join(directory, ".git"))) return directory;
    if (existsSync(join(directory, "pnpm-workspace.yaml"))) {
      outermostWorkspace = directory;
    }
    const manifest = join(directory, "package.json");
    if (existsSync(manifest)) {
      const info = readManifestInfo(manifest);
      if (info.isPackage) {
        outermostPackage = directory;
        if (info.hasWorkspaces) outermostWorkspace = directory;
      }
    }
    const parent = dirname(directory);
    if (parent === directory) break;
    directory = parent;
  }
  return outermostWorkspace ?? outermostPackage ?? cwd;
}

export function packagePath(owner: PackageOwner, filename: string): string {
  return relative(owner.root, physicalPath(filename)).split(sep).join("/");
}

export function isTestFile(filename: string): boolean {
  return /\.(?:test|spec)\.(?:[cm]?[jt]s|[jt]sx)$/u.test(filename);
}

export function isTestPath(path: string): boolean {
  return (
    path.startsWith("test/") ||
    path.startsWith("tests/") ||
    path.split("/").includes("__tests__") ||
    isTestFile(path)
  );
}
