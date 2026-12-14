# When asked for an Android code walkthrough

Show actual changed UI-state types, screen inputs/callbacks, ViewModel actions,
navigation arguments, or repository signatures that matter to the change. Include
resource or manifest contracts when they define externally visible behavior.
Use concise excerpts; do not paste an entire screen.

Illustrative flow, not a mandatory component hierarchy:

```text
Receipt destination reads receiptId
  -> ReceiptViewModel(receiptId, repository)
       -> repository observes receipt data
       -> ReceiptUiState
  -> ReceiptScreen(state, onRetry, onDelete, onBack)
```

`ReceiptScreen` can be previewed or tested with state and callbacks without a live
database or navigation controller. Explain where state is collected and how
actions reach the state holder. For a change to screens or composables, show the
same structure as a component tree: each node tagged with what it owns, plus one
real usage of the main composition.

## Evidence and limits

Distinguish compilation, local unit tests, instrumented/UI tests, and manual
device or emulator checks. State the variant and device/API level when known and
relevant. Capture screenshots of each changed state from a device or emulator;
label a Compose preview capture as a preview. Do not treat a successful build or
Compose preview as proof of runtime, navigation, lifecycle, or accessibility
behavior. Call out unverified behavior
such as rotation, process recreation, permission denial, or offline handling only
where the change makes it material.
