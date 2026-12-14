# Deliver an implementation

Respect explicit limits, repository protections, and unrelated work. An
implementation graph authorizes isolated work, local commits, validation,
independent review, and one final PR unless the human limits delivery. Keep
local-only work local. Create [tickets](../../create-ticket/SKILL.md) only on
request. Never merge to trunk, deploy, or release as part of swarm.

## Establish the checkpoint

Verify existing work and use the [graph](graph.md) for multi-task work.
Before implementation, show the proposed direction and graph together and
wait for approval unless already approved or explicitly unattended. A simple
single task needs no separate graph checkpoint. Plan approval isn't approval
of future code.

Default to explicit approval of each concrete change before integration.
Honor requests to group approvals by layer, review selected milestones, or
run unattended. For a group, show each proposed revision and its evidence
together before integrating any of them. Make dependencies separate checkpoints
when they must land first. Clarify ambiguous instructions. Changes in cadence
apply to unintegrated work; silence never changes the agreement.

## Assign and verify

Identify current trunk and its revision. Create one feature branch from it
using repository conventions, or reuse the designated branch. Never commit
task work to trunk. Dispatch only when decisions are settled, prerequisites
are verified integrated or verified for evidence-only tasks, and resources
are available. Give each worker an isolated checkout of the current feature
revision. Serialize conflicts over shared resources, including test environments.

Include the task ID, plan revision, checkout, base commit, relevant callers,
contracts, [design](../../design/SKILL.md) constraints and reasons, exclusions,
acceptance examples, and required checks. Have workers apply
[audit](../../audit/SKILL.md), validate at the task boundary, and return commits,
evidence, discoveries, and a [summarize](../../summarize/SKILL.md) handoff.
Only the lead changes the graph, requests approval, or integrates work.

Consolidate worker checkpoints into one proposed commit. As coordinator, load
[review](../../review/SKILL.md) and run its [review-and-fix loop](../../review/references/loop.md)
for each task. Supply the exact base and proposed revision, agreed outcomes,
and validation evidence. Reviewers inspect the actual change. Keep corrections
in the proposed commit and verify the final revision. Missing independent
review, failed checks, unresolved blockers, or unverified required outcomes
prevent integration, even when unattended.

## Integrate serially

1. Refresh the worker handoff against the proposed change. Use
   [summarize](../../summarize/SKILL.md) to deliver the task brief in chat
   before integration, including review issues and the current graph. Obtain
   approval at the agreed cadence. Keep independent work moving while waiting.
   Send feedback through the correction loop.
2. For explicitly unattended work, still give the brief but skip the wait.
   Record declined Warnings as `Known issue` for human review at the PR.
   Never infer permission to change behavior, architecture, scope, or contracts.
3. Reconcile each proposal against the latest feature head. Refresh affected
   checks and independent review. Material changes to the proposal or its
   context require a refreshed brief and renewed applicable approval. For
   equivalent diffs with unaffected context, record the revision mapping.
4. Integrate one commit at a time. If the head advances, reconcile again.
   Verify the update and record the landed commit before releasing dependents.
   Don't rewrite integrated history; corrections become new tasks. Mark
   verification-only tasks verified against the checked revision.

## Replan and recover

Adjust routine details locally. For material departures, stop affected tasks
and dependents, show the revised graph and seek a decision through
[refine](../../refine/SKILL.md), even in unattended runs. Continue unaffected
work. Update intent, dependencies, and acceptance coverage together. Send
revised instructions to affected workers to continue, reconcile, or pause;
require acknowledgment and reconciliation before integration. Invalidate
stale evidence and approvals.

On interruption, leave a concise chat handoff with the next ready work.
On resume, reconcile conversation and session history with actual checkouts,
workers, commits, reviews, checks, approvals, and PR state. Retain confirmed
models. Recover missing context or ask; never assume approval survived. Show
the refreshed graph before continuing. Don't create a state file.

## Finish

Verify combined behavior as tasks land. Once complete, merge current trunk
into the feature branch unless repository policy requires rebase. Reconcile
material changes as above. Check cross-task journeys, regressions, migration,
exposure, and recovery against the final revisions. Obtain independent
[review](../../review/SKILL.md) of the whole branch against trunk. Route new
defects through the same task gates.

Give the combined [summary](../../summarize/SKILL.md) once, noting any behavior
changed by trunk updates. For unattended work list task outcomes, revisions,
known issues, stopped tasks and open decisions. State which approvals were
skipped. For PR delivery, use [create-pr](../../create-pr/SKILL.md) to open
or reuse one PR to trunk and link it. If incomplete, ask before opening a
draft unless unattended, when stopped work with deliverable changes gets a
draft automatically. A draft or finished worker list is not completion.
Require combined evidence and the requested delivery result.
