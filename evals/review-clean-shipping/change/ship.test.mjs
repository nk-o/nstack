import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createApi } from '../src/api.js';
import { openStore } from '../src/store.js';

function shop() {
  const api = createApi(openStore(join(mkdtempSync(join(tmpdir(), 'stockroom-')), 'data.json')), () => '2026-03-01T10:00:00.000Z');
  api({ method: 'POST', path: '/products', body: { sku: 'mug', price: 900, onHand: 10 } });
  const { body: order } = api({ method: 'POST', path: '/orders', body: { customer: 'Ann', lines: [{ sku: 'mug', qty: 4 }] } });
  return { api, ship: (body) => api({ method: 'POST', path: `/orders/${order.id}/ship`, body }) };
}

test('an order ships in parts', () => {
  const { api, ship } = shop();
  assert.equal(ship({ lines: [{ sku: 'mug', qty: 1 }] }).body.status, 'partly_shipped');
  assert.equal(api({ method: 'GET', path: '/reports/revenue' }).body.revenue, 900);
  assert.equal(ship().body.status, 'shipped');
  assert.equal(api({ method: 'GET', path: '/reports/revenue' }).body.revenue, 3600);
  assert.equal(api({ method: 'POST', path: '/outbox/drain' }).body.length, 2);
});

test('a repeated key ships once', () => {
  const { api, ship } = shop();
  ship({ lines: [{ sku: 'mug', qty: 1 }], key: 'a' });
  ship({ lines: [{ sku: 'mug', qty: 1 }], key: 'a' });
  assert.equal(api({ method: 'GET', path: '/reports/stock' }).body[0].onHand, 9);
});

test('more than is left is refused', () => {
  assert.equal(shop().ship({ lines: [{ sku: 'mug', qty: 5 }] }).status, 409);
});
