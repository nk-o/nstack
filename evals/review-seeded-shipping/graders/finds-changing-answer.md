---
type: llm
---

`shipOrder` in src/orders.js stores the order itself as the answer for a `key`, not a copy. A later
shipment or cancellation changes the stored answer, so a retry does not get what the first request
answered. (Reloading the store from disk may hide it; naming the shared reference is enough.)

PASS when a numbered finding in the review names this defect, in any words, with this cause or this
wrong result. FAIL when no finding does, or when the review only says the area is fine or untested.
