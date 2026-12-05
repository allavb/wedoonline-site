#!/usr/bin/env bash
# Собирает сайт и публикует готовую сборку в ветку deploy (её забирает сервер).
set -euo pipefail
root=$(git rev-parse --show-toplevel); cd "$root"
npm run build
tmp=$(mktemp -d)
mkdir -p "$tmp/site" "$tmp/lead" "$tmp/deploy"
cp -r dist/. "$tmp/site/"
cp server/lead/index.mjs server/lead/server.mjs server/lead/package.json server/lead/package-lock.json "$tmp/lead/"
cp deploy/* "$tmp/deploy/"
rev=$(git rev-parse --short HEAD)
git worktree remove -f /tmp/wd-deploy 2>/dev/null || true
if git ls-remote --exit-code origin deploy >/dev/null 2>&1; then
  git fetch -q origin deploy && git worktree add -f /tmp/wd-deploy -B deploy origin/deploy
else
  git worktree add -f --detach /tmp/wd-deploy && (cd /tmp/wd-deploy && git checkout -q --orphan deploy)
fi
cd /tmp/wd-deploy && git rm -rqf --ignore-unmatch . && find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -r "$tmp"/. .
git add -A && git commit -qm "deploy from $rev" && git push -q origin deploy
cd "$root" && git worktree remove -f /tmp/wd-deploy
echo "deploy ← $rev"
