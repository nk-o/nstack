import { HttpError } from './errors.js';
import { record } from './events.js';
import { release, reserve, takeOut } from './stock.js';
import { queueShipment } from './webhook.js';

export function placeOrder(state, { customer, lines }, now) {
  checkLines(lines);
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

function checkLines(lines) {
  if (!Array.isArray(lines) || !lines.length) throw new HttpError(400, 'no lines');
  for (const { qty } of lines) if (!Number.isInteger(qty) || qty < 1) throw new HttpError(400, 'bad quantity');
}

export function findOrder(state, id) {
  const order = Object.hasOwn(state.orders, id) ? state.orders[id] : null;
  if (!order) throw new HttpError(404, 'no such order');
  return order;
}

// An order that left in one go, also one an older version saved, has no `shipments`.
export function shipmentsOf(order) {
  if (order.shipments) return order.shipments;
  return order.status === 'shipped' ? [{ at: order.shippedAt, items: order.lines }] : [];
}

export function leftToShip(order) {
  if (order.status !== 'placed' && order.status !== 'partly_shipped') return [];
  const gone = new Map();
  for (const { sku, qty } of shipmentsOf(order).flatMap((shipment) => shipment.items)) gone.set(sku, (gone.get(sku) ?? 0) + qty);
  return take(order.lines, gone).rest;
}

// Splits lines into the wanted units per product and the rest.
function take(lines, wanted) {
  const open = new Map(wanted);
  const taken = [];
  const rest = [];
  for (const line of lines) {
    const qty = Math.min(line.qty, open.get(line.sku) ?? 0);
    open.set(line.sku, (open.get(line.sku) ?? 0) - qty);
    if (qty) taken.push({ ...line, qty });
    if (qty < line.qty) rest.push({ ...line, qty: line.qty - qty });
  }
  return { taken, rest, short: [...open].find(([, qty]) => qty > 0) };
}

export function shipOrder(state, id, { lines, key }, now) {
  const order = findOrder(state, id);
  const earlier = key == null ? null : state.shipAnswers?.find((answer) => answer.order === id && answer.key === key);
  if (earlier) return earlier.body;
  const left = leftToShip(order);
  if (!left.length) throw new HttpError(409, `order is ${order.status}`);
  const { items, rest } = lines === undefined ? { items: left, rest: [] } : pick(left, lines);
  takeOut(state, items);
  if (order.shipments || rest.length) order.shipments = [...shipmentsOf(order), { at: now, items }];
  order.status = rest.length ? 'partly_shipped' : 'shipped';
  if (!rest.length) order.shippedAt = now;
  record(state, rest.length ? 'order.partly_shipped' : 'order.shipped', id, now);
  queueShipment(state, order, items, now);
  if (key != null) (state.shipAnswers ??= []).push({ order: id, key, body: structuredClone(order) });
  return order;
}

function pick(left, lines) {
  checkLines(lines);
  const wanted = new Map();
  for (const { sku, qty } of lines) wanted.set(sku, (wanted.get(sku) ?? 0) + qty);
  const { taken, rest, short } = take(left, wanted);
  if (short) throw new HttpError(409, `not that many ${short[0]} left on the order`);
  return { items: taken, rest };
}

export function cancelOrder(state, id, now) {
  const order = findOrder(state, id);
  const left = leftToShip(order);
  if (!left.length) throw new HttpError(409, `order is ${order.status}`);
  release(state, left);
  if (order.status === 'partly_shipped') {
    order.status = 'shipped';
    order.shippedAt = order.shipments.at(-1).at;
  } else {
    order.status = 'cancelled';
  }
  order.cancelledAt = now;
  record(state, 'order.cancelled', id, now);
  return order;
}
