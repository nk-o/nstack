#!/usr/bin/env bash
set -euo pipefail

git init -q -b main
printf '.amp/in/\n' >> .git/info/exclude
git config user.name eval
git config user.email eval@example.invalid

mkdir -p src
cat > src/widget.mjs <<'FILE'
export function turnStatus(bubbles) {
  return bubbles.length === 0 ? 'thinking' : 'typing';
}
FILE

printf '# Widget\n\nTasks live in Oner, project Widget.\n' > AGENTS.md

git add .
git commit -qm 'Initial fixture'
