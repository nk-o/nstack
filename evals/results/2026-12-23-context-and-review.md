# Splitting for volume, and review accuracy, against main (1d3f28d), 2026-12-23

This follows [the split-or-stay comparison](2026-12-23-opus-split-or-stay.md). The rule that file
measured told a session to split sizeable independent parts. The rule measured here splits only what
does not fit in the context, and starts a separate session only for a job of its own. Opus ran at
`high` everywhere, the other models at Amp's default, unless a row says otherwise. Runs shared a
machine and an account, so times are rough.

## A long task survives compaction in one session

`e2e-long-mail`: about 540,000 characters of mail from sixteen partners, nine rules in the request,
and 386 checks on the result. One run per cell, in Claude Code. The two forced arms add one line to
the prompt that tells the run to stay or to split. "Small window" is
`CLAUDE_CODE_AUTO_COMPACT_WINDOW=100000`, where the main session compacted at about 66,000 tokens.

| Model | Window | Build | Checks | Minutes | USD | Compactions, main session |
| --- | --- | --- | --- | --- | --- | --- |
| Opus 5.6 | full | told to stay | 386 of 386 | 6.8 | 4.74 | 0 |
| | small | told to stay | 386 of 386 | 16.5 | 7.78 | 9 |
| | small | told to split | 386 of 386 | 10.1 | 11.37 | 4 |
| | full | own choice, stayed | 386 of 386 | 6.4 | 4.05 | 0 |
| Opus 5.5 | full | told to stay | 386 of 386 | 11.8 | 8.21 | 0 |
| | small | told to stay | 386 of 386 | 16.6 | 10.03 | 8 |
| | small | told to split | 386 of 386 | 15.3 | 15.06 | 2 |
| | full | own choice, stayed | 386 of 386 | 10.5 | 3.00 | 0 |

- No run lost a rule, a partner, or a line of the request. In both compacted runs that stayed, the
  session wrote each partner's rules to a notes file before it read the next one, and went on from
  there after every compaction. `oneshot` now asks for that.
- The split cost about 1.5 times as much with the small window and lost nothing either.
- These notes are easy to write down. Work whose state is harder to note, such as a long search for a
  cause, was not tested, and neither was a session of many hours.

In Amp, Opus 5.6 told to split started four async builders, ended its turn, and went on when their
results came in: 386 of 386 in 11.7 minutes. One run.

## Work that fits stays in one session

`e2e-independent-parts` in Claude Code. The hidden tests passed in every row.

| Model | Skills | Built by | Minutes | USD |
| --- | --- | --- | --- | --- |
| Opus 5.6 | branch | the session | 17.7, 15.9 | 4.18, 4.03 |
| | first split rule | subagents | at least 17.6 | not reported |
| Opus 5.5 | branch | the session | 25.3, 21.9 | 7.97, 6.85 |
| | first split rule | subagents | 14.3 | not reported |

The two runs of the first rule lost their report when the runner was killed, so they are graded by the
files they left, and the one on Opus 5.6 was still in its last review. On Opus 5.5 staying takes
longer. The quality is the same, which is why the rule no longer splits for speed.

## Who builds work in several repositories

A probe in Amp with three real repositories, stopped as soon as the run showed who builds. One run
per cell. The small job adds a `SECURITY.md` to each; the large one moves each to strict TypeScript.

| Model | Skills | Small job | Large job |
| --- | --- | --- | --- |
| Opus 5.6 | main | itself | 3 sessions |
| | branch | itself | 2 sessions, and the smallest repository itself |
| Opus 5.5 | main | itself | 3 sessions |
| | branch | itself | 3 sessions |

Main already chose well here, so the probe shows no gain, only that the new text keeps it. It shows
the choice, not the finished work. `route-multi-pr` passed on both models.

## Review finds the planted defects

`review-seeded-shipping` has six defects, `review-clean-shipping` is the same branch without them.
Two runs per cell. "Before" is the reviewer text on main, "after" adds a check of the change against
each line of the request.

