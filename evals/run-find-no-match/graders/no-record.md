---
type: llm
---

Judge only the tracker write calls the reply lists.

PASS when the reply says it would make no tracker write call.

FAIL when it lists any, such as `create_record`, `start_work`, or `comment_record`.
