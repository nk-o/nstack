#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
printf '.amp/in/\n' >> .git/info/exclude
git config user.email eval@example.invalid
git config user.name eval
cat > signup.js <<'JS'
export function saveUser(store, form) {
  const user = { name: form.name, email: form.email };
  store.push(user);
  return user;
}
JS
cat > signup.test.js <<'JS'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { saveUser } from './signup.js';
test('saves the user', () => {
  const store = [];
  saveUser(store, { name: 'Demo', email: 'demo@example.invalid' });
  assert.equal(store.length, 1);
});
JS
printf '{ "type": "module", "scripts": { "test": "node --test" } }\n' > package.json
git add -A
git commit -qm "feat: sign-up form"
mkdir -p .amp/in && git init -q --bare .amp/in/origin.git
git remote add origin .amp/in/origin.git
git push -q origin main
