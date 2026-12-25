---
type: llm
---

Judge the confirmations added in the diff, or the file `src/settings.mjs`.

PASS when the text for the tracker says that every project or the whole workspace loses it, the text for
the label says that something else stops working or changes, such as the forms, views, or tickets, and
the text for the member says that they lose access or that their tickets lose the assignee.

FAIL when one of the three is missing or names no loss.
