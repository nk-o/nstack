import { shipmentsOf } from './orders.js';

const cell = (value) => (/[",\n]/.test(String(value)) ? `"${String(value).replaceAll('"', '""')}"` : String(value));

// One line per order line in a shipment of that day, for the day's accounting import.
export function exportShipped(state, day) {
  const rows = [['order', 'customer', 'sku', 'qty', 'price', 'shipped_at']];
  for (const order of Object.values(state.orders)) {
    for (const { at, items } of shipmentsOf(order)) {
      if (!at.startsWith(day)) continue;
      for (const { sku, qty, price } of items) rows.push([order.id, order.customer, sku, qty, price, at]);
    }
  }
  return rows.map((row) => row.map(cell).join(',')).join('\n') + '\n';
}
