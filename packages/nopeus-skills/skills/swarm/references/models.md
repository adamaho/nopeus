# Confirm assignments

Use only the roles needed. Resolve names against the available catalog
(`tools.opencode.models` in OpenCode) and verify execution support.

| Role | Preferred model |
| --- | --- |
| Lead and synthesis | GPT-6.3 Astra |
| Scouting and investigation | DeepSeek V4.1 Flash Free, then GPT-6 Luna |
| Implementation and corrections | Opus 5.5 |
| Independent review and finding validation | GPT-6.3 Astra in a separate session |

Honor explicit overrides. Present the available defaults and any missing
choices together for one confirmation before the first dispatch, even before
scouting. Reuse confirmed assignments on resume. Ask only about new or
unresolved choices. If the human explicitly delegates selection, choose and
report the assignments. Unattended execution alone doesn't delegate selection.

When DeepSeek is unavailable or usage-limited, automatically move outstanding
scouting and investigation to Luna and notify the human. Keep completed work.
If Luna is unavailable, a choice is ambiguous, or another substitution or
escalation is needed, ask before proceeding. Never silently switch models.
If a different lead is requested, arrange a supported handoff or ask the
human to start the correct session. Don't claim a switch that didn't occur.
