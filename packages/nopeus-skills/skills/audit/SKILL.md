---
name: audit
description: >-
  Audit or simplify plans, code, and tests while preserving agreed outcomes.
  Use during planning, implementation, and review to judge complexity and
  which tests are necessary.
---

# Audit

**What could we remove and still deliver the same outcome?** Start from the
agreed journey, edge cases, and constraints. Apply [adhd](../adhd/SKILL.md).

Report findings for an audit or review. When asked to simplify, fix, or
implement, apply verified simplifications within the assignment. Take changes
to agreed behavior, architecture, contracts, or scope to [refine](../refine/SKILL.md).

## Think broadly, change narrowly

Challenge the plan and simplify as you work. Before review and after fixes,
read the current implementation and relevant callers beyond the latest diff.
Follow what the change made unnecessary. Use whichever questions fit:

- What would we never introduce if building this today? Could a whole mechanism go?
- Which code is unused, or wraps something without hiding a meaningful decision?
- Which facts, flags, or synchronization could disappear by deriving state?
- What does the repository, framework, or standard library already provide?
- Which parameters or options force callers to know private details?
- Which computation, I/O, or coordination can we avoid?

Try to disprove each meaningful removal. Trace what it protects through callers,
tests, and relevant framework behavior. Check public contracts, existing data,
errors, lifecycle, permissions, untrusted input, concurrency, and data integrity
as relevant. Count downstream tasks in the active graph as consumers.
Preserve intentional migration boundaries. If their purpose is unclear,
ask before removing them.

Keep anything whose safe removal is uncertain. Judge total complexity across
the affected system. Moving complexity or cutting lines alone earns nothing.
A clean audit can end with no edits.

## Test by risk

For new and existing tests in scope, ask: **What credible, meaningful failure
would escape without this test?** Read the assertions. Keep the smallest set
that protects observable behavior and contracts beyond what types and other
checks guarantee. Remove redundant or implementation-only assertions. Cite the
remaining protection or explain why none is needed. Add tests only for gaps
that put a meaningful outcome at risk.

Never assert styles or screenshots. Verify visual changes in the running app;
screenshots are for inspection and human review only. A mock recording a call
cannot establish what a customer saw or received.

After edits, verify affected outcomes and run required checks. Reuse valid
evidence for unaffected behavior. Report what got simpler, what still protects
the outcome, and any material uncertainty.
