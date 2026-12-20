import { defineConfig, type UserConfig } from "tsdown";

export function defineTsdownConfig(options: UserConfig): UserConfig {
  return defineConfig({
    format: "esm",
    dts: true,
    outDir: "dist",
    sourcemap: true,
    ...options,
  });
}
