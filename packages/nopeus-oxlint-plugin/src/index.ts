import { eslintCompatPlugin } from "@oxlint/plugins";

import { noEffectRunnersInLibraryRule } from "./effect/rules/no-effect-runners-in-library.ts";
import { noEffectV3ImportTypesRule } from "./effect/rules/no-effect-v3-import-types.ts";
import { noEntryImportsRule } from "./effect/rules/no-entry-imports.ts";
import { noFallibleEffectPromiseRule } from "./effect/rules/no-fallible-effect-promise.ts";
import { noInlineLiveLayerRule } from "./effect/rules/no-inline-live-layer.ts";
import { noModuleLevelMutableStateRule } from "./effect/rules/no-module-level-mutable-state.ts";
import { noNodeImportsRule } from "./effect/rules/no-node-imports.ts";
import { noTryCatchRule } from "./effect/rules/no-try-catch.ts";
import { noUnscopedForkRule } from "./effect/rules/no-unscoped-fork.ts";
import { noUntypedEffectErrorsRule } from "./effect/rules/no-untyped-effect-errors.ts";
import { preferEffectPlatformServicesRule } from "./effect/rules/prefer-effect-platform-services.ts";
import { preferEffectVoidRule } from "./effect/rules/prefer-effect-void.ts";
import { requireEffectConstructionSpacingRule } from "./effect/rules/require-effect-construction-spacing.ts";
import { requireEffectFnNameRule } from "./effect/rules/require-effect-fn-name.ts";
import { requireEffectNamespaceRule } from "./effect/rules/require-effect-namespace.ts";
import { requireFetchAbortSignalRule } from "./effect/rules/require-fetch-abort-signal.ts";
import { requireServiceConstructorNamesRule } from "./effect/rules/require-service-constructor-names.ts";
import { requireServiceKeyPrefixRule } from "./effect/rules/require-service-key-prefix.ts";
import { noCommentsRule } from "./rules/no-comments.ts";
import { noConditionalEmptyObjectSpreadRule } from "./rules/no-conditional-empty-object-spread.ts";
import { noCrossPackageInternalsRule } from "./rules/no-cross-package-internals.ts";
import { noExportAssignmentRule } from "./rules/no-export-assignment.ts";
import { noKnownValueWideningRule } from "./rules/no-known-value-widening.ts";
import { noModuleMockingRule } from "./rules/no-module-mocking.ts";
import { noObjectParametersRule } from "./rules/no-object-parameters.ts";
import { noReflectApplyRule } from "./rules/no-reflect-apply.ts";
import { noReflectGetRule } from "./rules/no-reflect-get.ts";
import { noRelativeParentImportTypesRule } from "./rules/no-relative-parent-import-types.ts";
import { noRuntimeTypeofRule } from "./rules/no-runtime-typeof.ts";
import { noTestImportsRule } from "./rules/no-test-imports.ts";
import { noTypeAssertionsRule } from "./rules/no-type-assertions.ts";
import { noUnknownReturnsRule } from "./rules/no-unknown-returns.ts";
import { noUnknownTypeAliasesRule } from "./rules/no-unknown-type-aliases.ts";
import { noUnsafeDictionaryTypeRule } from "./rules/no-unsafe-dictionary-type.ts";
import { requireTestLocationRule } from "./rules/require-test-location.ts";

const nopeusPlugin = eslintCompatPlugin({
  meta: { name: "nopeus" },
  rules: {
    "no-export-assignment": noExportAssignmentRule,
    "no-cross-package-internals": noCrossPackageInternalsRule,
    "no-test-imports": noTestImportsRule,
    "require-test-location": requireTestLocationRule,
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
