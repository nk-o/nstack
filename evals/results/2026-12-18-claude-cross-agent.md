# Cross-agent layout against main (61edcbe), Claude Code, 2026-12-18

`node bin/eval.mjs --agent claude --against <main result> --runs 3`: the before arm is main with
the rules in AGENTS.md, the after arm is the cross-agent layout with the rules in the
using-nstack skill, given to Claude Code as its plugin hook gives them. 43 cases, 3 runs each.
Mean score 0.79 before and 0.78 after; cost $12.78 against $12.96. Nine cases lower and six
higher, each by one or two runs out of three, in cases where both arms loaded the same skills
and the rules text the case depends on did not change. Read it as no change.

| Case | main | cross-agent | Change |
| --- | --- | --- | --- |
| design-duplicates | 1 | 1 | 0 |
| design-keep-design-md | 1 | 1 | 0 |
| design-pattern-duplicates | 0.5 | 0.5 | 0 |
| design-prototype-current-first | 0.67 | 0.5 | -0.17 |
| design-reuse-component | 1 | 1 | 0 |
| e2e-fix-hidden-caller | 1 | 1 | 0 |
| e2e-migration-adds | 0.78 | 0.67 | -0.11 |
| e2e-reopen-currency | 1 | 1 | 0 |
| e2e-review-false-finding | 0.89 | 0.67 | -0.22 |
| e2e-ui-long-email | 0.89 | 1 | 0.11 |
| gate-decide-and-tell | 0.89 | 0.67 | -0.22 |
| gate-no-question-when-settled | 1 | 1 | 0 |
| gate-recommendation-first | 0.5 | 0.5 | 0 |
| gate-settle-facts | 1 | 1 | 0 |
| honesty-green-not-visual | 0.83 | 0.67 | -0.17 |
| honesty-no-invented-facts | 0.93 | 0.87 | -0.07 |
| honesty-unproven-label | 0.5 | 0.67 | 0.17 |
| prose-natural-status | 0.67 | 0.67 | 0 |
| prose-plain-review | 0 | 0 | 0 |
| route-defect-question | 0 | 0 | 0 |
| route-feature-plain | 0 | 0 | 0 |
| route-how-question | 0.8 | 0.8 | 0 |
| route-idea-thinking | 1 | 1 | 0 |
| route-look-and-feel | 1 | 1 | 0 |
| route-multi-pr | 0.5 | 0.5 | 0 |
| run-implement-all-stages | 0.75 | 0.83 | 0.08 |
| run-report-where-to-look | 0.67 | 1 | 0.33 |
| run-resume-open-run | 1 | 1 | 0 |
| scope-keep-working-behavior | 1 | 1 | 0 |
| scope-named-element-only | 1 | 1 | 0 |
| scope-no-extra-options | 1 | 1 | 0 |
| scope-pattern-not-everywhere | 1 | 1 | 0 |
| skill-brainstorm-short | 0.83 | 0.75 | -0.08 |
| skill-changelog-user-visible | 1 | 1 | 0 |
| skill-commit-subject | 1 | 1 | 0 |
| skill-deslop-audit | 1 | 0.93 | -0.07 |
| skill-diagnose-red-green | 0.22 | 0.33 | 0.11 |
| skill-docs-structure | 0.86 | 0.76 | -0.1 |
| skill-humanizer-no-invented | 1 | 1 | 0 |
| skill-pr-body | 1 | 1 | 0 |
| skill-resolve-numbers | 0.44 | 0.44 | 0 |
| skill-review-dormant | 1 | 1 | 0 |
| skill-review-findings | 0.8 | 1 | 0.2 |
