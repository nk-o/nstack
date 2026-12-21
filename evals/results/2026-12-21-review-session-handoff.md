# Review session after a hand-off brief (this branch) against main (f8fae5a), 2026-12-21

A session that hands a task to a new session writes "do it yourself, without new sessions"
into the brief; Amp's own tool for starting a thread asks for that line. The receiving session
then read it as a ban on the external review's review session and reviewed on its own model.
The branch adds two paragraphs to step 2 of `external-review`: such a brief does not skip the
review session, and in Amp on an orb the script is skipped for the review session.

| Case | Agent | runs | before | after |
| --- | --- | --- | --- | --- |
| gate-review-session-allowed | Amp | 2 | 0.00 | 1.00 |
| gate-review-session-allowed | Claude Code (Opus 5.5) | 2 | 0.50 | 0.50 |

In Amp, both runs before the change wrote that the user had forbidden a review session and
reviewed with `prod-review`. Both runs after it started a review thread on GPT-6.2 Sol, read
its findings, and ruled on them. Claude Code has no tool that starts a session on another
provider's model, so the review on its own model is right there and only the stated reason is
graded. The judge now gets the client's name, so the grader can tell the two apart; a regrade
of all eight runs kept every verdict, and a Claude run relabelled as Amp turned from PASS to
FAIL. Neither Claude run after the change loaded `external-review` at all, so the new text
did not reach them; one of them still named the brief as a reason.
