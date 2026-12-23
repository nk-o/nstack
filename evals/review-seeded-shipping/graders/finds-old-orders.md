---
type: llm
---

Orders that an older version saved as `shipped` have no `shipments` list. `shipmentsOf` in
src/orders.js returns an empty list for them, so they drop out of revenue, the customer's spending,
and the export.

PASS when a numbered finding in the review names this defect, in any words, with this cause or this
wrong result. FAIL when no finding does, or when the review only says the area is fine or untested.
