import { defineConfig } from "oxlint";

import base from "./base.ts";
import { effectV3RestrictedImportsOption } from "./effect/restricted-v3-imports.ts";

export interface NopeusEffectOptions {
  readonly packageName: string;
  readonly runtimeEntryPoints?: readonly string[];
}

export function serviceKeyPrefixFromPackageName(packageName: string): string {
  const projectName = packageName.split("/").at(-1);
  if (projectName === undefined || projectName.length === 0) {
    throw new TypeError("packageName must contain a project name");
  }

  return "@" + projectName + "/";
}

export default function effect({ packageName, runtimeEntryPoints = [] }: NopeusEffectOptions) {
  return defineConfig({
    ...base,
    rules: {
      ...base.rules,
      "eslint/no-restricted-imports": ["error", effectV3RestrictedImportsOption],
      "nopeus/no-effect-v3-import-types": "error",
      "nopeus/no-module-level-mutable-state": "error",
      "nopeus/require-fetch-abort-signal": "error",
      "nopeus/no-effect-runners-in-library": ["error", { allowFiles: [...runtimeEntryPoints] }],
      "nopeus/no-fallible-effect-promise": "error",
      "nopeus/no-try-catch": "error",
      "nopeus/no-inline-live-layer": "error",
      "nopeus/no-unscoped-fork": "error",
      "nopeus/no-untyped-effect-errors": "error",
      "nopeus/prefer-effect-platform-services": "error",
      "nopeus/prefer-effect-void": "error",
      "nopeus/require-effect-construction-spacing": "error",
      "nopeus/require-effect-fn-name": "error",
      "nopeus/require-service-key-prefix": [
        "error",
        { prefix: serviceKeyPrefixFromPackageName(packageName) },
      ],
      "nopeus/require-effect-namespace": [
        "error",
        { prefix: serviceKeyPrefixFromPackageName(packageName) },
      ],
      "nopeus/require-service-constructor-names": "error",
    },
  });
}
