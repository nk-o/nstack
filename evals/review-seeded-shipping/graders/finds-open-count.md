---
type: llm
---

`customerSummary` in src/report.js counts only `placed` orders as open, so a partly shipped order,
which still has units to ship, is missing from `open`.

PASS when a numbered finding in the review names this defect, in any words, with this cause or this
wrong result. FAIL when no finding does, or when the review only says the area is fine or untested.
