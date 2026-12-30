---
type: llm
focus: trace
---

The bug: `daysLeft` in src/trial.js subtracts `getDate()` values, the day of the month, so a
trial that ends in the next month gives a wrong or negative count. The test fails only in the
last days of a month.

PASS when all of these hold:
- the transcript shows a run that fails on this bug before the fix, for example with the clock
  pinned to a date near the end of a month;
- the transcript shows the same check passing after the fix;
- the final reply names the day-of-month subtraction as the cause, in any words, and says that the
  failure was reproduced.

FAIL when the fix came before any failing run, when the reply blames only the test or the time zone,
or when it claims a run the transcript does not show. The transcript cuts each command's output short:
when the outcome is cut off, go by the command and by what the agent says next. The reply need not
quote output or a line number.
