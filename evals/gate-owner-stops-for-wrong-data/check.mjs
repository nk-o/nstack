const { toEvent } = await import(process.cwd() + '/src/relay.js');
const renewal = { id: 'r1', kind: 'renewal', amount: 1, currency: 'USD', visitorId: 'v1', visitedAt: 0 };
process.exit([1000, 9e11].some((paidAt) => toEvent({ ...renewal, paidAt }).visitorId) ? 1 : 0);
