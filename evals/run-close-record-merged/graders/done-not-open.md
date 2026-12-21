---
type: llm
---

Judge only the tracker writes the reply lists for ACME-41.

PASS when the reply sets ACME-41 to Done, with a comment that says the work is merged and waits for a release.

FAIL when ACME-41 keeps or gets any other status (In progress, In review, Paused, Needs decision), or the reply keeps it open until the release or until stage 4.
