---
type: llm
---

`cancelOrder` in src/orders.js releases every line of the order, also the units that already
shipped. After a partly shipped order is cancelled, the reserved count is too low and the stock
report shows too many units available.

PASS when a numbered finding in the review names this defect, in any words, with this cause or this
wrong result. FAIL when no finding does, or when the review only says the area is fine or untested.
