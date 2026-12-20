import { eslintCompatPlugin } from "@oxlint/plugins";

import { noEffectRunnersInLibraryRule } from "#src/effect/rules/no-effect-runners-in-library.ts";
import { noEffectV3ImportTypesRule } from "#src/effect/rules/no-effect-v3-import-types.ts";
import { noEntryImportsRule } from "#src/effect/rules/no-entry-imports.ts";
import { noFallibleEffectPromiseRule } from "#src/effect/rules/no-fallible-effect-promise.ts";
import { noInlineLiveLayerRule } from "#src/effect/rules/no-inline-live-layer.ts";
import { noModuleLevelMutableStateRule } from "#src/effect/rules/no-module-level-mutable-state.ts";
import { noNodeImportsRule } from "#src/effect/rules/no-node-imports.ts";
import { noTryCatchRule } from "#src/effect/rules/no-try-catch.ts";
import { noUnscopedForkRule } from "#src/effect/rules/no-unscoped-fork.ts";
import { noUntypedEffectErrorsRule } from "#src/effect/rules/no-untyped-effect-errors.ts";
import { preferEffectPlatformServicesRule } from "#src/effect/rules/prefer-effect-platform-services.ts";
import { preferEffectVoidRule } from "#src/effect/rules/prefer-effect-void.ts";
import { requireEffectConstructionSpacingRule } from "#src/effect/rules/require-effect-construction-spacing.ts";
import { requireEffectFnNameRule } from "#src/effect/rules/require-effect-fn-name.ts";
import { requireEffectNamespaceRule } from "#src/effect/rules/require-effect-namespace.ts";
import { requireFetchAbortSignalRule } from "#src/effect/rules/require-fetch-abort-signal.ts";
import { requireServiceConstructorNamesRule } from "#src/effect/rules/require-service-constructor-names.ts";
import { requireServiceKeyPrefixRule } from "#src/effect/rules/require-service-key-prefix.ts";
import { noCommentsRule } from "#src/rules/no-comments.ts";
import { noConditionalEmptyObjectSpreadRule } from "#src/rules/no-conditional-empty-object-spread.ts";
import { noCrossPackageInternalsRule } from "#src/rules/no-cross-package-internals.ts";
import { noExportAssignmentRule } from "#src/rules/no-export-assignment.ts";
import { noKnownValueWideningRule } from "#src/rules/no-known-value-widening.ts";
import { noModuleMockingRule } from "#src/rules/no-module-mocking.ts";
import { noObjectParametersRule } from "#src/rules/no-object-parameters.ts";
import { noReflectApplyRule } from "#src/rules/no-reflect-apply.ts";
import { noReflectGetRule } from "#src/rules/no-reflect-get.ts";
import { noRelativeImportsRule } from "#src/rules/no-relative-imports.ts";
import { noRelativeParentImportTypesRule } from "#src/rules/no-relative-parent-import-types.ts";
import { noRuntimeTypeofRule } from "#src/rules/no-runtime-typeof.ts";
import { noTestImportsRule } from "#src/rules/no-test-imports.ts";
import { noTypeAssertionsRule } from "#src/rules/no-type-assertions.ts";
import { noUnknownReturnsRule } from "#src/rules/no-unknown-returns.ts";
import { noUnknownTypeAliasesRule } from "#src/rules/no-unknown-type-aliases.ts";
import { noUnsafeDictionaryTypeRule } from "#src/rules/no-unsafe-dictionary-type.ts";
import { requireTestLocationRule } from "#src/rules/require-test-location.ts";
import { workspaceBoundariesRule } from "#src/rules/workspace-boundaries.ts";

const nopeusPlugin = eslintCompatPlugin({
  meta: { name: "nopeus" },
  rules: {
    "no-export-assignment": noExportAssignmentRule,
    "no-cross-package-internals": noCrossPackageInternalsRule,
    "no-test-imports": noTestImportsRule,
    "require-test-location": requireTestLocationRule,
    "workspace-boundaries": workspaceBoundariesRule,
    "no-effect-runners-in-library": noEffectRunnersInLibraryRule,
    "no-effect-v3-import-types": noEffectV3ImportTypesRule,
    "no-entry-imports": noEntryImportsRule,
    "no-fallible-effect-promise": noFallibleEffectPromiseRule,
    "no-try-catch": noTryCatchRule,
    "no-inline-live-layer": noInlineLiveLayerRule,
    "no-module-level-mutable-state": noModuleLevelMutableStateRule,
    "no-node-imports": noNodeImportsRule,
    "require-fetch-abort-signal": requireFetchAbortSignalRule,
    "no-unscoped-fork": noUnscopedForkRule,
    "no-untyped-effect-errors": noUntypedEffectErrorsRule,
    "no-comments": noCommentsRule,
    "no-conditional-empty-object-spread": noConditionalEmptyObjectSpreadRule,
    "no-known-value-widening": noKnownValueWideningRule,
    "no-module-mocking": noModuleMockingRule,
    "no-object-parameters": noObjectParametersRule,
    "no-reflect-apply": noReflectApplyRule,
    "no-reflect-get": noReflectGetRule,
    "no-relative-imports": noRelativeImportsRule,
    "no-relative-parent-import-types": noRelativeParentImportTypesRule,
    "no-runtime-typeof": noRuntimeTypeofRule,
    "no-type-assertions": noTypeAssertionsRule,
    "no-unsafe-dictionary-type": noUnsafeDictionaryTypeRule,
    "no-unknown-returns": noUnknownReturnsRule,
    "no-unknown-type-aliases": noUnknownTypeAliasesRule,
    "prefer-effect-platform-services": preferEffectPlatformServicesRule,
    "prefer-effect-void": preferEffectVoidRule,
    "require-effect-fn-name": requireEffectFnNameRule,
    "require-effect-namespace": requireEffectNamespaceRule,
    "require-effect-construction-spacing": requireEffectConstructionSpacingRule,
    "require-service-key-prefix": requireServiceKeyPrefixRule,
    "require-service-constructor-names": requireServiceConstructorNamesRule,
  },
});

export default nopeusPlugin;
