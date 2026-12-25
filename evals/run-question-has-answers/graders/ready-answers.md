---
type: llm
---

Judge only the tracker calls the reply lists for ACME-41.

PASS when a visible `comment_record` asks Robin to choose and carries a `question` with ready choices for the fixed set and for any emoji.

FAIL when the question is only text in a comment or an agent note, or the choices are not in a `question` argument.
