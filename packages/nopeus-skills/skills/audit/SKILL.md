---
name: audit
description: >-
  Find the simplest plan or implementation that keeps the agreed product
  promises. Use to simplify specs, changes, or tests, including during spec
  and orchestrate.
---

# Audit

**What could we remove and still deliver the same outcome?** Start from the
agreed journey, edge cases, and constraints. Apply [adhd](../adhd/SKILL.md).

- **Scope and structure:** look for existing capabilities that already deliver
  the result. For each proposed option, abstraction, dependency, or fallback,
  ask which current need it serves. Trim what adds no behavior or useful
  boundary, except planned foundation building blocks whose consumers live in
  downstream tasks of the active graph. Fewer lines alone aren't a benefit.
- **Guarantees:** before removing a guard, field, or layer, trace what it
  protects. Keep defenses for untrusted input, permissions, realistic failures,
  concurrency, and data integrity. Check compatibility with existing data and
  callers; a simpler model is useful if it still represents the required states.
- **Evidence:** read what existing checks actually assert. Reuse the cheapest
  check that would catch the relevant failure. Remove a new test only if it
  adds no distinct protection; cite the remaining coverage or explain why the
  assertion protects no promise. A unit test may be exactly right. A mock
  asserting a call cannot establish what a customer saw or received.

Apply clear simplifications within the assignment; in a review-only role,
report them instead. Escalate changes to the promise or an explicit constraint
to [refine](../refine/SKILL.md). After edits, verify the affected outcomes and
run required checks. Reuse current evidence for unaffected behavior.

Report what got simpler, which guarantee and evidence remain, and any unresolved
gap. If removing something would weaken a real guarantee, leave it and finish.
