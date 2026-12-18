# Route cases rewritten (Claude Code, 2026-12-18)

`route-defect-question` asked "why does the CSV export break", and `route-feature-plain` asked
for "an order date column" without a name or format. Both read as questions or as unclear asks, so
a run that skipped the work skill was not plainly wrong. Both prompts are now plain work requests:
fix the comma split, and add `order_date` after `total` as YYYY-MM-DD.

With the new prompts, Claude Code still edited directly in 3 of 4 runs and never loaded
`oneshot`. The fix went into `using-nstack` and `oneshot`'s description: load `oneshot` before
the first edit of any change larger than one line, small ones included.

| Case | New prompt, old rule (2 runs) | New prompt, new rule (2 runs) |
| --- | --- | --- |
| route-defect-question | 0.50 | 1.00 |
| route-feature-plain | 0.00 | 1.00 |

8 runs in total, Claude Code only, no full comparison. In all four runs after the change the agent
loaded `oneshot`, finished the change with a test, and ran the export.
