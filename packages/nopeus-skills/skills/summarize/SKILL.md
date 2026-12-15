---
name: summarize
description: >-
  Explain what changed and how it was verified. Use for diffs, commits,
  branches, PRs, compact swarm task updates, and final implementation summaries.
  Use review to find defects.
---

# Summarize

Answer in chat using [adhd](../adhd/SKILL.md). Lead with what changed for the
user or caller. A summary request alone doesn't authorize edits, posting, or integration.

## Outcomes and verification

Pair each meaningful outcome with how it was checked and what happened.
Use a sentence for one outcome or a compact table for several. For example:

| Outcome | Verification |
| --- | --- |
| Reconnecting restores online status | Reconnected in the simulator and saw the badge turn green. |
| Background recovery remains unverified | No physical device was available. |

Read the change against the request. Reuse evidence from the relevant revision.
Distinguish observations from automated checks. Say when something failed or
wasn't exercised. Flag known issues or decisions that need attention.

## Swarm task updates

Identify the task and proposed revision, give the outcomes and verification
above, then stop. Use the same short format for unattended work. Workers pass
screenshots and supporting evidence to the lead for the final summary.

## Standalone and final summaries

Cover the combined change once, not a replay of task updates. After the
outcomes and verification, include:

- **Screenshots** for visual changes. Show the changed states inline with
  short captions. Label previews. If unavailable, say why and what you saw instead.
- **Changes** with the comparison, file count, and total `+added / −removed`.
  Show the complete changed-file tree with Git status and per-file counts.
  Show both paths for renames and mark binaries instead of guessing line counts.

Use the requested range or compare a branch or PR to its target's merge base.
Use the same scope for `git diff --shortstat`, `--numstat -M`, and `--name-status -M`.
If including local work, say so and count in-scope untracked files once without staging.

For requested code walkthroughs, see [React](references/react.md),
[Android](references/android.md), or [backend and APIs](references/backend.md).
