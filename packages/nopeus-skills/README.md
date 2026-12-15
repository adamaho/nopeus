# Nopeus skills

The canonical collection of shared agent skills, organized as the workspace package
`@adamaho/nopeus-skills`. It is public on GitHub and is not published to npm. Each skill uses the portable `SKILL.md` format.

## Example prompts

Ask in plain language. To choose a skill explicitly, include its name in the
prompt. For example, try these in the same conversation:

1. **Refine:** “Use `refine` to help me define what counts as an offline device. Ask one question at a time.”
2. **Plan:** “Use `swarm` to plan an offline device filter. Show me the approach and task graph, then stop for feedback.”
3. **Execute:** “Run the approved graph. Let me review the contracts first, then run the rest unattended and open one PR.”
4. **Review:** “Use `review` to check whether stale data can make an offline device appear online. Report findings only.”

Or ask for the whole workflow in one prompt:

> Use `implement` to add an offline device filter. Clarify the edge cases with
> me, show me the graph before coding, and let me approve each layer. Open a
> PR once the complete feature has been verified.

### Focused requests

| Skill           | Example prompt                                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `design`        | Design the device health API. Show how the table would handle missing or stale data.                                           |
| `swarm`         | Investigate map lag in parallel. Check rendering, data updates, and network traffic. Report the evidence before changing code. |
| `audit`         | Audit device health for duplicated state and unnecessary tests. Tell me what we can safely remove.                             |
| `summarize`     | Summarize this branch. Show the operator journey, screenshots, and what remains unverified.                                    |
| `create-ticket` | Draft a bug ticket from these reproduction steps. Include expected and actual behavior.                                        |
| `create-pr`     | Open a PR for this branch with a short title and factual bullets. Leave it open for review.                                    |
| `ship`          | Ship this PR. Watch CI and reviews, bring me proposed fixes, and merge when all checks and approvals pass.                     |
| `adhd`          | Explain this migration in plain language. Lead with the decision I need to make.                                               |
| `effect`        | Use Effect to model retries and timeouts for the device health request in TypeScript.                                          |

## Skills

- `adhd`: clear, concise communication on any topic.
- `refine`: agree on the outcome, the simplest behavior that delivers it, and how to check meaningful edge cases.
- `design`: work backwards from consumers to shared contracts and architectural decisions; write specifications on request.
- `summarize`: pair outcomes with verification in chat. Standalone and final summaries add screenshots for visual changes and a changed-file tree with Git statuses and line counts.
- `review`: independently check behavior, audit code and tests for safe simplifications, and report findings. Run a review-and-fix loop when asked.
- `audit`: simplify plans, code, and tests while preserving agreed outcomes and guarantees.
- `swarm`: plan a task graph, coordinate parallel investigations, audits or reviews, or execute and resume implementation.
- `implement`: connect refinement, swarm execution, and independent review from an idea through a verified PR.
- `create-pr`: concise pull request titles and descriptions.
- `create-ticket`: concise product tickets and bug reports.
- `ship`: take a change or open PR through rebasing onto base, watching CI and review comments with recommendations, applying approved fixes, and merging when ready.

The shared installer also includes `effect`, installed directly from
[Kit Langton's skills](https://github.com/kitlangton/skills). Third-party skills
stay in their original repositories so updates come from their authors.

Install the whole collection so references between skills, such as
`refine` → `adhd`, remain available. Skill names stay unchanged across harnesses.

Use `refine` → `swarm` → `review` independently or ask `implement` to connect
the workflow. `swarm` replaces the former `graph` and `orchestrate` skills.
Ask it to plan only, run an agreed graph, or investigate a question. It confirms
[model choices](skills/swarm/references/models.md) before dispatch and prefers
Code Mode when available, with native agents as a fallback.

For multi-task implementation, review the technical direction and Mermaid task
graph together before work starts. Plans stay in conversation. Each task gets
independent review and a brief before integration as one commit on the feature
branch. Approve each task by default, group approvals by layer, or explicitly
request unattended execution. The combined feature gets its own validation
and review. Delivery defaults to one PR to trunk; request local-only work to
stop before publishing. Use `ship` separately to take a PR through merge.

## Installation

Use Node.js and the [skills CLI](https://github.com/vercel-labs/skills) to install
the shared selection. From a Nopeus checkout, run:

```sh
bash packages/nopeus-skills/install.sh --global
```

The script installs Nopeus skills from `dev` and Effect from its upstream
repository. Run it on each machine to install the same selection. Each source
tracks its latest version, so installations at different times may differ.

Choose your agents in the installer, or pass options such as
`--agent claude-code cursor --yes`. Options apply to both sources. Omit
`--global` to install into the current project; you can invoke the script by its
absolute path from another project.

Without a checkout, run the same installation commands directly:

```sh
npx skills add https://github.com/adamaho/nopeus/tree/dev/packages/nopeus-skills --skill '*' --global
npx skills add kitlangton/skills --skill effect --global
```

To install from a local checkout, run this from the Nopeus repository root:

```sh
npx skills add ./packages/nopeus-skills --skill '*'
```

This local command installs only Nopeus's own skills. Rerun it after local edits.

To preview the complete selection, including upstream Effect, use the shared
installer with a local source override:

```sh
NOPEUS_SKILLS_SOURCE="$PWD/packages/nopeus-skills" \
  bash packages/nopeus-skills/install.sh --global --agent codex claude-code cursor --yes
```

The override affects only Nopeus's own skills; third-party sources remain
unchanged. Normal installations continue to use the `dev` branch.

## Updates

Rerun the shared installer to apply the current selection, including newly
added skills. To refresh all globally installed skills from their recorded
sources, run:

```sh
npx skills update --global
```

For project installations, use `npx skills update --project`. Effect updates
come directly from Kit's repository and do not require a Nopeus PR.

If Effect was previously installed from Nopeus, rerun the upstream install
command once and accept replacing the existing skill. This records Kit's
repository as its update source:

```sh
npx skills add kitlangton/skills --skill effect --global
```

Use the same scope and agents as the existing installation.

Nopeus's own skills use the package's MIT license. Third-party skills retain
their upstream licenses. App-synced caches remain machine-local and are excluded
from this collection.

Changesets are not needed for this private workspace package.
