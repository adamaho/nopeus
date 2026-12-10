# GitHub operations for shipping a PR

Use `gh` for all GitHub reads and writes. Pass multiline text through
`--body-file` or a structured GraphQL variable rather than unescaped inline
strings.

## Inspect PR state, reviews, and inline threads

`gh pr view` does not expose inline review thread resolution status. Use this
GraphQL query to get the full picture in one call:

```bash
OWNER_REPO="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
OWNER="${OWNER_REPO%/*}"
REPO="${OWNER_REPO#*/}"

gh api graphql -f owner="$OWNER" -f repo="$REPO" -F number="$PR_NUMBER" -f query='
query($owner: String!, $repo: String!, $number: Int!) {
  repository(owner: $owner, name: $repo) {
    pullRequest(number: $number) {
      number
      url
      state
      isDraft
      baseRefName
      headRefName
      headRefOid
      mergeable
      mergeStateStatus
      reviewDecision
      reviewRequests(first: 50) {
        nodes {
          requestedReviewer {
            __typename
            ... on User { login }
            ... on Team { slug }
            ... on Bot { login }
          }
        }
      }
      reviewThreads(first: 100) {
        pageInfo { hasNextPage endCursor }
        nodes {
          id
          isResolved
          isOutdated
          path
          line
          originalLine
          comments(first: 50) {
            nodes {
              id
              author { login __typename }
              body
              createdAt
              url
            }
          }
        }
      }
      reviews(last: 50) {
        nodes {
          id
          author { login __typename }
          state
          body
          submittedAt
          commit { oid }
        }
      }
      comments(last: 50) {
        nodes {
          id
          author { login __typename }
          body
          createdAt
          url
        }
      }
    }
  }
}'
```

Key fields to inspect:

- `reviewThreads.nodes`: filter for `isResolved == false`. Use `line` when
  present, falling back to `originalLine` for outdated threads. If
  `pageInfo.hasNextPage` is true, paginate with `after: $cursor`.
- `author.__typename`: `"Bot"` identifies GitHub App bots directly; also check
  known bot logins (e.g. ending in `[bot]` or `copilot-pull-request-reviewer`,
  `coderabbitai`, `cubic-dev-ai`, `greptile-apps`, `sourcery-ai`).
- `reviews.nodes`: look for top-level review bodies and `CHANGES_REQUESTED`
  reviews whose author has not submitted a later `APPROVED` or `DISMISSED`
  review.
- `reviewRequests.nodes`: reviewers with a pending review or re-review request,
  used to report who is pending and avoid duplicate re-review requests.
- `comments.nodes`: look for substantive conversation comments from humans or
  review bots; ignore pure status-badge comments (deploy previews, coverage
  tables) unless they report an error.
- `mergeStateStatus`: `CLEAN` or `HAS_HOOKS` means GitHub's branch rules allow
  merging; `BEHIND` means the base branch moved ahead; `DIRTY` means merge
  conflicts; `BLOCKED` means required checks or approvals are still missing.

## Inspect and watch CI checks

Fetch current check status as structured JSON (`bucket` is `pass`, `fail`,
`pending`, `skipping`, or `cancel`):

```bash
gh pr checks "$PR_NUMBER" --json name,state,bucket,link,workflow
```

Note that automated review bots (such as Copilot, CodeRabbit, or Cubic) often
appear as check runs while analyzing a new push. Treat a pending review-bot
check as still in progress so you do not declare comments settled prematurely.

When a check fails, inspect the failed run logs:

```bash
gh run view "$RUN_ID" --log-failed
```

To rerun a single clearly transient flake:

```bash
gh run rerun "$RUN_ID" --failed
```

## Reply to and resolve review threads

Reply to an inline review thread:

```bash
gh api graphql \
  -f threadId="$THREAD_ID" \
  -f body="$REPLY_TEXT" \
  -f query='
mutation($threadId: ID!, $body: String!) {
  addPullRequestReviewThreadReply(input: {
    pullRequestReviewThreadId: $threadId,
    body: $body
  }) {
    comment { id url }
  }
}'
```

Resolve an inline review thread:

```bash
gh api graphql \
  -f threadId="$THREAD_ID" \
  -f query='
mutation($threadId: ID!) {
  resolveReviewThread(input: { threadId: $threadId }) {
    thread { id isResolved }
  }
}'
```

Reply to a top-level PR conversation comment or top-level review body (these
do not have a resolvable thread ID; write longer text to a temp file and use
`--body-file`):

```bash
gh pr comment "$PR_NUMBER" --body-file /path/to/reply.txt
```

## Request a re-review

When a reviewer's latest review is `CHANGES_REQUESTED` and all of their
comments have been addressed, re-request their review after pushing fixes and
posting replies:

```bash
gh pr edit "$PR_NUMBER" --add-reviewer "$REVIEWER_LOGIN"
```

Pass multiple logins as a comma-separated list (or repeat `--add-reviewer`).
Use `"@copilot"` to re-request GitHub Copilot. Non-Copilot review bots
typically re-run automatically on push and may not accept reviewer requests.

## Check allowed merge methods and merge

Inspect which merge strategies the repository allows:

```bash
gh repo view --json mergeCommitAllowed,squashMergeAllowed,rebaseMergeAllowed,deleteBranchOnMerge
```

Pick the strategy matching repository conventions (if only one is allowed, use
it; otherwise prefer the repository's usual style from recent history or the
user's preference). Always pin `--match-head-commit` to the verified head SHA
and never pass `--admin`:

```bash
gh pr merge "$PR_NUMBER" --squash --delete-branch --match-head-commit "$HEAD_SHA"
```

Replace `--squash` with `--merge` or `--rebase` as appropriate, or omit the
strategy flag if the repository routes merges through a merge queue.

If `--delete-branch` fails locally because the command runs inside a linked
worktree (where the base branch is checked out in another worktree), verify
whether the PR merged on GitHub (`gh pr view "$PR_NUMBER" --json state,mergeCommit`)
and delete the remote branch if still present rather than failing the ship.
