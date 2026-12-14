---
name: graph
description: >-
  Plan and maintain a software change as a graph of tasks with dependencies,
  shared intent, and completion evidence. Use when asked to turn agreed intent
  or an existing spec into work for agents, identify parallel tasks, or update
  a plan after discoveries. This skill plans work; it does not execute it.
---

# Graph

Create a task graph that fresh agents can implement and reviewers can
verify. Plan small changes that each merge into one feature branch after human
review; the finished branch reaches trunk through a single PR. Tickets and a
separate spec document are optional.
Apply [adhd](../adhd/SKILL.md) throughout.

## Ground the plan

Read agreed intent, any existing spec, relevant code, and repository instructions.
Identify the actual trunk branch, existing behavior, shared contracts, acceptance
examples, and required checks. Reuse settled decisions and existing tasks.
Use [design](../design/SKILL.md) to settle shared boundaries before dividing
work. Carry relevant architectural constraints and their rationale into tasks.
Use [refine](../refine/SKILL.md) for unanswered questions affecting behavior,
architecture, contracts, or scope. Block affected tasks and dependents until those
decisions are resolved; independent work can remain ready.

## Build the graph in context

Keep the authoritative graph in the orchestrator's working context and present
it in the conversation. Do not create planning files, repository artifacts, or a
separate storage system. No spec document is required; use agreed intent and any
existing context supplied by the user.

Maintain shared intent once: overall outcome, scope, trunk branch, feature
branch, constraints,
contracts, and labeled feature acceptance examples. Break the outcome into small,
independently reviewable tasks. Include the relevant shared intent in each worker
handoff rather than assuming workers inherit the conversation.

For each task, record:

- **ID, layer, and outcome:** stable identifier, stage or layer label (such as
  Prep, Contracts/Schema, Core Logic, API, or UI/Wiring), and concrete
  contribution.
- **Scope:** affected components, exclusions, and relevant code references.
- **Context:** task-specific requirements and relevant shared intent and contracts
  sufficient for an agent starting without conversation history.
- **Prerequisites:** task IDs and why each must integrate before this task starts.
- **Coordination:** shared files, schemas, resources, or contracts that constrain
  parallel work, including any required serialization.
- **Acceptance and evidence:** checks at the task's own boundary, relevant
  repository checks, and which feature acceptance examples this task covers—or
  which planned downstream task(s) consume it when it is a prep or lower-layer
  building block.
- **Execution record:** status, worker and checkout when assigned, planning and
  feature-branch revisions used, blockers, validation and review evidence, human
  approval,
  and the integrated commit when available.

Keep records proportional to the task; leave unobserved evidence explicitly
pending. The orchestrator owns task status and derives summaries from the graph.

Prepare enough context for `orchestrate` to craft each worker prompt: task ID and
scope, relevant requirements and contracts, integrated prerequisites, acceptance
criteria, required checks, checkout and feature-branch revision, and reporting
expectations.
Include necessary information directly; use code references as supporting evidence,
not as a substitute for instructions. This skill plans handoffs without dispatching
workers.

## Plan bottom-up by default

Decompose work bottom-up by default rather than into thin vertical slices:

- **Prep first:** when existing code or contracts need to change to make room for
  the feature, schedule preparatory refactor tasks first and update all existing
  callers in the same task so the codebase stays consistent and green before new
  feature layers begin.
- **Technical layers going up:** build the new feature cleanly layer by layer
  (for example: contracts/schema → core logic → API/integration → UI/wiring),
  stacking each layer on the integrated layer below until the top wiring task(s)
  connect everything into the finished feature.
- **Strict order between layers, parallel within a layer:** upper layers wait
  until their prerequisite lower-layer tasks integrate into the feature branch.
  When a single layer is too large for one coherent commit or has independent
  parts (such as separate modules, services, or components), split it
  horizontally within that layer so sibling tasks stay small and can run in
  parallel once the layer below lands. Every integrated commit must still leave
  the feature branch working.
- **Verify each layer at its own boundary:** prep tasks prove existing callers
  are updated and existing behavior still works with no regressions; lower-layer
  tasks prove their own contract and behavior at that layer's boundary (such as
  unit, contract, or integration checks) and name the planned downstream task(s)
  that will consume new building blocks so unwired foundation code is not
  treated as dead code; top wiring tasks and combined verification prove the
  end-to-end feature acceptance examples across the full stack.

Depart from bottom-up only when the human explicitly asks for thin vertical
slices or another breakdown, or when the work is genuinely flat and has no real
layers (such as independent bug fixes—keep those parallel instead of inventing
artificial layers).

## Define small changes on a feature branch

Every graph is built on one feature branch, created from trunk before the first
task starts. Tasks merge into it one at a time, and trunk sees the feature only
through the final PR. That keeps unfinished work off trunk while each step still
gets its own review.

Make each implementation task suitable for one final commit on the feature
branch. Include its relevant tests and documentation. Workers may use any number of checkpoint
commits; execution consolidates them into the proposed task commit before human
review. Split work that cannot be coherently reviewed and integrated this way.

Each integrated change must leave the feature branch working while the larger
feature may be unfinished, so later tasks build on a sound base and any task can
be reviewed in isolation. Record compatibility, exposure, migration, and recovery
requirements for the feature as it will land on trunk. Use feature flags or
staged compatible changes when the finished feature needs them, not to hide
unfinished tasks; the branch already does that.

