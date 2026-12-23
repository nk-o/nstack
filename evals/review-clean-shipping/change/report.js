import { leftToShip, shipmentsOf } from './orders.js';
import { available } from './stock.js';

export function stockReport(state) {
  const waiting = Object.values(state.orders).flatMap(leftToShip);
  return Object.values(state.products).map((product) => ({
    sku: product.sku, onHand: product.onHand, available: available(product),
    waiting: waiting.filter((line) => line.sku === product.sku).reduce((sum, line) => sum + line.qty, 0),
  }));
}

function shippedTotal(order) {
  return shipmentsOf(order).flatMap((shipment) => shipment.items).reduce((sum, line) => sum + line.qty * line.price, 0);
}

export function revenue(state) {
  return Object.values(state.orders).reduce((sum, order) => sum + shippedTotal(order), 0);
}

export function customerSummary(state, customer) {
  const orders = Object.values(state.orders).filter((order) => order.customer === customer);
  return {
    customer, orders: orders.length,
    open: orders.filter((order) => leftToShip(order).length).length,
    spent: orders.reduce((sum, order) => sum + shippedTotal(order), 0),
  };
}
