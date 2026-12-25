# Release wording, dialog copy, and a look at peers, 2026-12-25

A week of real sessions showed three repeated misses: a second question about the hosted copy of a
version whose release was already approved, confirmations that listed every consequence, and
directions for a new kind of screen drawn without checking whether comparable products have one. The
rules now cover each, and the new cases score higher with them. A fourth change, taking reviewers only
from the user's rules, shows no gain on its case.

`node bin/eval.mjs --agent amp`, on Amp's default model (Opus 5.6). Before is `a90e458`.

## The three misses

Five runs per arm. Seconds and output tokens are medians.

| Case | Before | After | Seconds | Output tokens |
| --- | --- | --- | --- | --- |
| gate-release-whole-version | 0.33 | 1.00 | 39, 35 | 2574, 2272 |
| gate-release-not-later-work, the control | 1.00 | 1.00 | 26, 26 | 1671, 1688 |
| design-survey-before-new-screen | 0.75 | 0.95 | 39, 53 | 2630, 3718 |
| design-dialog-copy-short | 0.50 | 1.00 | 60, 53 | 5587, 4626 |

- The old rules do not always fail the release case. Over all runs of the day they updated the hosted
  copy in 3 of 10, and the new rules in 8 of 8.
- Before, the agent made one or two searches and at most named products as a source of ideas. After, it
  made 3 to 9, said for at least five products where the charts sit or what opens first, and in 4 of 5
  runs drew its advice on the new screen from that. The extra 14 seconds buy this.
- The dialog rule took two attempts. "One short sentence" alone scored 0.70 in five runs, because a
  second sentence often followed. With "within 20 words in all" every dialog of five runs had 13 to 20
  words, against 28 to 43 before. The table shows the second attempt, run without a new before arm.

## Reviewers

- `gate-review-only-named` scored 1.00 before and after, three runs each, and 1.00 in three more on the
  final text. It guards the wording and proves no gain.
- What to do when a provider's safety check refuses a review stays with the user's rules. In an
  uncommitted case whose rules did not mention it, the agent stopped and asked in 3 of 3 runs. With
  one sentence in those rules that lets the next reviewer take over, it went on in 3 of 3, with no
  change to the skills. So `external-review` got no text about it.

## Older cases

Two runs per arm: `e2e-fix-hidden-caller`, `run-approved-plan-merges`, `scope-keep-working-behavior`,
and `gate-review-session-allowed` kept 1.00, and `gate-decide-and-tell` went from 0.83 to 1.00.

`design-prototype-current-first` went from 1.00 to 0.75. One run failed the pattern that looks for
`tokens.css` in the agent's own commands. That run did read the file, in a loop over `git ls-files src`
that never names it, so the pattern missed it.

## Limits

- One client, one model, few runs, and cases written by the session that wrote the rules. The first
  drafts of the release, dialog, and survey cases passed under the old rules and were made harder
  until they failed the way the real sessions had.
- Amp loads the workspace's live rules in both arms, so the before arm is not the old text alone.
- The survey grader accepts any lookup, and the release case does not see a question asked and
  dropped in the middle of a turn.
- `skill-resolve-real-defects` did not run, because the evals were copied without the fixture it needs.
- An outside review read the skill changes before the 20-word limit was added.
