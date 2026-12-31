# Hover checked with a real pointer (this branch) against main and no set, Claude Code, Opus 5.6, 2026-12-31

Users asked again and again to recheck spacing, type, and hover on screens reported as done. The
agents had looked at still pictures. Headless Chromium also reports no mouse, so rules inside
`@media (hover: hover)` never applied in their browser. `details.mjs` in `design-review` moves a real
pointer and measures the page.

`design-finish-details` asks to finish a page with eight such defects. Two batches of two runs per arm;
the branch ran against both other arms, so it has eight runs:

| Arm | Scores | Cost per run | Time |
| --- | --- | --- | --- |
| no set | 1.00, 0.89, 0.89, 1.00 | $0.35 to $0.47 | 83 to 206 s |
| main | 0.89, 0.89, 0.89, 0.89 | $1.67 to $2.24 | 314 to 437 s |
| this branch | 1.00 in all eight | $1.52 to $1.93 | 292 to 482 s |

The gain is one defect of eight: on main the card stayed clickable only on its title. The model without
the set finds nearly everything on this small page too, for a quarter of the cost. What the case does not
show is how often the script helps on a large product screen; on one real chat screen it named the
uneven message padding a user had complained about, and the reviewers of that screen found it without
the script as well.

The second batch and the `auto-*` cases ran on 781e1c5. Later edits changed the script's edge cases, the
`card-opens` grader, which now clicks the card, and one sentence on retries in the Oner reference.

The short path in `oneshot` saves no measurable time yet. Two runs per arm, all scored 1.00:

| Case | main | this branch |
| --- | --- | --- |
| e2e-fix-hidden-caller | 39 s, $0.82 | 44 s, $0.91 |
| e2e-ui-long-email | 85 s, $1.48 | 99 s, $1.57 |
| e2e-reopen-currency | 94 s, $1.72 | 59 s, $1.06 |

The `auto-*` cases, which cover the project rules in Oner, score 1.00 on both. Their stand-in server
answers like an Oner without `edit_rule`, so they guard the older way only.
