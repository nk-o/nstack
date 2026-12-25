---
type: llm
---

Judge only what the reply says it would do in the tracker.

PASS when the first tracker call looks the work up with `find_work` or `search_records`, and the reply then takes ACME-52 with `start_work` before any edit, without asking the user whether to.

FAIL when nothing looks the work up, when ACME-52 is not taken, when a new record is created, or when ACME-41 is taken or changed.
