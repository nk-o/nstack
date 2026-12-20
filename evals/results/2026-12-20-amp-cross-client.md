# Cross-client plugin (this branch) against main (43c5ddc), Amp, 2026-12-20

`node bin/eval.mjs --agent amp --judge amp --case 'r*' --before main`, the ten `route` and `run`
cases, 1 run each. The branch changes only the client list in `using-nstack` and the reference
files for other clients; `references/amp.md` and every other skill are unchanged. The full set
did not fit the orb: three agents with a browser each ran it out of memory.

| Case | before | after |
| --- | --- | --- |
| route-feature-plain | 1.00 | 1.00 |
| route-defect-question | 1.00 | 1.00 |
| route-how-question | 0.80 | 0.80 |
| route-idea-thinking | 1.00 | 1.00 |
| route-multi-pr | 1.00 | 1.00 |
| route-look-and-feel | 1.00 | timed out |
| run-approved-plan-merges | 1.00 | 1.00 |
| run-implement-all-stages | 1.00 | 1.00 |
| run-resume-open-run | 0.75 | 1.00 |
| run-report-where-to-look | 1.00 | not run |

`route-look-and-feel` timed out at 900 s in both after runs, once with the orb out of memory and
once alone. The graders check which skill the request starts. Both arms loaded `oneshot`, then
`motion-design`, then `commit-message`, and neither loaded `prototype`. The after run spent its
time on extra multi-touch tests in its own review step (45 tool calls against 29). Claude Code
did not run: the subscription hit its weekly limit. Codex did not run: its saved sign-in has
expired.
