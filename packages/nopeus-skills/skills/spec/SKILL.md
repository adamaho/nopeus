---
name: spec
description: >-
  Make agreed product behavior precise enough for another agent to implement
  and evaluate. Use when journeys, edge cases, or shared contracts need more
  detail than the refinement already provides.
---

# Spec

Keep one agreement. If [refine](../refine/SKILL.md) already settled the
outcome, examples, and evidence, reuse them without another spec pass.
Apply [adhd](../adhd/SKILL.md); don't make the human approve the same promise twice.

## What another agent needs

- **Outcome and scope:** who benefits, what changes, and what must stay true.
  Preserve agreed constraints, exclusions, and deferrals.
- **Acceptance and observation:** give each distinct scenario a short label.
  State the starting condition, action, and observable result, then the
  simplest credible way to check it. Include regressions, failure modes, and
  compatibility cases that matter for this change. A planned check isn't evidence yet.
- **Shared contracts:** pin down inputs, outputs, errors, or migration behavior
  when consumers must agree on them. Use [summarize](../summarize/SKILL.md)'s
  design guidance where it clarifies a constraint. Leave routine structure and
  implementation to the agent.

Inspect existing behavior before treating it as a requirement. If a material
choice remains, return it to `refine` in the same conversation. Honor requests
to pause or deliver a draft; identify any decision that still blocks work.

## Handoff

Use [audit](../audit/SKILL.md) to check whether the same outcome needs less work.
Return the agreed examples and readiness in chat. If the human requests a
persistent spec, record that same agreement in the requested place. [Graph](../graph/SKILL.md)
owns task order and dependencies; workers and reviewers reuse the scenario
labels and observations. A spec doesn't authorize implementation or integration.
