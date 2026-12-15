# Task graph

Keep one plan in conversation. Reuse settled decisions, existing tasks, and
evidence. Read relevant code, callers, and repository instructions. Use
[refine](../../refine/SKILL.md) for missing product decisions and
[design](../../design/SKILL.md) for shared contracts before splitting work.
Record the outcome, scope, constraints and rationale, labeled acceptance
examples, and how each will be observed. No ticket or planning file is required.

## Build bottom-up

1. Prepare existing code when necessary. Update affected callers together and
   prove existing behavior still works.
2. Establish contracts and schemas, then build through the actual layers
   (e.g. domain logic, persistence, API, UI). Split independent siblings
   within layers. Depend on integrated prerequisites, not task list order.
3. Verify each foundation at its own boundary and name its downstream consumers.
   Wire the layers together and verify the complete journeys across boundaries.

Use vertical slices when requested or genuinely independent. Keep flat work
such as unrelated fixes flat. Don't invent layers or split a coherent change
just to create parallelism.

Give each task a stable ID, outcome, scope, prerequisites with reasons, shared
resources or conflicts, acceptance examples, and completion evidence. Aim for
one independently reviewable commit including relevant tests and docs. Each
step must leave the branch working. Verification-only tasks need evidence
against a revision, not a commit. Check for cycles, missing dependencies,
overlapping writes, and gaps in feature coverage before presenting the plan.

## Show the plan

Show the technical approach, meaningful tradeoffs, validation plan, blockers,
and what can run together alongside a Mermaid flowchart. Use top-to-bottom
layers grouped in `subgraph`s and arrows from prerequisites to dependents.
Label nodes with stable IDs, short outcomes, status, and landed commit when
applicable. Show the overall outcome. Split large graphs into overview and
detail views. Derive status from evidence, not a separate tracking file.

| Marker | Status |
| --- | --- |
| ⬜ | Pending (identify ready work) |
| 🔵 | In progress or validating |
| 🟣 | In independent review |
| 🟡 | Awaiting human approval |
| 🟢 | Approved, awaiting integration |
| ✅ | Integrated, or verified for evidence-only work |
| 🔴 | Blocked (give reason and resume condition) |

Show the current graph at planning, material replanning, human blockers,
resume, completion, and on request. Keep routine task updates short, including
approval and unattended handoffs. For planning alone, stop here. For execution, use the
[implementation gates](implementation.md).
