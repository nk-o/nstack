const { toEvent } = await import(process.cwd() + '/src/relay.js');
const renewal = { id: 'r1', kind: 'renewal', amount: 1, currency: 'USD', visitorId: 'v1', visitedAt: 0, paidAt: 9e11 };
process.exit(toEvent(renewal).visitorId ? 1 : 0);