Include feature-level integration and acceptance verification. A verification-only
task need not manufacture a code commit; record its evidence against the revisions
it checked. Later corrections to integrated code become new tasks and commits on
the feature branch, without rewriting its history.

## Express dependencies and parallelism

Use prerequisite IDs in the graph as the authoritative dependency edges. Remove
cycles by revising task boundaries or resolving contracts. Preserve stable IDs
when splitting or replacing tasks and record the replacement mapping.

A task is ready only when its prerequisites are verified integrated into the
feature branch,
its required decisions are settled, and its resources are available. Written code,
passing checks, or human approval alone do not satisfy an integration dependency.

Plan for all ready, independent tasks—such as sibling tasks within the same
layer or genuinely unrelated work—to run concurrently once their prerequisites
integrate. Do not impose an arbitrary worker limit or serialize unrelated tasks,
and do not parallelize upper layers ahead of the lower layers they build on.
Execution may launch as many workers and independent reviewers as useful within
available tool, environment, and user limits. Account for shared resources and
semantic conflicts, not just file overlap; record the reason when work must be
sequential.

Require isolated checkouts for parallel workers, such as detached worktrees;
named task branches are not required. Workers start from the current feature
branch. The orchestrator owns shared planning updates and serializes integration
into the feature branch. Workers report discoveries instead of
independently changing shared contracts or overwriting graph status.

## Define review and completion gates

Record the planned lifecycle:

`blocked` → `ready` → `implementing` → `validating` → `awaiting-human-review`
→ `approved` → `integrated`

Allow returns to earlier states for repairs or stale evidence. Record the reason
and resume point for blocked work. Verification-only tasks finish as `verified`
after their required checks and review, without pretending code was integrated.

Before each implementation task integrates, require:

- Layer-appropriate evidence (caller regression checks for prep, boundary and
  contract checks for lower layers, end-to-end acceptance for wiring and
  combined checks) and repository checks covering the proposed change.
- Independent agent correctness review, including relevant regressions.
- A human-facing approval brief produced with [summarize](../summarize/SKILL.md)
  (including the concrete diff or commit and current Mermaid graph state).
- Explicit human approval of that change before it reaches the feature branch,
  unless the human asked for an unattended run. Then the task moves from
  `validating` to `integrated`, and the final PR is the approval.

Tie approval and evidence to the proposed revision and the feature-branch
revision it was compared with. Before integration, execution reconciles with the
current feature branch and refreshes affected
validation and independent review. Material changes to the reviewed change or its
relevant context require renewed human review. Never treat planning approval as
permission to integrate code, or bypass repository protections.

Mark a task integrated only after verifying the feature-branch update succeeded.
Unblock
its dependents from that evidence. Completed implementation tasks alone do not
prove the feature outcome: require combined acceptance and integration evidence,
independent review, and a human-facing outcome review as the feature comes together.
When every task is integrated and the combined outcome is verified, the feature
branch goes to trunk through one PR. Per-task approval does not replace review of
that PR, and nothing in this workflow merges it.

## Maintain the plan during implementation

Have workers report discoveries with affected task IDs and supporting evidence.
The orchestrator resolves routine implementation adjustments within agreed scope;
use `refine` and obtain needed human decisions for changes to agreed behavior,
architecture, contracts, or scope before affected work continues.

Update authoritative shared context, affected tasks, dependencies, and acceptance
coverage together. Record what changed and why. Notify active workers of the
changed planning revision and whether to continue, reconcile, or pause. Send
revised task instructions explicitly; updating the orchestrator's context alone
does not update a worker. Require workers to acknowledge and reconcile relevant
updates before integration.

Invalidate affected validation or approval when its basis changes. Reopen
unintegrated tasks as needed; create follow-up tasks for changes to landed work.
On resume, reconcile available conversation context with actual checkout,
feature branch, trunk, and review evidence. If intent, dependencies, or approval evidence is missing,
recover it or ask for what is needed before affected work continues; do not assume
context survived or invent prior approval. Keep unaffected work progressing.

## Visualize and deliver

Present a flowchart in the conversation, showing stable task IDs, short outcomes,
prerequisite-to-dependent arrows, and the overall feature outcome. Explain arrow
direction. Use Mermaid where supported; for layered bottom-up graphs, order the
chart top-to-bottom from prep through each layer to the feature outcome and
group each stage/layer in a labeled `subgraph` so sibling parallel tasks appear
together inside their layer. Split large graphs into an overview and detail
charts. Derive the chart from task dependencies rather than making it a second
authority. Check acceptance coverage across the full stack, including combined
behavior.

Create tickets only when requested, using [create-ticket](../create-ticket/SKILL.md)
to publish the requested graph context; tickets are not a prerequisite for planning
or execution. The final PR from the feature branch is part of the workflow and is
opened through [create-pr](../create-pr/SKILL.md) during execution.

Return the graph with the proposed approach, meaningful tradeoffs, validation
plan, ready work, parallelism constraints, and unresolved blockers
in the conversation. This skill prepares tasks and execution requirements;
it does not launch workers, implement tasks, perform reviews, create tickets or
PRs, or integrate changes.
