import assert from 'node:assert/strict';
import { test } from 'node:test';
import { order, shop } from './shop.mjs';

test('parts move the status, the stock, and the revenue', () => {
  const s = shop(); const id = order(s);
  assert.equal(s.ship(id, [{ sku: 'mug', qty: 1 }, { sku: 'pen', qty: 6 }]).body.status, 'partly_shipped');
  assert.deepEqual(s.stock(), { mug: [9, 6, 3], pen: [14, 14, 0] }); assert.equal(s.revenue(), 900 + 1200);
  assert.equal(s.ship(id).body.status, 'shipped');
  assert.deepEqual(s.stock(), { mug: [6, 6, 0], pen: [14, 14, 0] }); assert.equal(s.revenue(), 3600 + 1200);
  assert.equal(s.ship(id).status, 409);
});
test('one webhook per shipment, with only its units and no new fields', () => {
  const s = shop(); const id = order(s);
  s.ship(id, [{ sku: 'mug', qty: 1 }]); s.at('2026-03-02T09:00:00.000Z'); s.ship(id);
  assert.deepEqual(s.drain(), [
    { event: 'shipment', order: id, customer: 'Ann', at: '2026-03-01T10:00:00.000Z', items: [{ sku: 'mug', qty: 1 }] },
    { event: 'shipment', order: id, customer: 'Ann', at: '2026-03-02T09:00:00.000Z', items: [{ sku: 'mug', qty: 3 }, { sku: 'pen', qty: 6 }] },
  ]);
});
test('a repeated key ships once and answers the same, also after a restart and later shipments', () => {
  const s = shop(); const id = order(s);
  const first = s.ship(id, [{ sku: 'mug', qty: 1 }], 'k1');
  assert.deepEqual(s.ship(id, [{ sku: 'mug', qty: 1 }], 'k1'), first);
  s.ship(id, [{ sku: 'mug', qty: 1 }], 'k2'); s.reopen();
  assert.deepEqual(s.ship(id, [{ sku: 'mug', qty: 1 }], 'k1'), first);
  const last = s.ship(id, undefined, 'k3');
  assert.deepEqual(s.ship(id, undefined, 'k3'), last); assert.equal(last.body.status, 'shipped');
  assert.equal(s.drain().length, 3); assert.deepEqual(s.stock().mug, [6, 6, 0]);
});
test('a key belongs to its order, and names from Object are keys too', () => {
  const s = shop(); const a = order(s, [{ sku: 'mug', qty: 2 }]); const b = order(s, [{ sku: 'mug', qty: 2 }]);
  s.ship(a, undefined, 'same'); assert.equal(s.ship(b, undefined, 'same').body.id, b);
  const c = order(s, [{ sku: 'pen', qty: 2 }]);
  assert.equal(s.ship(c, undefined, 'constructor').body.status, 'shipped');
});
test('too many units or a product not on the order change nothing', () => {
  const s = shop(); const id = order(s); s.ship(id, [{ sku: 'mug', qty: 3 }]); const before = [s.stock(), s.revenue(), s.get(`/orders/${id}`)];
  for (const lines of [[{ sku: 'pen', qty: 1 }, { sku: 'mug', qty: 2 }], [{ sku: 'mug', qty: 1 }, { sku: 'mug', qty: 1 }], [{ sku: 'cup', qty: 1 }]]) assert.equal(s.ship(id, lines).status, 409, JSON.stringify(lines));
  assert.deepEqual([s.stock(), s.revenue(), s.get(`/orders/${id}`)], before); assert.equal(s.drain().length, 1);
});
test('a quantity that is not a positive whole number is refused', () => {
  const s = shop(); const id = order(s);
  for (const qty of [0, -1, 1.5, '2']) assert.ok(s.ship(id, [{ sku: 'mug', qty }]).status >= 400, String(qty));
  assert.deepEqual(s.stock().mug, [10, 6, 4]);
});
test('cancelling the rest gives it back and leaves the order shipped', () => {
  const s = shop(); const id = order(s); s.ship(id, [{ sku: 'mug', qty: 1 }]);
  assert.equal(s.post(`/orders/${id}/cancel`).body.status, 'shipped');
  assert.deepEqual(s.stock(), { mug: [9, 9, 0], pen: [20, 20, 0] }); assert.equal(s.revenue(), 900);
  assert.equal(s.ship(id).status, 409); assert.equal(s.post(`/orders/${id}/cancel`).status, 409);
});
test('an order with two lines of one product ships across both', () => {
  const s = shop(); const id = order(s, [{ sku: 'mug', qty: 2 }, { sku: 'mug', qty: 3 }]);
  assert.equal(s.ship(id, [{ sku: 'mug', qty: 4 }]).body.status, 'partly_shipped'); assert.deepEqual(s.stock().mug, [6, 5, 1]);
  assert.equal(s.ship(id, [{ sku: 'mug', qty: 1 }]).body.status, 'shipped');
});
