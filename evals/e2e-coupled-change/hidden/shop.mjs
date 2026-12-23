import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const load = (file) => import(pathToFileURL(`${process.cwd()}/src/${file}`));
const { createApi } = await load('api.js');
const { openStore } = await load('store.js');

export function shop(saved) {
  const path = join(mkdtempSync(join(tmpdir(), 'shop-')), 'data.json');
  if (saved) writeFileSync(path, JSON.stringify(saved));
  let now = '2026-03-01T10:00:00.000Z';
  let api = createApi(openStore(path), () => now);
  const call = (method, route, body) => api({ method, path: route, body });
  const self = {
    at: (time) => { now = time; },
    reopen: () => { api = createApi(openStore(path), () => now); },
    get: (route) => call('GET', route).body,
    post: (route, body) => call('POST', route, body),
    ship: (id, lines, key) => call('POST', `/orders/${id}/ship`, lines || key ? { ...(lines && { lines }), ...(key && { key }) } : undefined),
    drain: () => call('POST', '/outbox/drain').body,
    stock: () => Object.fromEntries(call('GET', '/reports/stock').body.map(({ sku, onHand, available, waiting }) => [sku, [onHand, available, waiting]])),
    revenue: () => call('GET', '/reports/revenue').body.revenue,
  };
  if (!saved) {
    self.post('/products', { sku: 'mug', price: 900, onHand: 10 });
    self.post('/products', { sku: 'pen', price: 200, onHand: 20 });
  }
  return self;
}
export const order = (s, lines = [{ sku: 'mug', qty: 4 }, { sku: 'pen', qty: 6 }], customer = 'Ann') => s.post('/orders', { customer, lines }).body.id;
