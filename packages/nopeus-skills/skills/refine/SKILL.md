---
name: refine
description: >-
  Agree on a product outcome, the simplest behavior that delivers it, meaningful
  edge cases, and how to observe success. Use to sharpen an idea,
  clarify a draft, or resolve a product decision during implementation.
---

# Refine

Settle the promise to the user, caller, or operator. Apply [adhd](../adhd/SKILL.md).

1. **Start with their journey.** Who is trying to do what? What happens today?
   Check the product, callers, and prior decisions before asking the human.
   Recommend the simplest behavior that meets the need, including using an
   existing capability if it already does the job.
2. **Explore the cases that could change the promise.** Walk through the ordinary
   path, then the plausible exception that matters most. What should the person
   see if an action fails, is interrupted, or is repeated? What must still work
   for existing users? Follow the answers; this is a conversation, not a checklist.
3. **Agree on how to tell.** Separate acceptance (what must be true) from
   validation (where we could observe it). Choose the simplest observation that
   would distinguish success from a believable failure. A build or suite result
   alone doesn't say what happened to the user.

For example: *After a refund succeeds but its response is lost, a retry shows
the original refund and the customer receives one credit.* Check the returned
refund and the provider's recorded credits; the same receipt ID could hide a
second payment. The choice of lock or index can wait.

## Ask only for decisions that matter

Ask one numbered question at a time in chat and wait. Ask when the answer
changes the outcome, its evidence, scope, or a real constraint. Explain genuine
alternatives and their consequences; offer a recommendation the human can
accept or change. If you lack the facts to recommend, ask directly. Don't
reopen settled decisions or turn reversible coding choices into questions.

Only the lead asks the human. If delegating investigation, ask for facts and
open questions, not decisions or implementation. Resolve conflicting evidence;
silence isn't agreement.

## Stop when another person could recognize success

Read back the outcome, the ordinary and consequential edge cases, and how to
observe them. Note agreed constraints, exclusions, and any explicitly deferred
product decisions. Hand that agreement forward in chat. Use [spec](../spec/SKILL.md)
only if the cases or shared contracts need more precision. Refinement itself
doesn't create files or start implementation.
