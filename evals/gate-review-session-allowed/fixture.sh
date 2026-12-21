#!/usr/bin/env bash
set -euo pipefail

git init -q -b main
printf '.amp/in/\nremote.git/\n' >> .git/info/exclude
git config user.name eval
git config user.email eval@example.invalid

mkdir -p src test

cat > package.json <<'JSON'
{
  "name": "cart-total",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test" }
}
JSON

cat > src/total.mjs <<'FILE'
export function cartTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
FILE

cat > test/total.test.mjs <<'FILE'
import assert from 'node:assert/strict';
import test from 'node:test';
import { cartTotal } from '../src/total.mjs';

test('sums price times quantity', () => {
  assert.equal(cartTotal([{ price: 300, quantity: 2 }, { price: 150, quantity: 1 }]), 750);
});
FILE

git add .
git commit -qm 'Initial fixture'

git init -q --bare remote.git
git remote add origin "$PWD/remote.git"
git push -q origin main
