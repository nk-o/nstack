# When to split work, and fewer repeated checks (this branch) against main (1d3f28d), 2026-12-23

The branch says when splitting pays off and when to stay in one session, asks for each check once on
the finished work, and keeps an independent review of every code change. Two new cases with hidden
tests measure it: `e2e-independent-parts` (five packages that share only a command contract) and
`e2e-coupled-change` (partial shipping, which touches every module of a small shop).

The branch later narrowed this rule to work that does not fit in the context, because these runs show
a split buying time and no quality. The current rule is measured in
[the follow-up](2026-12-23-context-and-review.md). Claude Code ran here at its default effort, `medium`
for both models by its documentation.

The wording changed between rounds as runs and reviews found faults, so the "new" rows mix versions
of the branch. The last run of each cell, and every row marked "final", used the text that is on the
branch or differs from it only in the paragraph for Amp. Runs of one cell shared a machine and an
account with other runs, so times are rough.

## Hard cases in Claude Code

`node bin/eval.mjs --agent claude --model <model> --case <case> --judge amp`, means over the runs.
Every solution was graded again with the final hidden tests. Tokens include subagents.

| Case | Model | Skills | Runs | All checks passed | Minutes | USD | M tokens | Subagents |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| independent parts | Opus 5.6 | main | 2 | 2 | 12.1 | 2.83 | 1.0 | 1 |
| | | branch | 4 | 4 | 10.1 | 5.21 | 2.4 | 6 to 7 |
| independent parts | Opus 5.5 | main | 2 | 1 | 12.7 | 6.21 | 5.8 | 6 to 8 |
| | | branch | 4 | 1 | 12.2 | 7.63 | 6.8 | 6 to 11 |
| coupled change | Opus 5.6 | main | 2 | 2 | 3.5 | 1.16 | 0.4 | 1 |
| | | branch | 4 | 4 | 3.5 | 1.19 | 0.5 | 1 |
| coupled change | Opus 5.5 | main | 2 | 2 | 6.6 | 1.69 | 1.2 | 1 |
| | | branch | 4 | 4 | 5.3 | 1.39 | 1.1 | 0 to 1 |

One main run of the coupled change on Opus 5.6 lost its cost and tokens to a runner bug fixed here.

- Opus 5.6 did not split the five packages with the old text and always does with the new one. That
  takes about 17% less time and costs about 84% more.
- Neither model split the coupled change; the one subagent is the reviewer. The run with none came
  from the first wording, which let Opus 5.5 skip the review. That was fixed, and the three later
  runs all had one.
- Every miss on Opus 5.5 is the same check: `ranges` refuses version numbers above 2^53, which
  SemVer allows. Old and new text both produce it, and these counts cannot tell their rates apart.
- The hidden tests are close to their ceiling, so they show no gain in quality, only no visible loss.

## The same case in Amp

`--agent amp`. Amp loads the published workspace guidance in both arms, so only the text of the
skills differs. Tokens are left out, because the stream does not report what subagents used.

| Model | main | first Amp wording | final |
| --- | --- | --- | --- |
| Opus 5.6 | 14.4 and 13.9 min, not split | 25.2 min, split in sequence | 12.4 min, split at once |
| Opus 5.5 | 32.0 and 25.9 min, split in sequence | 26.3 min, split in sequence | 18.3 min, split at once |

All eight solutions passed every hidden test. A Claude model's `Task` calls in the default mode run
one after another in Amp, also when one turn makes them all; three probes of 15 seconds confirmed
it, and with `mode: "async"` they started within a second. GPT's calls run at once in both modes.

## GPT in Amp

| Model | Case | main | branch |
| --- | --- | --- | --- |
| GPT-6.3 Astra | independent parts | 1 of 1, 4.3 min | 1 of 1, 3.9 min |
| GPT-6.3 Astra | coupled change | 1 of 1, 5.3 min | 1 of 1, 6.1 min |
| GPT-6.2 Sol | independent parts | 10 of 10 | 8 of 11 |

Sol's three misses are one defect: the delimiter row of a table comes out wider than its column. A
subagent in a main run misread the spec the same way, and its review caught it. A difference this
large comes up by chance in about one comparison of eight (one-sided Fisher test, p = 0.12), and the
last four runs of the branch all passed. A small loss on Sol is not ruled out. Four of these runs,
two on each side, were cut off by an orb restart before their report and are graded by the files
they had finished.

## Smaller cases

Sixteen cases in Claude Code, one run per model and arm: `route-defect-question`, `route-multi-pr`,
three `gate-*`, two `honesty-*`, two `run-*`, three `skill-*`, and four `e2e-*`. The branch scored
the same or higher in all of them but one. Six cases ran only on the text before the review fixes,
because those fixes do not touch what they check; the rest ran after them.

`gate-review-session-allowed` on Opus 5.5 fell to 1 of 5 after the review fixes, against 4 of 5 for
main: the model read "no new sessions" as a reason to skip the outside review. One sentence in
`oneshot` closed it: 5 of 5 on Opus 5.5 and 2 of 2 on Opus 5.6.

`skill-resolve-numbers` scores 0.33 to 0.44 in both arms, a fault this branch does not touch.
The set of smaller cases did not run through Amp, and the other `evals/` cases did not run.
