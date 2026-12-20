import { RuleTester } from "oxlint/plugins-dev";

import {
  effectV3RestrictedPaths,
  effectV3SubpathMessage,
} from "#src/effect/restricted-v3-imports.ts";
import { noEffectV3ImportTypesRule } from "#src/effect/rules/no-effect-v3-import-types.ts";

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });
const messageByPackage = new Map<string, string>(
  effectV3RestrictedPaths.map(({ name, message }) => [name, message]),
);

tester.run("nopeus/no-effect-v3-import-types", noEffectV3ImportTypesRule, {
  valid: [
    'type Core = typeof import("effect");',
    'type EffectValue = import("effect/Effect").Effect<string>;',
    'type Http = typeof import("effect/http");',
    'type HttpApi = import("effect/http-api").HttpApi;',
    'type Sql = typeof import("effect/sql");',
    'type Rpc = import("effect/rpc").Rpc;',
    'type Cluster = typeof import("effect/cluster");',
    'type NodePlatform = typeof import("@effect/platform-node");',
    'type NodeServer = import("@effect/platform-node/NodeHttpServer").NodeHttpServer;',
    'type PgDriver = typeof import("@effect/sql-pg");',
    'type SqliteDriver = import("@effect/sql-sqlite-node").SqliteClient;',
    'type Vitest = typeof import("@effect/vitest");',
    'type Otel = import("@effect/opentelemetry").NodeSdk;',
    'type Local = typeof import("./local.ts");',
    'type Alias = import("#src/shared.ts").Shared;',
    'import { HttpClient } from "@effect/platform"; export { HttpClient };',
    'import type { HttpClient } from "@effect/platform/HttpClient"; export type { HttpClient };',
    'export { SqlClient } from "@effect/sql";',
    'export * from "@effect/rpc";',
    'export const loaded = import("@effect/cluster");',
  ],
  invalid: [
    {
      code: 'type Platform = typeof import("@effect/platform");',
      errors: [
        {
          messageId: "restrictedImportType",
          data: { message: messageByPackage.get("@effect/platform") ?? "" },
        },
      ],
    },
    {
      code: 'type Client = import("@effect/platform").HttpClient;',
      errors: [
        {
          messageId: "restrictedImportType",
          data: { message: messageByPackage.get("@effect/platform") ?? "" },
        },
      ],
    },
    {
      code: 'type HttpClientModule = typeof import("@effect/platform/HttpClient");',
      errors: [
        {
          messageId: "restrictedImportType",
          data: { message: effectV3SubpathMessage },
        },
      ],
    },
    {
      code: 'type NestedSubpath = import("@effect/platform/Http/Client").HttpClient;',
      errors: [
        {
          messageId: "restrictedImportType",
          data: { message: effectV3SubpathMessage },
        },
      ],
    },
    {
      code: 'type Sql = typeof import("@effect/sql");',
      errors: [
        {
          messageId: "restrictedImportType",
          data: { message: messageByPackage.get("@effect/sql") ?? "" },
        },
      ],
    },
    {
      code: 'type SqlClient = import("@effect/sql/SqlClient").SqlClient;',
      errors: [
        {
          messageId: "restrictedImportType",
          data: { message: effectV3SubpathMessage },
        },
      ],
    },
    {
      code: 'type Rpc = typeof import("@effect/rpc");',
      errors: [
        {
          messageId: "restrictedImportType",
          data: { message: messageByPackage.get("@effect/rpc") ?? "" },
        },
      ],
    },
    {
      code: 'type RpcSub = import("@effect/rpc/Rpc").Rpc;',
      errors: [
        {
          messageId: "restrictedImportType",
          data: { message: effectV3SubpathMessage },
        },
      ],
    },
    {
      code: 'type Cluster = typeof import("@effect/cluster");',
      errors: [
        {
          messageId: "restrictedImportType",
          data: { message: messageByPackage.get("@effect/cluster") ?? "" },
        },
      ],
    },
    {
      code: 'type Entity = import("@effect/cluster/Entity").Entity;',
      errors: [
        {
          messageId: "restrictedImportType",
          data: { message: effectV3SubpathMessage },
        },
      ],
    },
    {
      code: 'type WithAttributes = typeof import("@effect/platform", { with: { "resolution-mode": "import" } });',
      errors: [
        {
          messageId: "restrictedImportType",
          data: { message: messageByPackage.get("@effect/platform") ?? "" },
        },
      ],
    },
    {
      code: 'export type Handler = (client: import("@effect/platform/HttpClient").HttpClient) => typeof import("@effect/sql");',
      errors: [
        {
          messageId: "restrictedImportType",
          data: { message: effectV3SubpathMessage },
        },
        {
          messageId: "restrictedImportType",
          data: { message: messageByPackage.get("@effect/sql") ?? "" },
        },
      ],
    },
  ],
});
