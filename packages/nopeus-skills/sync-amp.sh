#!/usr/bin/env bash
set -euo pipefail

# Publish the install.sh selection to your Amp User Skills repository so every
# Amp thread, including orbs, loads it. Needs a signed-in amp CLI (amp login,
# or AMP_API_KEY in CI). Pass --dry-run to show the changes without pushing.
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

mkdir "$work/install"
(cd "$work/install" && bash "$here/install.sh" --agent amp --yes)

amp clone user-skills "$work/repo"
cd "$work/repo"
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -RL "$work/install/.agents/skills/." .

git add -A
if git diff --cached --quiet; then
  echo "Amp User Skills already up to date."
  exit 0
fi
git status --short
if [[ "${1:-}" == "--dry-run" ]]; then
  echo "Dry run: not pushing."
  exit 0
fi
git -c user.name="${GIT_AUTHOR_NAME:-nopeus-skills sync}" \
  -c user.email="${GIT_AUTHOR_EMAIL:-nopeus-skills-sync@users.noreply.github.com}" \
  commit -qm "Sync skills from nopeus install.sh"
git push -q origin HEAD
echo "Pushed to Amp User Skills."
