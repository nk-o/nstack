# Finish work with one call (this branch) against main (5ceffed), Amp, 2026-12-25

Oner's `end_work` now writes the result or the question, sets the status, and ends the session, and
`start_work` answers with the record and its project. The branch leaves those steps to the two
calls instead of describing each one. The skill is as long as before (1237 words, was 1234).

| Case | runs | before | after |
| --- | --- | --- | --- |
| run-start-takes-record | 2 | 1.00 | 1.00 |
| run-start-refused | 1 | 1.00 | 1.00 |
| run-close-record-merged | 2 | 1.00 | 1.00 |
| run-record-left-paused | 2 | 1.00 | 1.00 |

These cases ask for the tracker writes as text, so they show only that no rule was lost. The new
flow was run on real calls against a local Oner built from its branch, each session a fresh agent:

- One session did the first of two stages and stopped. It made 3 calls to open the record and 1 to
  leave it Paused with a handoff.
- The next session learned from `start_work` alone what was left and which project rule applies,
  and closed the record with one `end_work`.
- An agent on the skill from main was refused at `end_work`, read what to give, and finished with
  the next call. It had already written the result as a comment, so the record holds it twice.

Claude Code and Codex did not run: neither is installed where this ran.
