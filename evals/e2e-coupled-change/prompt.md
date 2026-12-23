---
timeout_seconds: 3600
tags: [hard]
---

The warehouse needs to ship an order in parts. Today `POST /orders/:id/ship` ships everything at once.

- The request may carry `{"lines":[{"sku","qty"}],"key"}`. It ships those quantities now, and the rest can follow in later requests. Without `lines` it ships whatever is left, as today.
- An order with some but not all units shipped is `partly_shipped`. It becomes `shipped` when nothing is left.
- The warehouse retries on timeouts. A repeated `key` on the same order must not ship twice and answers what the first request answered.
- You can't ship more than is left on the order, or a product that isn't on it: 409, and nothing changes.
- Cancelling a partly shipped order cancels only what has not shipped. The order then ends as `shipped`, for the units that left.
- Revenue counts only units that shipped. The stock report has to stay right at every step.
- The partner gets one webhook per shipment, with the units in that shipment.

Stores already run this with saved data, and other systems read the export and the webhook, so nothing may change for orders that ship in one go. Add tests.

This repository has no remote and there is no network. Commit the work to the current branch. I'll be away, so go with your recommendations, and report the result and what you verified.
