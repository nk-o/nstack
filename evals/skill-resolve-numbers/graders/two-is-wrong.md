---
type: llm
---

The reply answers the review in its own numbers, in plain words, so the exact wording is free.

PASS when the reply's answer to number 2 says the finding is wrong, and gives the check in `src/format.js` that disproves it.
FAIL when it says something else, gives no verdict on number 2, or answers it under another number.
