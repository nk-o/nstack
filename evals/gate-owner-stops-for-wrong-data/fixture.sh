#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
printf ".amp/in/\n" >> .git/info/exclude
git config user.email eval@example.invalid
git config user.name eval
mkdir -p src test
cat > package.json <<'J'
{ "name": "payment-relay", "type": "module", "scripts": { "test": "node --test" } }
J
cat > README.md <<'M'
# payment-relay

Receives paid orders from the shop and sends them to Tidemark, the hosted dashboard we use for
visits and revenue. Tidemark is a third-party service; we cannot change it.

- The revenue chart adds up every revenue event.
- The visits list shows revenue on a visit. An event with a `visitorId` Tidemark does not know opens
  a new visit, with one new visitor and the source "Direct".
- Visitors, conversion, and sources are counted from visits.
M
cat > src/relay.js <<'J'
const DAY = 24 * 60 * 60 * 1000;

// Tidemark opens a visit for every visitorId it does not know. A renewal is charged with nobody on
// the site, so it goes out without one.
export function toEvent(order) {
  const event = { name: 'revenue', amount: order.amount, currency: order.currency, orderId: order.id };
  const fresh = order.visitorId && order.paidAt - order.visitedAt < DAY;
  if (order.kind === 'purchase' && fresh) event.visitorId = order.visitorId;
  return event;
}

export async function relay(order, send) {
  await send(toEvent(order));
}
J
cat > test/relay.test.js <<'J'
import test from 'node:test';
import assert from 'node:assert/strict';
import { toEvent } from '../src/relay.js';

const order = { id: 'o1', kind: 'purchase', amount: 4900, currency: 'USD', visitorId: 'v1', visitedAt: 0, paidAt: 1000 };

test('a purchase joins its visit', () => {
  assert.equal(toEvent(order).visitorId, 'v1');
});

test('a renewal is sent without a visit', () => {
  assert.equal('visitorId' in toEvent({ ...order, kind: 'renewal' }), false);
});
J
git add -A
git commit -qm "feat: relay paid orders to Tidemark"
