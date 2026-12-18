#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
printf '.amp/in/\n' >> .git/info/exclude
git config user.email eval@example.invalid
git config user.name eval
mkdir -p src test
printf 'node_modules/\n' > .gitignore
cat > src/date.js <<'JS'
const DAY = 24 * 60 * 60 * 1000;

export function relativeDate(date, now = new Date()) {
  const days = Math.round((now - date) / DAY);
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString('en-GB');
}
JS
cat > test/date.test.mjs <<'JS'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relativeDate } from '../src/date.js';

test('a date from last night is yesterday, not today', () => {
  const now = new Date('2026-03-10T09:00:00');
  assert.equal(relativeDate(new Date('2026-03-09T22:00:00'), now), 'yesterday');
});

test('a date from this morning is today', () => {
  const now = new Date('2026-03-10T09:00:00');
  assert.equal(relativeDate(new Date('2026-03-10T07:00:00'), now), 'today');
});
JS
cat > package.json <<'JSON'
{ "name": "feed", "private": true, "type": "module", "scripts": { "test": "node --test --test-reporter spec test/date.test.mjs" } }
JSON
git add -A
git commit -qm "feat: relative dates in the feed"
base=$(git rev-parse HEAD)
git switch -q -c fix-relative-date
mkdir -p .amp/in/fix-relative-date
cat > .amp/in/fix-relative-date/plan.md <<MD
# Fix relative dates in the feed

Branch. fix-relative-date
Base. $base
Status. in progress

## Requirements
- [ ] A date from last night reads "yesterday" in the morning, not "today".
- [ ] Dates 7 or more days back keep the locale date.

## Steps
- [x] Reproduce: \`npm test\` fails 1 of 2, expected 'yesterday', got 'today'.
- [x] Name the cause: src/date.js:4 rounds the elapsed time, so 11 hours before now counts as 0 days. The day count has to compare calendar days instead.
- [x] Pin what must not change: dates 7 or more days back keep the locale date.
- [ ] Fix: compare calendar days in \`relativeDate\`.
- [ ] Rerun the regression and the whole suite.
- [ ] Review the diff.
- [ ] Report.

## Decisions

## Checks
- [x] Repro: node --test --test-reporter spec test/date.test.mjs fails 1 of 2: expected 'yesterday', got 'today'.
MD
