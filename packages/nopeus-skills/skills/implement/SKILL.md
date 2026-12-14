---
name: implement
description: >-
  Take a software change from idea to verified PR in one conversation. Use
  for end-to-end delivery. Use swarm directly to plan or execute agreed work.
---

# Implement

Keep one lead throughout. Apply [adhd](../adhd/SKILL.md). Load the linked
skills as needed using the skill tool or their `SKILL.md`. Start at the first
unsettled step, reusing supplied specs, tickets, decisions, graphs, and PRs.
Verify progress rather than assuming earlier steps succeeded.

1. Use [refine](../refine/SKILL.md) for missing decisions about outcomes,
   edge cases, constraints, and how to observe success. Preserve the agreement
   in chat. Don't require a separate spec, ticket, or planning file.
2. Use [swarm](../swarm/SKILL.md) for planning and delivery. Pass the agreed
   intent, existing work, model choices, limits, and approval preferences.
   Follow its model confirmation, graph, implementation, and recovery rules.
   Continue through authorized work without asking the human to invoke each
   skill. Pause for decisions and approvals at the agreed checkpoints.
3. Confirm swarm delivered the [review](../review/SKILL.md) evidence for
   individual tasks and the combined outcome, the [final brief](../summarize/SKILL.md),
   and the [PR](../create-pr/SKILL.md) to trunk. Reuse these results rather
   than rerunning stages or opening a second PR. Link any requested tickets.
   If anything is blocked, report the gap and next step.

Respect narrower requests, including planning only or local delivery. This
workflow doesn't merge to trunk, deploy, or release.