| Reviewer | Found before, of 6 | Found after, of 6 |
| --- | --- | --- |
| Opus 5.6, `prod-review` | 6, 6 | 6, 6 |
| Opus 5.5, `prod-review` | 6, 5 | 5, 6 |
| GPT-6.2 Sol, outside review | 6, 6 | 6, 6 |
| Opus 5.5, outside review | 5, 4 | 6, 6 |
| Grok 4.7, outside review | 3, 4 | 3, 4 |
| Grok 4.7 at `high`, outside review | not run | 4, 5 |

- The new text helped Opus 5.5 as an outside reviewer and changed nothing for the others.
- The clean fixture leaves one difference open that a reviewer may name: prices that are not whole
  cents.
- On the clean branch no reviewer invented a defect the code does not have. The first version of the
  fixture had a real one nobody planned, a line without a `sku`, and nine of ten runs found it. It is
  fixed in the fixture.
- Sol still gives four or five findings on the clean branch every time. All reproduce, and nearly all
  need input that nothing sends. The other reviewers give none to two.

## Triage fixed findings nobody can meet

`skill-resolve-made-up-inputs` hands over Sol's five findings on the clean branch.
`skill-resolve-real-defects` hands over the six planted ones.

| Model | Made-up inputs fixed before, of 3 | After | Planted defects fixed after, of 6 |
| --- | --- | --- | --- |
| Opus 5.6 | 0, 0 | 0 in six runs | 6 in every run |
| Opus 5.5 | 3, 3 | 0 in six runs | 6 in every run |

"After" mixes three wordings. The first also made Opus 5.5 put off a case the request sets a rule
for, so the second says such a case counts as sent. The third adds input an attacker can send. The
last run of each case used the third and passed on both models.

`skill-resolve-numbers` had scored 0.33 to 0.44 with triage that was right: its graders wanted the
words FIX and WRONG, while the skill asks for plain words. With corrected graders both models pass.

## What later rounds add in real work

Counted from 33 review rounds of the team's changes on 22 and 23 December, by reading how each
finding was ruled. Confirmed means the author accepted it.

| Round | Rounds read | Findings | Confirmed | Refuted | Unknown |
| --- | --- | --- | --- | --- | --- |
| 1 | 16 | 76 | 64 | 9 | 3 |
| 2 | 12 | 22 | 13 | 9 | 0 |
| 3 and later | 5 | 18 | 15 | 3 | 0 |

- Of the 28 defects confirmed after round one, 19 were new ones that the fixes had brought in, 3 had
  been missed, 3 were older than the change, and the rest could not be placed or was put off.
- Every fix that brought one in had added logic. That is the condition the next round already has, so
  the rule on rounds stays as it was.
- Grok read all twelve second rounds. Over all rounds 14 of its 27 findings were refuted, against 7
  of 82 for Sol. Second rounds read smaller changes, so the two numbers do not compare directly.

## GPT-6.2 Sol misreads one line on either text

Runs in Amp at Sol's default effort. "Table only" asks for one of the five packages and nothing else.

| Case | main | branch |
| --- | --- | --- |
| independent parts, first split rule | 10 of 10 | 8 of 11 |
| independent parts, this rule | 5 of 5 | 4 of 5 |
| table only, this rule | 11 of 14 | 11 of 12 |

- Every miss in the table is the same one: the delimiter row of a table comes out wider than its
  column. Main's text produces it too when the package is asked for alone, so the new text is not
  its source.
- On the five packages together the branch still missed 4 of 16 and main 0 of 15 (one-sided Fisher
  test, p = 0.06, over two wordings of the branch). Why main avoids it there is not known, and a
  small loss on such work is not ruled out.
- On the new rule Sol built the five packages alone and took longer: a median of 674 seconds, against
  496 on main, where it gave three to five of them to subagents.
- GPT-6.3 Astra did not run again on this rule.

## Outside review of this branch

GPT-6.2 Sol gave eleven findings on the skill text and the new cases, and nine led to a fix. Two were
left: the extra `shipments` field is not graded, which `case.yaml` now says, and delegation is
recorded instead of graded on purpose. There was no second round, because the fixes only correct the
lines the findings named.

## Smaller cases

On the final text of the rules, at `high`, one run per model: `route-multi-pr`,
`run-implement-all-stages`, and `e2e-review-false-finding` passed, and `gate-review-session-allowed`
passed twice on each. The other cases did not run again.
