---
name: refine
description: >-
  Talk an idea through with the human, one question at a time, until the
  product outcome, its edge cases, and how to observe success are agreed. Use to
  sharpen an idea, clarify a draft, or resolve a product decision during
  implementation.
---

# Refine

Refinement is a conversation. The human decides what the product promises; you
investigate facts, raise the cases they haven't thought of, and recommend. Apply
[adhd](../adhd/SKILL.md).

**A recommendation is not a decision.** When the product could reasonably behave
more than one way, ask. Don't pick an answer and move on, even when you're
confident. Expect several questions for any idea that isn't trivial; a
refinement that ends without asking any has usually assumed its way through.

## What to settle

1. **The journey.** Who is trying to do what, and what happens today? Read the
   product, callers, and prior decisions first so your questions are informed.
   Recommend the simplest behavior that meets the need, including an existing
   capability if it already does the job.
2. **The cases that could change the promise.** Walk the ordinary path, then
   each plausible exception: the action fails, is interrupted, is repeated, or
   meets empty, existing, or conflicting data. What should the person see? What
   must still work for existing users? Each case with more than one reasonable
   answer is a question.
3. **How to tell.** Separate acceptance (what must be true) from validation
   (how someone checks it). Refine the feedback loop as carefully as the
   behavior: an agent that can't check its own work can't finish it. For each
   criterion, work out who or what can observe the result, through which
   surface, and whether the implementing agent can run that check itself.
   - Find the loops that already exist: a browser the agent can drive, an
     emulator or device, a CLI, a local API, seeded data, an existing harness.
   - Prefer the check closest to what the person experiences. A UI change is
     checked by an agent using the screen in a browser, not by a component test
     alone. A build or suite result doesn't say what happened to the user.
   - When the loop isn't obvious, is missing, or needs something only the
     human has (credentials, a device, a paid service, their own eyes), ask.
     Building the missing loop may be part of the work; that is a scope question.
   - Choose the simplest observation that would distinguish success from a
     believable failure, and say so when a criterion can only be judged by the
     human.

For example: _After a refund succeeds but its response is lost, a retry shows
the original refund and the customer receives one credit._ Check the returned
refund and the provider's recorded credits; the same receipt ID could hide a
second payment.

## Ask

Ask in chat, **one numbered question at a time**, and wait for the answer.
Continue the count across the refinement. Each question:

- Covers one decision about what the product does, for whom, or how we'll know.
- Offers the genuinely different options, each with its practical consequence.
  Use as many as the decision has; don't invent options to fill a list.
- Puts your recommendation last, labelled, with why it fits.
- Ends with a yes/no question proposing the recommendation, so the human can
  answer in one word. Accept yes, no, another option, or their own answer.

> **Question 2: Retrying a refund whose response was lost**
>
> 1. **Reject the retry** — No duplicate credit, but the customer can't find out
>    whether the refund went through.
> 2. **Issue a new refund** — Simple, but the customer may be credited twice.
> 3. **Return the original refund (Recommended)** — The customer sees the result
>    and is credited once.
>
> Should a retry return the original refund?

After each answer, follow where it leads: what does it imply for failures,
permissions, existing users, and scope? Surface conflicts between answers
instead of choosing between them.

Answer from evidence only what evidence can answer: how the product behaves
today, what callers exist, what was already decided. If you lack the facts to
recommend, ask a plain question. Silence isn't agreement.

Leave to implementation only what the human would never notice: a lock versus an
index, file layout, naming. If a coding choice changes what someone sees, what
it costs, or what can go wrong, it is a product question.

Only the lead asks the human. Delegated investigators return facts and open
questions, not decisions or implementation.

## Finish

Finish when another person could recognize success and **every product decision
came from the human**, not from an assumption. Only the human can defer a
question or rule it out of scope.

End with a readout that defines the agreement. It always has these two parts:

- **Desired outcome:** who can do what once this ships, in a sentence or two,
  written so someone outside the conversation would understand it.
- **Success criteria:** a numbered list. Each criterion states a starting
  condition, an action, the result that must be observed, and how it is
  checked: the surface, the tool, and whether an agent or the human does it.
  Cover the ordinary journey and every agreed edge case. Each must be checkable
  by someone who wasn't here; "works correctly" is not a criterion.

Then note agreed constraints and exclusions, anything explicitly deferred, and
how many questions were answered.

> **Desired outcome:** A customer who retries a refund after a timeout finds out
> whether it went through and is credited exactly once.
>
> **Success criteria**
>
> 1. Given a refund that succeeded but whose response was lost, when the
>    customer retries, the original refund is returned. Check the returned
>    refund ID and that the provider records one credit.
> 2. Given two separately authorized refunds for the same amount, both are
>    credited. Check the provider records two credits.
> 3. After a retry, the order page shows one refund with its status. An agent
>    checks this in the browser against the local app with the sandbox provider.

Hand that readout forward in chat; later stages build and review against it.
Use [design](../design/SKILL.md) when technical constraints affect product
choices or shared contracts need clarification. Refinement doesn't create
files or start implementation.
