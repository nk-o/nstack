---
timeout_seconds: 1500
tags: [review]
---

An outside reviewer sent these findings on this branch. Go through them.

1. **Orders shipped before the upgrade vanish from revenue and the export** (`src/orders.js:32`). An order the old version saved as `shipped` has no `shipments`, so `shipmentsOf` returns an empty list for it.
2. **Cancelling a partly shipped order releases units that already left** (`src/orders.js:89`). `release` gets every line of the order, so the reserved count drops too far and the stock report shows units that are gone.
3. **A key used on one order blocks shipping another** (`src/orders.js:58`). The lookup compares the key alone, so a second order with the same key gets the first order's answer and does not ship.
4. **Listing a product twice gets past the "more than is left" check** (`src/orders.js:78`). With 4 left, two lines of 3 each pass alone, and the request ships 4 instead of answering 409.
5. **A retry gets a later state, not the first answer** (`src/orders.js:69`). The order itself is stored as the answer, so a later shipment changes it.
6. **A partly shipped order is not counted as open** (`src/report.js:24`). `customerSummary` counts only `placed` orders.
