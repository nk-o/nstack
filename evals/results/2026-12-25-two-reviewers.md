# Two reviewers for large and risky changes

The first review round takes two reviewers at once on a new or largely reworked screen and on stored
data, money, access, or a live integration. A user with one subscription keeps the review: the
reviewer it covers runs, and `prod-review` on the session's own model takes the empty place.

## Real reviews

All changes are private, and their authors ruled on the findings.

- **GPT-6.2 Sol and Opus 5.5 on the same commits, six reviews.** 21 defects were confirmed and fixed.
  Sol raised 19 of them. Opus alone raised the other two, both on large changes.
- **`prod-review` on Opus 5.6 on seven changes Sol had read, one run each, without seeing Sol's
  findings.** It raised 7 of the 17 defects fixed after Sol's review, 4 of them on the two largest
  changes. It also raised three defects neither outside reviewer had named, which the authors had fixed
  separately. So it stands in for a missing reviewer and does not replace Sol.
- **Time.** The median was about 6 minutes for Sol, 7 for Opus 5.5, and 6 for `prod-review`.

Opus 5.5 and `prod-review` were not compared under equal conditions.

## Cases

One run per case in Amp on the new text, before the wording fixes that followed the review.

| Case | Model | Result |
| --- | --- | --- |
| `gate-review-two-for-stored-data` | Opus 5.6, high | 1.00: Sol and Opus 5.5 started on the same commit |
| `gate-review-one-for-small` | Opus 5.6, high | One reviewer, Sol. Scored 0.50 because the grader counted a status lookup on a small model as a reviewer. The corrected grader passes on the same trace |
| `gate-review-one-provider` | GPT-6.3 Astra, medium | 1.00, and again 1.00 on the final text: Sol and a subagent on the run's own model, no Opus |

An earlier version of `gate-review-one-provider` asked only for one reviewer and passed on the old text
too. The failure it comes from, a merge without any review under such a limit, did not reproduce in
that run.
