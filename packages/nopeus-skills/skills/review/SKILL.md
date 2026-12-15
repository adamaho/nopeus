---
name: review
description: >-
  Independently check correctness, regressions, unnecessary complexity, and
  test necessity. Use to review a diff, branch, commit,
  PR, or file, answer "is this safe to merge?", and review tasks in implement
  or swarm. Report defects; run the separate review-and-fix loop when asked.
---

# Review

**Did the product keep its promise?** Try to find a concrete case where it
didn't. Show what actually happened and the limits of the evidence. Apply
[adhd](../adhd/SKILL.md).

## Scope and independence

Use the requested revision, range, PR, or whole named file. Otherwise review
the branch from its merge base with trunk, including staged, unstaged, and
untracked work. On trunk, use the working tree. If empty, ask what to review.
Read the diff, affected consumers, agreed outcomes, and validation evidence.
When intent is missing, say what you cannot judge.

One independent reviewer is the default. If you authored any of the change,
delegate to a fresh session with the scope and intent, without the author's
rationale. If that is impossible in a standalone review, label the report
`Not independent: reviewed by the authoring session`. Inside `swarm`,
missing independence blocks the review.

A coordinator delegates rather than reviewing its workers' code. Split by
distinct journeys or risks only when useful; don't assign a fixed set of
personas. Give each reviewer its scope, revision, acceptance examples, evidence,
and a scratch report path. Reviewers do not delegate again. Return the verdict,
key findings, and report/evidence paths; combine duplicate findings. Bring in
a fresh validator when a consequential finding is disputed or the evidence
doesn't settle it. Mark unresolved claims as such.

## Evaluate the change

1. **Follow the promise.** For each material acceptance example, identify who
   takes which action, what they should observe, and where the consequence is
   visible. Start at the real entry point. Exercise the ordinary journey and
   challenge the relevant edge cases and regressions. For a fix, try the same
   failing case on base and head when possible. For a prep or lower-layer task
   in a bottom-up graph, check its layer contract and existing-caller
   regressions at that layer's boundary; defer end-to-end user-entry journeys
   to upper wiring tasks and combined feature reviews.
2. **Choose evidence that can tell the difference.** Reuse an existing result
   on the reviewed revision if it exercised that path and asserted the outcome.
   Otherwise run the smallest credible check: use the screen, call the API and
   inspect the effect, or invoke the CLI with realistic input. For a retry
   after a lost response, verify the loss actually occurred and inspect the
   recorded effect. Two successful responses could hide a duplicate write.
3. **Investigate concrete risks.** Trace changed contracts into unchanged
   callers. Check for unintended removals, weakened assertions, missing access
   controls, or failures that lose or expose data. Go deeper where the boundary
   changed. Use [design](../design/SKILL.md) to assess changed boundaries
   against real callers and agreed migration constraints.
4. **Audit independently.** Apply [audit](../audit/SKILL.md) to the code and
   tests in every review. Form your own judgment from callers and assertions
   before comparing with the implementer's findings. What could disappear
   without losing behavior or protection? On the combined branch, consider
   the whole implementation, even if each task passed review on its own.
   Report safe simplifications as Notes: name what can go and what still
   protects the outcome. Escalate only for a credible failure or lost guarantee.
5. **State the limits.** Separate observations from code traces, previews,
   mocks, builds, and suite totals. If the journey wasn't exercised, say
   `not exercised`, why, and what would settle it. Missing evidence doesn't
   establish either success or a defect.

Exercise the reviewed revision in local/test configuration with disposable
data. Never use production credentials or send real payments or messages.
Keep scratch evidence outside the change, stop any services you start, and
return useful screenshots or traces for the brief. Before an external lookup,
read [lookups](references/lookups.md); a version-specific finding needs a
source for the pinned version.

## Report

Lead with the exact comparison, verdict, and counts. Then:

- **Outcome:** Yes, Partly, No, or Unverified. Say what the user or caller
  could do, what failed, and what wasn't observed. A demonstrated failure of
  the main promise is Critical.
- **Findings:** order by Critical, Warnings, then Notes. Give the failing
  condition, consequence, `file:line` with the relevant excerpt (or evidence
  of an omission), and the smallest fix that keeps the promise. Mark defects
  **Confirmed** by reproduction or a decisive code trace, or **Suspected** with
  the missing evidence. Keep only actionable Notes; taste isn't a finding.
- **Examined:** record the scenario, expected versus observed result, revision,
  checks run and remaining limits. A clean review still needs this evidence.

| Verdict | Meaning |
| --- | --- |
| Blocked | A Critical: missed main outcome, security breach, data loss, or outage. Fix or withdraw on evidence. |
| Changes requested | No Critical, but a Warning: a credible failure or lost guarantee. Fix or decline with a reason for the human. |
| Clean | No Critical or Warning. Notes are optional. This is a findings verdict, not proof of unexercised outcomes. |

Reviewers report; they never edit or approve their own fixes. For “review and
fix” and each implementation task in `swarm`, follow the [review-and-fix loop](references/loop.md).
Only post when explicitly asked; follow [posting](references/posting.md).
[Summarize](../summarize/SKILL.md) uses the evidence to brief the human. The
workflow's required checks and approval gates still apply.
