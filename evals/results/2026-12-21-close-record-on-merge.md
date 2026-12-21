# Close a record once its work is merged (this branch) against main (d0ddd39), Amp, 2026-12-21

Records stayed In progress after their work was merged: one session merged every stage but the
one its record marked "later", left the record open "until stage 4 and the release", and the
user archived the session. The branch makes `Done` mean merged (also while a release is
pending), moves parts left for later to a follow-up record, and asks every turn to end with the
status that stays true if nobody writes to the session again. `oneshot` now ends on Done after
its own merge instead of In review.

| Case | runs | before | after |
| --- | --- | --- | --- |
| run-close-record-merged | 2 | 0.50 | 1.00 |
| run-record-left-paused | 2 | 1.00 | 1.00 |

Both arms loaded `issue-tracker`. Before the change, one run set the record to Paused with stage 4
as the next step, the same choice the real session made; the other closed it. After it, both
runs set Done with a comment that the work waits for a release, and listed a new record for
stage 4. The control, a record whose own stages are unbuilt, stayed Paused with a handoff in
every run, so the rule does not close unfinished work. A second run of both arms after the
review fixes gave the same scores. Claude Code did not run: it is not
installed where this ran.
