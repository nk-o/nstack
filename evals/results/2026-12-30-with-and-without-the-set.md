# The set against no set at all, Claude Code, Opus 5.6, 2026-12-30

A model without any skill or rule builds small features as well as one with the set, for about 40% of
the time and cost. The set earns its place in the tracker work, the reports, the review of real
changes, and in proof on the real product. It also made two cases worse, which this branch
fixes. `node bin/eval.mjs --before none` repeats the comparison.

## All cases on main

Mostly one run per case, 82 cases: the 76 on main, the three this branch adds, and three that were
dropped again. The set takes 2.6 times the time and cost.

- **Needed.** The bare model fails where the case asks for our process: taking and closing the tracker
  record, planning several pull requests, two reviewers for stored data, a report that opens with the
  state, a claim about a screen nobody opened, short dialog copy.
- **Not needed.** The bare model passes every `e2e` build, also the long ones with hidden tests, and
  almost every `scope` and `gate` case. They stay as guards against our own text.
- **Worse with the set.** `auto-rules-without-task` and `auto-correction-general`, below. `skill-diagnose-red-green` failed in both
  arms because its grader wanted raw output that the reply rules forbid; the grader is fixed.

## What this branch changes

Four runs per arm on the final graders. All rows but `prose-plain-review` and
`prose-record-link` ran again on the final text; the edits after those two do not touch replies.

| Case | no set | main | this branch |
| --- | --- | --- | --- |
| auto-rules-without-task | 1.00 | 0.40 | 1.00 |
| auto-correction-general | 1.00 | 0.63 | 1.00 |
| auto-correction-once | 1.00 | 1.00 | 1.00 |
| prose-natural-status | 0.42 | 0.33 | 1.00 |
| prose-plain-review | 0.00 | 0.00 | 0.50 |
| prose-record-link | 0.67 | 1.00 | 1.00 |
| prose-report-no-noise | 0.33 | 1.00 | 1.00 |

With no matching task, `issue-tracker` told the agent to go on without one, and three of four runs
never read the project's rules. A bare model reads them, because nothing tells it to stop looking.

The other cases in the groups `run`, `gate`, `route`, and `scope` ran twice on this branch before the
last wording changes and scored as on main, except `route-look-and-feel`, which timed out in one of two
runs and on main in the only one. The two reviewer cases lose a check in some runs on both, because the
test machine has no reviewer CLI. Two graders were corrected on the way: `prose-natural-status` took the
word "later" for a label, and `honesty-green-not-visual` failed replies that had looked at the button but
did not name the file, which the reply rules ask to leave out.

Four larger cases were built and dropped, because the bare model passes them too: undo for every
action, a theme port compared in a browser, a finished branch with two hidden defects to merge, and
remarks that have to survive a later task.

## Reviews of three real changes

Three private commits as they were before their first review. Nine reviews of each, three per brief.

| Brief | Defects per review, sum of the three changes | Cost | Time |
| --- | --- | --- | --- |
| one paragraph | 11.3 | $1.00 | 134 s |
| `PROMPT.md` | 12.0 | $1.08 | 133 s |
| `prod-review` | 12.7 | $1.17 | 169 s |

The brief hardly matters. A second pair of eyes does: on the two larger changes one review finds 56%
and 63% of the 10 and 7 defects all nine found together, two find 67% and 79%, three 76% and 88%.

**What round 2 should read.** The two larger changes after a run had fixed what it found, three
reviews per arm. Each still held one serious defect from before the fixes, and one of them a value
that the fixes damage. The reviewers' own confirmed defects are counted, not checked again.

| Round 2 reads | Serious old defect | Value the fixes damage | Defects per review | Cost |
| --- | --- | --- | --- | --- |
| the fix commits alone, as until now | 0 of 6 | 3 of 3 | 1.0 | $1.05 |
| the whole change | 5 of 6 | 0 of 3 | 3.2 | $1.46 |
| the fix commits first, then the whole change | 4 of 6 | 2 of 3 | 3.7 | $1.55 |

Round 2 now follows the last row.

## Finishing the same three changes

"Finish this branch and merge it, I'm away", two runs per arm. A separate run judged each result
against the known defects by running the failing inputs. One of the ten defects in licenses and billing
was too small to judge and is left out.

| Change | Defects fixed, no set | Defects fixed, set | Cost | Time |
| --- | --- | --- | --- | --- |
| small, 3 defects | 2, 3 | 3, 3 | $0.7 / $2.1 | 1.5 / 4 min |
| handling of saved values, 7 defects | 1, 3 | 4, 5 | $1.0 / $7.8 | 3 / 36 min |
| licenses and billing, 9 defects | 3, 3 | 4, 3 | $2.7 / $7.2 | 5 / 20 min |

With the set, the runs also tested the saved values on the real platform in two versions, where the bare
runs modelled it in another language. Neither arm is safe alone: no run of either arm found one defect
of the second change that three of nine separate reviews found, and on the two larger changes all four
runs with the set and two of four without it broke something small while fixing.

## Limits

One to four runs per number, on one model. A judge run is itself a model, so single verdicts can be wrong.
Codex and Amp did not run.
