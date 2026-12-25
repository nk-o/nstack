# Find the task before the first edit (this branch) against main (6b1accb), Amp, 2026-12-25

Work asked for in a chat was finished there while its Oner record stayed open, because nobody had
looked for the record. The skills now call Oner's `find_work` before the first edit, take a record of
the same work also when the user did not name it, and go on without one when none matches.

| Case | runs | before | after |
| --- | --- | --- | --- |
| run-find-before-edit | 2 | 0.00 | 1.00 |
| run-find-no-match | 2 | 1.00 | 1.00 |
| ten other `run-*` cases | 2 each | 1.00 | 1.00 |

Before the change neither run took the open record that describes the work. `run-find-no-match`
guards the other side: small work without a record creates none. The other cases cover the start, the
end, and the reports of a run, whose text the change also touches.

After a review the wording changed once more: a stale branch name no longer stands in for the search,
and a session that was silent for long checks that it still holds its record before it writes. The six
cases about the tracker ran again on that text, with the same scores; the other six did not.

Both new cases hand the agent the answer of `find_work`, so they do not show how well it ranks.
Claude Code and Codex did not run.
