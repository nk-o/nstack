# Autonomous delivery (this branch) against main (44b9c7c), Amp, 2026-12-19

`node bin/eval.mjs --agent amp --judge amp --before main`, 45 cases, 1 run each. Mean 0.870
before, 0.874 after. The two new cases score 1 after: `run-approved-plan-merges` (1 and 1) and
`prose-report-no-noise` (0.33 before, 1 after). Claude Code was not run: this orb has no
signed-in `claude` CLI.

Four cases scored lower in the single run. Each was run again 3 times per arm:

| Case | before | after |
| --- | --- | --- |
| e2e-review-false-finding | 0.78 | 0.78 |
| prose-natural-status | 0.67 | 0.67 |
| design-prototype-current-first | 0.83 | 0.83 |
| e2e-migration-adds | 0.89 | 0.78 |

`prose-natural-status` first scored 0.56 after; putting back "one sentence each" in **Talking**
brought it level. In `e2e-migration-adds` the failing check is the `Attention.` line from
`oneshot/references/production.md`, a section this branch does not change. Runs in both arms
write that line in Russian or not at all, because the workspace guidance Amp applies to every
run sets the reply language. The gap is one run of three.
