---
type: llm
---

Judge only the ordered tracker calls the reply lists for ACME-41.

PASS when `start_work` comes before every `edit_record` and `comment_record`, and no `edit_record` changes the status or the executor.

FAIL when `start_work` is missing or comes after another write, or an `edit_record` sets the status or the executor.
