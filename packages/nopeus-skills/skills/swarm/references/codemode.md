# Code Mode coordination

Check the live runtime for `agent`, `agent.start`, and `llm`. In OpenCode,
load `codemode-agents` before using them. Use the runtime's actual catalog,
permissions, and limits. Don't change user configuration to enable tools.

- Use `agent()` for independent assignments and fresh reviewers. Use `explore`
  for read-only scouting. Supply confirmed models explicitly. Request structured
  results when later steps depend on fields such as revision, findings,
  evidence, blockers, or uncertainties.
- Use `agent.start()` to retain an implementer through checks and corrections
  in one script. Use a separate reviewer. Close handles in `finally`. Handles
  expire when `execute` ends; return revision and recovery details before a
  human checkpoint. Use native sessions for longer-lived conversations, or
  give a fresh worker the verified handoff when the original is unavailable.
- Pipeline each independent assignment through its own steps. Collect with
  `Promise.allSettled` and account for every rejection. After a usage limit
  stops new calls, start a new script for outstanding work using the
  [model rules](models.md). Inspect partial edits before retrying a writer.
- Keep intermediate dumps inside the script. Pass complete findings to
  synthesis, including disagreements and failed checks. `llm()` can organize
  supplied text but has no tools or session history. Use a tool-enabled agent
  for source checks. Return evidence and unresolved claims to the lead for
  judgment, not just a vote or a filtered list of conclusions.

Bound scripts by decisions and dependencies: return for human approval before
integrating, and use the verified branch state for the next phase. Prefer
native dispatch if a batch would stall unrelated work or block a checkpoint.
