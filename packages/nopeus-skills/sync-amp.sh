#!/usr/bin/env bash
set -euo pipefail

# Publish the install.sh selection to your Amp User Skills repository so every
# Amp thread, including orbs, loads it. Authenticates with AMP_API_KEY (an
# access token with Git clone and push permissions) or else the signed-in amp
# CLI. Pass --dry-run to show the changes without pushing.
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo="${AMP_SKILLS_REPO:-https://ampcode.com/git/@user_01M98ER6VGC4CHXKTXME27BN31/-/skills}"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

mkdir "$work/install"
(cd "$work/install" && bash "$here/install.sh" --agent amp --yes)

# Scoped access tokens cannot look up the repository with `amp clone`, so clone
# its URL with the token as the HTTP password.
if [[ -n "${AMP_API_KEY:-}" ]]; then
  helper='!f() { echo username=x-amp-user; echo "password=$AMP_API_KEY"; }; f'
else
  helper='!amp git-credential-helper'
fi
git -c credential.helper= -c credential.helper="$helper" clone -q "$repo" "$work/repo"
cd "$work/repo"
git config credential.helper ""
git config --add credential.helper "$helper"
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
