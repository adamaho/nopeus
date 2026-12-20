import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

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

export function packagePath(owner: PackageOwner, filename: string): string {
  return relative(owner.root, physicalPath(filename)).split(sep).join("/");
}

export function isEntryFile(filename: string): boolean {
  return /[^/\\]\.entry\.ts$/u.test(filename);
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
