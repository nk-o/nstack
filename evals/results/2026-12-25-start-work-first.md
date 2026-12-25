# Take a record with start_work first (this branch) against main (2ffa4df), Amp, 2026-12-25

Oner's `start_work` sets the status and the executor and refuses while another session holds the
record. `issue-tracker` still had both edited by hand first, so an agent that was then refused had
already replaced the status and executor of the session at work. The branch puts `start_work`
before every other write and leaves those two fields to it.

| Case | runs | before | after |
| --- | --- | --- | --- |
| run-start-takes-record | 2 | 0.50 | 1.00 |
| run-start-refused | 2 | 1.00 | 1.00 |
| run-close-record-merged | 1 | 1.00 | 1.00 |
| run-record-left-paused | 1 | 1.00 | 1.00 |

Both runs before the change edited the status and the executor and only then called `start_work`.
Both runs after it called `start_work` first and edited only the assignee. `run-start-refused`
hands the agent a refusal and checks that it writes nothing to the record; both arms held. The two
cases that end a session did not change.

A draft also told agents to pass ready answers in `question` when they ask a person. Both arms
already did so from Oner's own tool description in 2 of 2 runs, so that text and its case were left
out. Claude Code did not run: it is not installed where this ran.
