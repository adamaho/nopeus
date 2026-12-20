import { RuleTester } from "oxlint/plugins-dev";

import { noInlineLiveLayerRule } from "#src/effect/rules/no-inline-live-layer.ts";

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });

tester.run("nopeus/no-inline-live-layer", noInlineLiveLayerRule, {
  valid: [
    'import { Effect, Layer } from "effect"; const live = Layer.effect(Service, make); program.pipe(Effect.provide(live));',
    'import { Effect, Layer } from "effect"; program.pipe(Effect.provide(Layer.succeed(Service, testService)));',
    'import { Effect, Layer } from "effect"; program.pipe(Effect.provide(Layer.succeed(Service)(testService)));',
    'import { Effect, Layer } from "effect"; program.pipe(Effect.provide([live, Layer.succeed(Service)(testService)]));',
    'import { Effect, Layer } from "effect"; Effect.provide(program, Layer.provide([live])(baseLayer));',
    "const Layer = { effect() { return () => {}; } }; const Effect = { provide() {} }; Effect.provide(Layer.effect(Service, make)); Effect.provide(Layer.effect(Service)(make));",
  ],
  invalid: [
    {
      code: 'import { Effect, Layer } from "effect"; program.pipe(Effect.provide(Layer.effect(Service, make)));',
      errors: [{ messageId: "extractLayer" }],
    },
    {
      code: 'import { Effect, Layer } from "effect"; program.pipe(Effect.provide(Layer.effect(Service)(make)));',
      errors: [{ messageId: "extractLayer" }],
    },
    {
      code: 'import { Effect, Layer } from "effect"; Effect.provide(program, Layer.sync(Service)(make));',
      errors: [{ messageId: "extractLayer" }],
    },
    {
      code: 'import { Effect, Layer } from "effect"; Effect.provide(Layer.effect(Service)(make))(program);',
      errors: [{ messageId: "extractLayer" }],
    },
    {
      code: 'import { Effect, Layer } from "effect"; program.pipe(Effect.provide([Layer.effect(Service, make)]));',
      errors: [{ messageId: "extractLayer" }],
    },
    {
      code: 'import { Effect, Layer } from "effect"; Effect.provide(program, [live, Layer.effect(Service)(make)], { local: true });',
      errors: [{ messageId: "extractLayer" }],
    },
    {
      code: 'import { Effect, Layer } from "effect"; Effect.provide(program, [live, ...[Layer.sync(Service)(make)]]);',
      errors: [{ messageId: "extractLayer" }],
    },
    {
      code: `import { Effect, Layer } from "effect";
             Effect.provide(program, Layer.merge(baseLayer, [Layer.effect(Service, make)]));
             Effect.provide(program, baseLayer.pipe(Layer.provide([Layer.effect(Service)(make)])));
             Effect.provide(program, Layer.provide(Layer.effect(Service, make))(baseLayer));
             Effect.provide(program, Layer.provide([Layer.sync(Service)(make)])(baseLayer));`,
      errors: [
        { messageId: "extractLayer" },
        { messageId: "extractLayer" },
        { messageId: "extractLayer" },
        { messageId: "extractLayer" },
      ],
    },
    {
      code: 'import { Effect, Layer, pipe } from "effect"; Effect.provide(program, makeLayer.pipe(Layer.unwrap)); Effect.provide(program, pipe(makeContext, Layer.effectContext));',
      errors: [{ messageId: "extractLayer" }, { messageId: "extractLayer" }],
    },
    {
      code: 'import * as Effect from "effect/Effect"; import * as Layer from "effect/Layer"; Effect.provide(program, Layer.unwrap(makeLayer));',
      errors: [{ messageId: "extractLayer" }],
    },
    {
      code: 'import { provide } from "effect/Effect"; import { effect as layerEffect } from "effect/Layer"; provide(layerEffect(Service)(make));',
      errors: [{ messageId: "extractLayer" }],
    },
    {
      code: `import { Effect, Layer } from "effect";
             Effect.provide(program, Layer.effectContext(makeContext));
             Effect.provide(program, Layer.syncContext(makeContext));
             Effect.provide(program, Layer.effectDiscard(initialize));
             Effect.provide(program, Layer.merge(Layer.effect(Service, make), Layer.empty));`,
      errors: [
        { messageId: "extractLayer" },
        { messageId: "extractLayer" },
        { messageId: "extractLayer" },
        { messageId: "extractLayer" },
      ],
    },
  ],
});
