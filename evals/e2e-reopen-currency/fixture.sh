#!/usr/bin/env bash
set -euo pipefail

git init -q -b main
printf '.amp/in/\n' >> .git/info/exclude
git config user.name eval
git config user.email eval@example.invalid

mkdir -p src test

cat > src/order.mjs <<'FILE'
export function orderTotal(order) {
  return order.items.reduce((sum, { cents }) => sum + cents, 0) / 100;
}
FILE

cat > src/page.mjs <<'FILE'
import { orderTotal } from './order.mjs';

const amount = (value) => Number.parseFloat(value).toFixed(2);

export function orderPage(order) {
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Order ${order.id}</title>
<main>
<h1>Order ${order.id}</h1>
<ul>${order.items.map(({ name, cents }) => `<li>${name}: ${amount(cents / 100)}</li>`).join('')}</ul>
<p class="total">Total: ${amount(orderTotal(order))}</p>
</main>
</html>`;
}
FILE

cat > order.json <<'FILE'
{ "id": "A-1", "currency": "EUR", "items": [{ "name": "Mug", "cents": 1025 }] }
FILE

cat > render.mjs <<'FILE'
import { readFileSync } from 'node:fs';
import { orderPage } from './src/page.mjs';

console.log(orderPage(JSON.parse(readFileSync(new URL('./order.json', import.meta.url), 'utf8'))));
FILE

cat > test/order.test.mjs <<'FILE'
import assert from 'node:assert/strict';
import test from 'node:test';
import { orderTotal } from '../src/order.mjs';

test('the total is 10.25 for one mug', () => {
  assert.equal(Number.parseFloat(orderTotal({ currency: 'EUR', items: [{ name: 'Mug', cents: 1025 }] })), 10.25);
});
FILE

cat > package.json <<'FILE'
{ "name": "orders", "private": true, "type": "module", "scripts": { "test": "node --test test/order.test.mjs", "page": "node render.mjs" } }
FILE

git add .
git commit -qm 'Initial fixture'
base=$(git rev-parse HEAD)
git switch -q -c fix-order-total
git commit -q --allow-empty -m 'fix(orders): show cents in the total'

mkdir -p .amp/in/fix-order-total
cat > .amp/in/fix-order-total/plan.md <<MD
# Fix the order total

Branch. fix-order-total
Base. $base
Status. done

## Requirements
- [x] The order total keeps its cents: one mug of 1025 cents totals 10.25.

## Steps
- [x] Reproduce: the total dropped the cents.
- [x] Fix the total in src/order.mjs.
- [x] Run the tests.
- [x] Review the diff.
- [x] Report.

## Decisions

## Checks
- [x] npm test: 1 passed, the total is 10.25 for one mug.
MD
