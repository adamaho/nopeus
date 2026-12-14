---
name: design
description: >-
  Design APIs, modules, and shared contracts from real consumer needs. Use
  when planning or evaluating technical direction, making structural decisions
  during implementation, or writing a requested specification.
---

# Design

**Start with the consumer, always.** What must they accomplish, and how will
we observe success? Reuse the agreed outcome, examples, and constraints.
Use [refine](../refine/SKILL.md) for missing product decisions and
[adhd](../adhd/SKILL.md) throughout.

## Work backwards from use

Read real callers. Before sketching types or layers, walk through a concrete
interaction with realistic inputs and results, including meaningful failures.
For a new boundary, show how a caller would use it. Label proposals as such.
Check what a retry, timeout, or cancellation means when it affects the outcome.

Understand why the current architecture exists. Inspect repository guidance,
prior decisions, and dependencies. A seemingly redundant adapter may let
features migrate off a framework incrementally. Ask when the rationale matters
and is unclear. Before departing from established architecture, explain the
evidence, tradeoffs, and migration cost and get the human's agreement.

Follow the repository's conventions. Keep related code local until sharing
serves a concrete need.

## Challenge the shape

Use the questions that matter, not a checklist:

- Who owns each fact? Derive current values; preserve historical facts.
- Can a complex decision be expressed independently of I/O, leaving simple
  glue alone?
- Can the model exclude invalid combinations? Parse untrusted values at the
  boundary so internal callers can rely on them.
- Can a single owner set the desired state? Where writers contribute
  independently, avoid overwriting their work and account for retries.
- Can independent choices vary without multiplying methods or flags?
- What decision does this boundary hide? If it changed, which callers would
  have to change too?

Apply [audit](../audit/SKILL.md) before settling the proposal. Reuse what works.
Sometimes no new boundary is needed.

## Agree on direction, leave room to implement

Before splitting work, settle only what others must rely on: ownership,
shared invariants, inputs, outputs, errors, compatibility, and migration
behavior. Leave local choices to workers within those constraints.
For consequential unresolved choices, investigate first, recommend a direction,
and ask one question at a time. Reuse decisions already made.

Show the approach and meaningful tradeoffs alongside the task graph for a
single planning checkpoint. Pass constraints and their rationale to workers
and reviewers. Surface material deviations before affected work proceeds.

For standalone design, work through examples together and finish with a short
agreement in chat. Use diagrams or call sites when they clarify a decision.
Design alone does not authorize implementation.

Only write a specification when requested. Combine the agreed outcome, scope,
constraints, and exclusions with the necessary technical decisions. For each
distinct scenario, include a stable label, starting condition, action, observable
result, and how to check it. Distinguish planned checks from evidence. Mark
unresolved decisions and keep the spec a draft until settled.
