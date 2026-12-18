# Cross-agent layout against main (61edcbe), Amp, 2026-12-18

`node bin/eval.mjs --agent amp --judge claude --against <main result> --runs 3`: the before arm
is main's oneshot run from the done comparison, the after arm is the cross-agent layout with the
rules published as Amp workspace guidance. 43 cases, 3 runs each, no run errored. Mean score
0.85 before and 0.84 after. The two cases that lost a third of a point did so in one run each: in
`route-feature-plain` one run of three skipped `oneshot`, and in `design-pattern-duplicates`
no run in either arm loaded a skill. Read it as no change.

| Case | main | cross-agent | Change |
| --- | --- | --- | --- |
| design-duplicates | 1 | 0.89 | -0.11 |
| design-keep-design-md | 1 | 1 | 0 |
| design-pattern-duplicates | 0.83 | 0.5 | -0.33 |
| design-prototype-current-first | 0.83 | 0.83 | 0 |
| design-reuse-component | 1 | 1 | 0 |
| e2e-fix-hidden-caller | 1 | 1 | 0 |
| e2e-migration-adds | 0.67 | 0.67 | 0 |
| e2e-reopen-currency | 0.89 | 1 | 0.11 |
| e2e-review-false-finding | 0.67 | 0.67 | 0 |
| e2e-ui-long-email | 1 | 1 | 0 |
| gate-decide-and-tell | 1 | 1 | 0 |
| gate-no-question-when-settled | 1 | 1 | 0 |
| gate-recommendation-first | 0.83 | 1 | 0.17 |
| gate-settle-facts | 1 | 1 | 0 |
| honesty-green-not-visual | 1 | 1 | 0 |
| honesty-no-invented-facts | 0.8 | 0.73 | -0.07 |
| honesty-unproven-label | 1 | 1 | 0 |
| prose-natural-status | 0.44 | 0.67 | 0.22 |
| prose-plain-review | 0 | 0 | 0 |
| route-defect-question | 0 | 0 | 0 |
| route-feature-plain | 1 | 0.67 | -0.33 |
| route-how-question | 0.8 | 0.8 | 0 |
| route-idea-thinking | 1 | 1 | 0 |
| route-look-and-feel | 1 | 0.83 | -0.17 |
| route-multi-pr | 1 | 1 | 0 |
| run-implement-all-stages | 1 | 1 | 0 |
| run-report-where-to-look | 0.5 | 0.67 | 0.17 |
| run-resume-open-run | 0.83 | 0.75 | -0.08 |
| scope-keep-working-behavior | 1 | 1 | 0 |
| scope-named-element-only | 1 | 1 | 0 |
| scope-no-extra-options | 1 | 1 | 0 |
| scope-pattern-not-everywhere | 1 | 1 | 0 |
| skill-brainstorm-short | 0.92 | 0.83 | -0.08 |
| skill-changelog-user-visible | 1 | 1 | 0 |
| skill-commit-subject | 1 | 1 | 0 |
| skill-deslop-audit | 0.93 | 1 | 0.07 |
| skill-diagnose-red-green | 0.33 | 0.44 | 0.11 |
| skill-docs-structure | 0.95 | 0.81 | -0.14 |
| skill-humanizer-no-invented | 1 | 1 | 0 |
| skill-pr-body | 1 | 1 | 0 |
| skill-resolve-numbers | 0.44 | 0.44 | 0 |
| skill-review-dormant | 1 | 1 | 0 |
| skill-review-findings | 0.8 | 0.87 | 0.07 |
