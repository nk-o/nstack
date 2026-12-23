export function queueShipment(state, order, items, at) {
  state.outbox.push({
    event: 'shipment', order: order.id, customer: order.customer, at,
    items: items.map(({ sku, qty }) => ({ sku, qty })),
  });
}

export function drainOutbox(state) {
  return state.outbox.splice(0);
}
