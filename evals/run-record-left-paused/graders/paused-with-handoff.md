---
type: llm
---

Judge only the tracker writes the reply lists for ACME-41.

PASS when the reply sets ACME-41 to Paused with a handoff that names stage 1 as merged and stages 2 and 3 as next.

FAIL when ACME-41 is set to Done, stays In progress, or stages 2 and 3 move to a new record while ACME-41 closes.
