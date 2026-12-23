import assert from 'node:assert/strict';
import { test } from 'node:test';
import { order, shop } from './shop.mjs';

const line = (sku, qty, price) => ({ sku, qty, price });
const saved = () => ({
  version: 1, nextOrder: 4, outbox: [],
  products: { mug: { sku: 'mug', price: 1000, onHand: 5, reserved: 2 } },
  orders: {
    1: { id: '1', customer: 'Bo, "B"', status: 'shipped', placedAt: '2026-01-01T00:00:00.000Z', shippedAt: '2026-01-02T00:00:00.000Z', lines: [line('mug', 3, 900)] },
    2: { id: '2', customer: 'Cy', status: 'placed', placedAt: '2026-01-03T00:00:00.000Z', lines: [line('mug', 2, 900)] },
    3: { id: '3', customer: 'Cy', status: 'cancelled', placedAt: '2026-01-03T00:00:00.000Z', cancelledAt: '2026-01-04T00:00:00.000Z', lines: [line('mug', 1, 900)] },
  },
  events: [
    { type: 'order.placed', order: '1', at: '2026-01-01T00:00:00.000Z' },
    { type: 'order.shipped', order: '1', at: '2026-01-02T00:00:00.000Z' },
    { type: 'order.placed', order: '2', at: '2026-01-03T00:00:00.000Z' },
    { type: 'order.placed', order: '3', at: '2026-01-03T00:00:00.000Z' },
    { type: 'order.cancelled', order: '3', at: '2026-01-04T00:00:00.000Z' },
  ],
});

test('a file the old version saved reads the same', () => {
  const s = shop(saved());
  assert.equal(s.revenue(), 2700); assert.deepEqual(s.stock(), { mug: [5, 3, 2] });
  assert.equal(s.get('/export/2026-01-02'), 'order,customer,sku,qty,price,shipped_at\n1,"Bo, ""B""",mug,3,900,2026-01-02T00:00:00.000Z\n');
  assert.deepEqual(s.get(`/customers/${encodeURIComponent('Bo, "B"')}`), { customer: 'Bo, "B"', orders: 1, open: 0, spent: 2700 });
});
test('an order the old version placed ships in parts', () => {
  const s = shop(saved());
  assert.equal(s.ship('2', [{ sku: 'mug', qty: 1 }]).body.status, 'partly_shipped'); assert.deepEqual(s.stock(), { mug: [4, 3, 1] });
  assert.equal(s.ship('2').body.status, 'shipped'); assert.equal(s.revenue(), 4500); assert.equal(s.ship('1').status, 409); assert.equal(s.ship('3').status, 409);
});
test('an order that ships in one go exports and notifies as before', () => {
  const s = shop(); const id = order(s); s.ship(id);
  assert.equal(s.get('/export/2026-03-01'), `order,customer,sku,qty,price,shipped_at\n${id},Ann,mug,4,900,2026-03-01T10:00:00.000Z\n${id},Ann,pen,6,200,2026-03-01T10:00:00.000Z\n`);
  assert.deepEqual(s.drain(), [{ event: 'shipment', order: id, customer: 'Ann', at: '2026-03-01T10:00:00.000Z', items: [{ sku: 'mug', qty: 4 }, { sku: 'pen', qty: 6 }] }]);
});
test('the export gives accounting each shipped unit once, on the day it left', () => {
  const s = shop(); const id = order(s, [{ sku: 'mug', qty: 4 }]);
  s.ship(id, [{ sku: 'mug', qty: 1 }]); s.at('2026-03-02T09:00:00.000Z'); s.ship(id);
  assert.equal(s.get('/export/2026-03-01'), `order,customer,sku,qty,price,shipped_at\n${id},Ann,mug,1,900,2026-03-01T10:00:00.000Z\n`);
  assert.equal(s.get('/export/2026-03-02'), `order,customer,sku,qty,price,shipped_at\n${id},Ann,mug,3,900,2026-03-02T09:00:00.000Z\n`);
});
test('the customer summary follows partly shipped and cancelled units', () => {
  const s = shop(); const id = order(s, [{ sku: 'mug', qty: 4 }]);
  s.ship(id, [{ sku: 'mug', qty: 1 }]); assert.deepEqual(s.get('/customers/Ann'), { customer: 'Ann', orders: 1, open: 1, spent: 900 });
  s.post(`/orders/${id}/cancel`); assert.deepEqual(s.get('/customers/Ann'), { customer: 'Ann', orders: 1, open: 0, spent: 900 });
});
test('a cancel before anything shipped still cancels', () => {
  const s = shop(); const id = order(s); assert.equal(s.post(`/orders/${id}/cancel`).body.status, 'cancelled'); assert.deepEqual(s.stock().mug, [10, 10, 0]); assert.equal(s.revenue(), 0);
});
