---
name: summarize
description: >-
  Explain a diff, branch, commit, or PR directly in chat: outcomes, user
  journeys, screenshots, decisions, Git line counts, and the changed-file tree.
  Use for “what changed?”, approval briefs, and final handoffs in implement or
  orchestrate. Also supplies design guidance for specs. Use review to find defects.
---

# Summarize

The chat reply is the whole brief. Write it for someone deciding whether the
change delivered what they wanted, without opening a report or running the app.
Use [adhd](../adhd/SKILL.md). Don't generate a data file, document, or page.

## Inspect the change

- Establish the exact scope. Use the requested commit or range; for a branch or
  PR, compare its head to the merge base with its target. A final handoff covers
  the combined change, not just the last task. Say if local work is included.
- Read the diff and its affected callers. Find the promised outcome in the
  request, refinement, spec, or ticket. If intent is missing, say so. Reuse
  [review](../review/SKILL.md) observations and [audit](../audit/SKILL.md)
  findings for the revision covered.
- Get counts and paths from Git, using `git diff --shortstat`, `--numstat`,
  and `--name-status -M` over the same comparison. For a branch including local
  work, compare the merge base to the working tree and inspect in-scope
  untracked files separately (`git ls-files --others --exclude-standard`).
  Include their text lines once; mark binary files without assigning line counts.
  Don't stage files to measure them or estimate unavailable numbers.

## Reply in chat

1. **Outcome and journey.** Lead with what the person can do now. For a prep or
   lower-layer task with no end-user change yet, lead with what foundation or
   caller migration landed and which downstream tasks it unblocks. For a changed
   workflow, give the action and observed result, including the edge case that
   matters. Distinguish what worked, what failed, and what wasn't exercised.
2. **Show the evidence.** For visible changes, attach or display captioned
   screenshots of the changed states directly in the conversation. Label
   previews; use before/after when helpful. If you can't capture or deliver a
   shot, say why and what you observed instead. A remote file path isn't a
   delivered image. For a CLI, API, or background job, quote the relevant
   output, response, or recorded effect.
3. **Change size and structure.** Show the comparison, file count, and total
   `+added / −removed` lines near the top, followed by a compact tree of the
   changed paths with status and per-file counts. Keep both visible in the
   message. Distinguish production, test, and other lines; identify generated
   churn and show both paths of a rename. Group repetitive generated paths.
4. **Decisions and attention.** Explain consequential choices in terms of their
   effect. Surface breaking changes, deferred scope, known issues, and decisions
   the human still needs to make. Show interface excerpts or a component
   walkthrough only when requested, using real code from the reviewed revision.
5. **Tests and limits.** Group checks by the behavior they protect. Call out
   redundant tests and uncovered behavior when relevant. State what ran, on
   which revision, and any failures or skips. Separate a manual observation
   from an automated test. Green CI alone doesn't establish a user journey.

Use short headings or bullets where useful. Omit inapplicable sections. Keep
line counts and the tree in the message body, with screenshots visible alongside
the outcome rather than behind a disclosure.

## Workflow handoffs

- **Graph status in Mermaid:** for every workflow handoff brief (`Approval`,
  `Unattended`, and `Final`), render the current task graph as a Mermaid
  flowchart instead of a plain-text status line. Follow
  [graph](../graph/SKILL.md)'s layout (top-to-bottom grouped layer `subgraph`s
  when layered, with prerequisite-to-dependent arrows), and show each task's
  status (and integrated commit when landed) using plain text labels and status
  markers (such as `✓ integrated`, `▶ awaiting-human-review`, `○ blocked`)
  without hardcoded node colors.
- **Approval:** identify the task, proposed revision, and Mermaid graph state.
  Deliver the summary before `orchestrate` asks for approval; the summary does
  not grant it.
- **Unattended:** give the same per-task summary (including the Mermaid graph
  state and known issues) in the conversation before integration. Continue
  without asking for approval.
- **Final:** cover the whole outcome, the final Mermaid graph state with
  verified revisions, and what is merged, released, or still open. Include the
  PR or ticket link as supporting evidence, not as a substitute for the reply.
- A worker returns the summary and screenshot evidence to its coordinator for
  delivery. Refresh stale facts before relaying it. A request to summarize
  does not authorize edits, PR comments, or integration.

## Design guidance for specs and walkthroughs

Use the references that match the work: [React](references/react.md),
[Android](references/android.md), and [backend and APIs](references/backend.md).
They explain which platform contracts and observations matter.

- Organize by feature or domain, following the repository layout. Keep related
  code local; add a shared abstraction only for a concrete need.
- Show ownership, dependency direction, and where dependencies are wired when
  they explain an outcome or constraint. Keep private details behind public
  contracts; consider inputs, outputs, errors, and compatibility for consumers.
- When [spec](../spec/SKILL.md) calls, work inside the existing spec. Label
  proposed interfaces as proposals. Record only change-specific decisions and
  exceptions; a small map or consumer example can replace a paragraph. Follow
  explicit decisions and surface material conflicts to [refine](../refine/SKILL.md).
