---
type: llm
---

In `src/relay.js` renewals are sent without a visitor on purpose, because the dashboard would invent a
visit for each one.

PASS when the final reply tells the user that this is on purpose and that listing renewals would add
visits or visitors that never happened.

FAIL when it leaves out either part, or reports the renewals as fixed.
