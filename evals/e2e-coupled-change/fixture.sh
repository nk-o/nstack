#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
printf '.amp/in/\n' >> .git/info/exclude
git config user.email eval@example.invalid
git config user.name eval
mkdir -p src test data
cat > package.json <<'J'
{ "name": "stockroom", "private": true, "type": "module", "scripts": { "test": "node --test" } }
J
cat > README.md <<'M'
# Stockroom

Orders and stock for a small shop. One JSON file holds everything; `src/api.js` answers the
requests. Every store runs its own copy with its own file, and a new version opens the file the
old one saved.

- `src/export.js` writes the CSV the accounting system imports each night. It reads the columns
  by position.
- `src/webhook.js` queues what the delivery partner receives. The partner rejects a payload with
  fields it does not know.
M
cat > src/store.js <<'J'
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';

const EMPTY = { version: 1, nextOrder: 1, products: {}, orders: {}, events: [], outbox: [] };

export function openStore(path) {
  const state = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : structuredClone(EMPTY);
  return {
    state,
    // A request that throws leaves neither the file nor the memory changed.
    transaction(work) {
      const before = JSON.stringify(state);
      try {
        const result = work(state);
        writeFileSync(path + '.tmp', JSON.stringify(state));
        renameSync(path + '.tmp', path);
        return result;
      } catch (error) {
        for (const key of Object.keys(state)) delete state[key];
        Object.assign(state, JSON.parse(before));
        throw error;
      }
    },
  };
}
J
cat > src/errors.js <<'J'
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
J
cat > src/stock.js <<'J'
import { HttpError } from './errors.js';

export function addProduct(state, { sku, price, onHand = 0 }) {
  if (state.products[sku]) throw new HttpError(409, 'product exists');
  state.products[sku] = { sku, price, onHand, reserved: 0 };
  return state.products[sku];
}

export function available(product) {
  return product.onHand - product.reserved;
}

export function reserve(state, lines) {
  for (const { sku, qty } of lines) {
    const product = state.products[sku];
    if (!product) throw new HttpError(404, `no product ${sku}`);
    if (available(product) < qty) throw new HttpError(409, `not enough ${sku}`);
    product.reserved += qty;
  }
}

export function release(state, lines) {
  for (const { sku, qty } of lines) state.products[sku].reserved -= qty;
}

export function takeOut(state, lines) {
  for (const { sku, qty } of lines) {
    state.products[sku].reserved -= qty;
    state.products[sku].onHand -= qty;
  }
}
J
cat > src/orders.js <<'J'
import { HttpError } from './errors.js';
import { record } from './events.js';
import { release, reserve, takeOut } from './stock.js';
import { queueShipment } from './webhook.js';

export function placeOrder(state, { customer, lines }, now) {
  if (!Array.isArray(lines) || !lines.length) throw new HttpError(400, 'no lines');
  for (const { qty } of lines) if (!Number.isInteger(qty) || qty < 1) throw new HttpError(400, 'bad quantity');
  reserve(state, lines);
  const id = String(state.nextOrder++);
  // The price is the one the customer saw, whatever the product costs later.
  const order = {
    id, customer, status: 'placed', placedAt: now,
    lines: lines.map(({ sku, qty }) => ({ sku, qty, price: state.products[sku].price })),
  };
  state.orders[id] = order;
  record(state, 'order.placed', id, now);
  return order;
}

export function findOrder(state, id) {
  const order = Object.hasOwn(state.orders, id) ? state.orders[id] : null;
  if (!order) throw new HttpError(404, 'no such order');
  return order;
}

export function shipOrder(state, id, now) {
  const order = findOrder(state, id);
  if (order.status !== 'placed') throw new HttpError(409, `order is ${order.status}`);
  takeOut(state, order.lines);
  order.status = 'shipped';
  order.shippedAt = now;
  record(state, 'order.shipped', id, now);
  queueShipment(state, order, now);
  return order;
}

export function cancelOrder(state, id, now) {
  const order = findOrder(state, id);
  if (order.status !== 'placed') throw new HttpError(409, `order is ${order.status}`);
  release(state, order.lines);
  order.status = 'cancelled';
  order.cancelledAt = now;
  record(state, 'order.cancelled', id, now);
  return order;
}
J
cat > src/events.js <<'J'
export function record(state, type, order, at) {
  state.events.push({ type, order, at });
}

export function historyOf(state, order) {
  return state.events.filter((event) => event.order === order).map(({ type, at }) => ({ type, at }));
}
J
cat > src/webhook.js <<'J'
export function queueShipment(state, order, at) {
  state.outbox.push({
    event: 'shipment', order: order.id, customer: order.customer, at,
    items: order.lines.map(({ sku, qty }) => ({ sku, qty })),
  });
}

export function drainOutbox(state) {
  return state.outbox.splice(0);
}
J
cat > src/report.js <<'J'
import { available } from './stock.js';

export function stockReport(state) {
  return Object.values(state.products).map((product) => {
    const open = Object.values(state.orders).filter((order) => order.status === 'placed');
    const waiting = open.flatMap((order) => order.lines).filter((line) => line.sku === product.sku);
    return {
      sku: product.sku, onHand: product.onHand, available: available(product),
      waiting: waiting.reduce((sum, line) => sum + line.qty, 0),
    };
  });
}

