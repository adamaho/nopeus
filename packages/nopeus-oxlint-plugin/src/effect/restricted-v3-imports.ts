export const effectV3RestrictedPaths = [
  {
    name: "@effect/platform",
    message:
      "Use Effect v4 consolidated modules from `effect` (for example `effect/unstable/httpapi` or `effect/unstable/http`).",
  },
  {
    name: "@effect/sql",
    message: "Use `effect/unstable/sql` and driver-specific `@effect/sql-*` packages in Effect v4.",
  },
  {
    name: "@effect/rpc",
    message: "Use `effect/unstable/rpc` in Effect v4.",
  },
  {
    name: "@effect/cluster",
    message: "Use `effect/unstable/cluster` in Effect v4.",
  },
] as const;

export const effectV3SubpathMessage =
  "Do not import v3 split Effect packages. Use consolidated `effect` module imports in v4.";

export const effectV3RestrictedImportsOption = {
  paths: effectV3RestrictedPaths.map(({ name, message }) => ({ name, message })),
  patterns: [
    {
      group: effectV3RestrictedPaths.map(({ name }) => `${name}/*`),
      message: effectV3SubpathMessage,
    },
  ],
};

export function effectV3RestrictedImportMessage(specifier: string): string | null {
  for (const entry of effectV3RestrictedPaths) {
    if (specifier === entry.name) return entry.message;
    if (specifier.startsWith(`${entry.name}/`)) return effectV3SubpathMessage;
  }
  return null;
}
