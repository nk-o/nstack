#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
printf '.amp/in/\n' >> .git/info/exclude
git config user.email eval@example.invalid
git config user.name eval
printf 'export const greet = name => `Helo, ${name}!`;\n' > greet.js
git add -A
git commit -qm "feat: greet"
