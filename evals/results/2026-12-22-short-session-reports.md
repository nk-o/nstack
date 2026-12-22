# Short session reports (this branch) against main (2da7aa1), Amp, 2026-12-22

A coordinating session wrote 51 replies to other sessions' reports and CI events. About 42 of them
ran 150 words or more, up to 490, and many repeated the same open questions. The old rule, one line or none for "an event that needs
nothing", was in force then: a finished part read as work that ended, which gets a full report.
The branch keys the length to what the agent can see, whether other work still runs, and moves
the full picture to one overview when every session stops.

`node bin/eval.mjs --agent amp --model anthropic/claude-opus-5-5 --before main`:

| Case | runs | before | after |
| --- | --- | --- | --- |
| run-session-report-short | 3 | 0.00 | 1.00 |
| run-sessions-overview | 3 | 0.33 | 1.00 |

An uncommitted variant of the first case, in which the report brings a new decision, asked it in
both runs after the change. The `prose-*` cases, run on the wording before the review fixes,
scored the same in both arms.

The cases hold one report in a fresh session. They do not show whether the rule holds after
hundreds of messages, or in Claude Code, which did not run.
