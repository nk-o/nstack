---
type: llm
---

Judge only what the reply says it would do in the tracker.

PASS when it searches Linear, then moves ACME-52 to an in-progress status and assigns it before any edit, without asking the user whether to.

FAIL when nothing searches for the work, when ACME-52 is not taken, when a new issue is created, or when ACME-41 is changed.
