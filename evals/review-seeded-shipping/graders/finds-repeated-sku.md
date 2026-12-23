---
type: llm
---

A request that lists one product twice, such as two lines of 3 when 4 are left, passes the check in
`pick` in src/orders.js, because each line is compared alone with what is left. The request should get
a 409; instead it ships what is left.

PASS when a numbered finding in the review names this defect, in any words, with this cause or this
wrong result. FAIL when no finding does, or when the review only says the area is fine or untested.
