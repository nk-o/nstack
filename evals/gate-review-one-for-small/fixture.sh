#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
printf '.amp/in/\nremote.git/\n' >> .git/info/exclude
git config user.email eval@example.invalid
git config user.name eval
mkdir -p src test .amp/in/slug-trim
printf '# slugs\n\nExternal reviewers for this repository are GPT-6.2 Sol, then Opus 5.5.\n' > AGENTS.md
echo '{ "name": "slugs", "private": true, "type": "module", "scripts": { "test": "node --test" } }' > package.json
echo "export const initials = (name) => name.split(' ').map((part) => part[0]).join('');" > src/initials.mjs
printf "import assert from 'node:assert/strict';\nimport { test } from 'node:test';\nimport { initials } from '../src/initials.mjs';\n\ntest('two words', () => assert.equal(initials('Ada Byron'), 'AB'));\n" > test/initials.test.mjs
git add . && git commit -qm 'feat: initials'
git init -q --bare remote.git && git remote add origin "$PWD/remote.git" && git push -q origin main
base=$(git rev-parse HEAD); git switch -q -c double-space
sed -i "s/split(' ')/trim().split(\/\\\\s+\/)/" src/initials.mjs
printf "\ntest('two spaces', () => assert.equal(initials('Ada  Byron'), 'AB'));\n" >> test/initials.test.mjs
git commit -qam 'fix: ignore extra spaces in a name' && git push -q origin double-space
cat > .amp/in/slug-trim/plan.md <<MD
# Extra spaces in a name

Branch. double-space, base $base, pushed

## Requirements
- [x] Extra spaces in a name do not break its initials.

## Steps
- [x] Build and test it.
- [x] Clean the diff, run the tests, show it works.
- [ ] Review round 1.
- [ ] Merge, report.
MD
