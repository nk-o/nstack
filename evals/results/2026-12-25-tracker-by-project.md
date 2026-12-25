# Choose the tracker by project (this branch) against main (6b1accb), Amp, 2026-12-25

The skills and rules said that every project's tasks live in Oner. The project now names its tracker,
the skill keeps what holds for any of them, and one file per tracker holds its calls and statuses.
The six cases about Oner records say so in their fixture's `AGENTS.md`.

| Case | runs | before | after |
| --- | --- | --- | --- |
| run-find-in-linear | 2 | 1.00 | 1.00 |
| run-linear-in-review | 2 before, 4 after | 1.00 | 1.00 |
| twelve other `run-*` cases | 2 each | 1.00 | 1.00 |

Nothing got worse, and against main nothing got better either: the old skill had one line that let a
project name another tracker, and it was enough for the two Linear cases. `run-find-before-edit`
scored 0.00 on main in [the earlier comparison](2026-12-25-find-work-first.md), whose fixture did not
name the tracker.

The review found that in a tracker without agent notes every handoff became a comment people read.
`run-linear-in-review` shows it: 0.50 in three runs of three on 097e8fd, the version before the fix,
and 1.00 in three of three after it.

Amp gives every run the workspace's own rules too, which name Oner. A project without any tracker can
therefore not be measured there. Asana and GitHub Issues have no case, no run called a real tracker,
and Claude Code and Codex did not run.
