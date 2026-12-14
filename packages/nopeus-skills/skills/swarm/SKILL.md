---
name: swarm
description: >-
  Plan, execute, or resume parallel work. Use for task graphs, multi-agent
  investigation, design exploration, audits, reviews, or implementation from
  agreed intent through a verified PR. Can plan without executing.
---

# Swarm

Start from the requested outcome, constraints, and evidence of success.
Keep one lead responsible for assignments, synthesis, and human decisions.
Use [adhd](../adhd/SKILL.md). Load linked skills when needed using the skill
tool or their `SKILL.md`. No special command syntax is required.

## Match the request

- **Plan or update a graph:** use [graph](references/graph.md). Show it and
  stop unless execution was requested. No branch, edits, or tickets for planning.
- **Investigate, compare, or prototype:** define the question and what would
  settle it. Return supported conclusions or the requested experiment.
  Use [design](../design/SKILL.md) for structural choices.
- **Audit or review:** use [audit](../audit/SKILL.md) or
  [review](../review/SKILL.md) for the standard of evidence. Report findings;
  only fix when requested. A review-and-fix request alone doesn't authorize a PR.
- **Implement or resume:** follow [implementation](references/implementation.md).
  Start from existing decisions, a supplied graph, or agreed intent. Respect
  local-only scope. A complete implementation graph defaults to one PR to trunk.

## Divide and run

Reuse available context. Before dispatch, including scouting, confirm relevant
[models](references/models.md). If you can't yet divide the work confidently,
send read-only scouts to map independent unknowns, constraints, and dependencies.
Use their evidence to choose assignments. Skip scouting when the split is clear.

Divide by deliverable, area, perspective, hypothesis, or competing approach.
Combine these when useful. Independent lenses may examine the same evidence;
give concurrent writers isolated ownership. Don't manufacture parallel work
when one lookup settles the question. Preserve required independent review.

Prefer [Code Mode](references/codemode.md) for bounded parallel work. Use native
agents when unavailable or when workers must survive conversation turns.
Give each worker the relevant context, scope, exclusions, source revision,
question or outcome, checks, and expected evidence. Assume no shared history.

Launch all ready independent work within available capacity. Refill slots as
dependencies clear; don't make unrelated work wait for the slowest assignment.
Serialize actual conflicts. If necessary run sequentially with the agreed
models and independence. Preserve successful results when a sibling fails.

## Synthesize every run

The lead considers all worker findings, failures, contradictions, and limits.
Reconcile overlaps, trace claims to primary evidence, and verify consequential
claims before reporting them. Agreement alone isn't proof. Distinguish
observations from assumptions and say what missing coverage could change.

If uncertainty could change the decision, run a focused check, benchmark, or
authorized prototype with a clear success condition. Revise the conclusion
when measurements disagree. Stop when further checks won't change the answer.
Return the requested outcome, evidence, and unresolved gaps. Never present
partial work as complete.
