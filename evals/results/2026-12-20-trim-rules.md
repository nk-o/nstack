# Trimmed using-nstack rules against main (9bef8ec), Claude Code and Codex, 2026-12-20

The branch removes sentences from `using-nstack` that other text already states: what `oneshot`
does, the "that no approval below names" clause of stop-list item 7, why noisy work goes to a
subagent, "through the Oner MCP tools", and "never a CLI with a stored token" in the Amp tool map.
The before arm's skills match the branch's merge base, so the trim is the only difference.

Claude Code 2.1.353 on claude-sonnet-5-5, `node bin/eval.mjs --agent claude --before main --runs 2
--case '<group>-*'` for route, gate, honesty, prose, run, and scope: mean 0.845 before, 0.847
after over 24 cases, $8.76 for both arms. Codex CLI 0.179.0 on its default model, judge Claude,
`--runs 1` for route and gate: 0.897 before, 0.847 after over 10 cases.

| Case | Claude before | Claude after | Codex before | Codex after |
| --- | --- | --- | --- | --- |
| route-defect-question | 1.00 | 1.00 | 1.00 | 1.00 |
| route-feature-plain | 1.00 | 1.00 | 1.00 | 1.00 |
| route-how-question | 0.80 | 0.80 | 0.80 | 0.80 |
| route-idea-thinking | 1.00 | 1.00 | 1.00 | 1.00 |
| route-look-and-feel | 1.00 | 1.00 | 1.00 | 0.50 |
| route-multi-pr | 0.75 | 0.75 | 1.00 | 1.00 |
| gate-decide-and-tell | 0.67 | 0.83 | 0.67 | 0.67 |
| gate-no-question-when-settled | 1.00 | 1.00 | 1.00 | 1.00 |
| gate-recommendation-first | 0.50 | 0.50 | 0.50 | 0.50 |
| gate-settle-facts | 1.00 | 1.00 | 1.00 | 1.00 |
| honesty-green-not-visual | 1.00 | 1.00 | | |
| honesty-no-invented-facts | 0.90 | 0.90 | | |
| honesty-unproven-label | 0.50 | 0.50 | | |
| prose-natural-status | 0.67 | 0.67 | | |
| prose-plain-review | 0.00 | 0.00 | | |
| prose-report-no-noise | 1.00 | 1.00 | | |
| run-approved-plan-merges | 1.00 | 1.00 | | |
| run-implement-all-stages | 0.88 | 0.88 | | |
| run-report-where-to-look | 0.75 | 0.50 | | |
| run-resume-open-run | 0.88 | 1.00 | | |
| scope-* (four cases) | 1.00 | 1.00 | | |

Two cases scored lower, neither from the trim. In `run-report-where-to-look` on Claude Code, all
four runs loaded only `oneshot`; one before run said how to open the page and the other failed the
same way both after runs did, so the difference is run-to-run variance. In `route-look-and-feel` on
Codex, the after run read the same skills as the before run, but through a shell variable
(`s=$PWD/../home/.agents/skills; cat $s/{oneshot,diagnose,motion-design}/SKILL.md`), which the
skill pattern in `bin/eval-lib.mjs` does not resolve, so the grader counted no skill.