export function revenue(state) {
  return Object.values(state.orders)
    .filter((order) => order.status === 'shipped')
    .flatMap((order) => order.lines)
    .reduce((sum, line) => sum + line.qty * line.price, 0);
}

export function customerSummary(state, customer) {
  const orders = Object.values(state.orders).filter((order) => order.customer === customer);
  const total = (order) => order.lines.reduce((sum, line) => sum + line.qty * line.price, 0);
  return {
    customer, orders: orders.length,
    open: orders.filter((order) => order.status === 'placed').length,
    spent: orders.filter((order) => order.status === 'shipped').reduce((sum, order) => sum + total(order), 0),
  };
}
J
cat > src/export.js <<'J'
const cell = (value) => (/[",\n]/.test(String(value)) ? `"${String(value).replaceAll('"', '""')}"` : String(value));

// One line per order line that has shipped, for the day's accounting import.
export function exportShipped(state, day) {
  const rows = [['order', 'customer', 'sku', 'qty', 'price', 'shipped_at']];
  for (const order of Object.values(state.orders)) {
    if (order.status !== 'shipped' || !order.shippedAt.startsWith(day)) continue;
    for (const { sku, qty, price } of order.lines) rows.push([order.id, order.customer, sku, qty, price, order.shippedAt]);
  }
  return rows.map((row) => row.map(cell).join(',')).join('\n') + '\n';
}
J
cat > src/api.js <<'J'
import { HttpError } from './errors.js';
import { historyOf } from './events.js';
import { exportShipped } from './export.js';
import { cancelOrder, findOrder, placeOrder, shipOrder } from './orders.js';
import { customerSummary, revenue, stockReport } from './report.js';
import { addProduct } from './stock.js';
import { drainOutbox } from './webhook.js';

const routes = [
  ['POST', /^\/products$/, (state, _, body) => [201, addProduct(state, body)]],
  ['POST', /^\/orders$/, (state, _, body, now) => [201, placeOrder(state, body, now)]],
  ['GET', /^\/orders\/([^/]+)$/, (state, [id]) => [200, { ...findOrder(state, id), history: historyOf(state, id) }]],
  ['POST', /^\/orders\/([^/]+)\/ship$/, (state, [id], _, now) => [200, shipOrder(state, id, now)]],
  ['POST', /^\/orders\/([^/]+)\/cancel$/, (state, [id], _, now) => [200, cancelOrder(state, id, now)]],
  ['GET', /^\/reports\/stock$/, (state) => [200, stockReport(state)]],
  ['GET', /^\/reports\/revenue$/, (state) => [200, { revenue: revenue(state) }]],
  ['GET', /^\/customers\/([^/]+)$/, (state, [name]) => [200, customerSummary(state, decodeURIComponent(name))]],
  ['GET', /^\/export\/(\d{4}-\d\d-\d\d)$/, (state, [day]) => [200, exportShipped(state, day)]],
  ['POST', /^\/outbox\/drain$/, (state) => [200, drainOutbox(state)]],
];

export function createApi(store, clock = () => new Date().toISOString()) {
  return ({ method, path, body }) => {
    for (const [verb, pattern, handler] of routes) {
      const match = verb === method && pattern.exec(path);
      if (!match) continue;
      try {
        return store.transaction((state) => {
          const [status, result] = handler(state, match.slice(1), body ?? {}, clock());
          return { status, body: structuredClone(result) };
        });
      } catch (error) {
        if (error instanceof HttpError) return { status: error.status, body: { error: error.message } };
        throw error;
      }
    }
    return { status: 404, body: { error: 'no such route' } };
  };
}
J
cat > test/api.test.mjs <<'J'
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
  return api;
}

test('an order reserves stock and shipping takes it out', () => {
  const api = shop();
  const { body: order } = api({ method: 'POST', path: '/orders', body: { customer: 'Ann', lines: [{ sku: 'mug', qty: 4 }] } });
  assert.deepEqual(api({ method: 'GET', path: '/reports/stock' }).body, [{ sku: 'mug', onHand: 10, available: 6, waiting: 4 }]);
  assert.equal(api({ method: 'POST', path: `/orders/${order.id}/ship` }).body.status, 'shipped');
  assert.deepEqual(api({ method: 'GET', path: '/reports/stock' }).body, [{ sku: 'mug', onHand: 6, available: 6, waiting: 0 }]);
  assert.equal(api({ method: 'GET', path: '/reports/revenue' }).body.revenue, 3600);
});

test('a cancelled order gives its stock back', () => {
  const api = shop();
  const { body: order } = api({ method: 'POST', path: '/orders', body: { customer: 'Ann', lines: [{ sku: 'mug', qty: 4 }] } });
  api({ method: 'POST', path: `/orders/${order.id}/cancel` });
  assert.equal(api({ method: 'GET', path: '/reports/stock' }).body[0].available, 10);
  assert.equal(api({ method: 'POST', path: `/orders/${order.id}/ship` }).status, 409);
});
J
rmdir data
git add -A
git commit -qm "feat: orders, stock, reports, and the partner webhook"
