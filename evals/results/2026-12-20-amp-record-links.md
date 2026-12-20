# Record links (this branch) against main (438895d), Amp, 2026-12-20

The branch adds one sentence to Tracker in `using-nstack`: a reply names a record by its id
and title, linked to the record's `link`. Oner Cloud returns that field from nk-o/oner-cloud#26.

| Case | runs | before | after |
| --- | --- | --- | --- |
| prose-record-link | 3 | 0.67 | 1.00 |
| prose-natural-status | 2 | 0.17 | 0.17 |
| prose-report-no-noise | 1 | 1.00 | 1.00 |
| prose-plain-review | 1 | 0.00 | 0.00 |

Before the rule, no run linked the record, although `read_record`'s answer in the prompt held the
link: replies wrote `ONER-30` or `[ONER-30](link)` without the title. After it, every run wrote
`[ONER-30 Greeting says Helo](link)`. `prose-natural-status` and `prose-plain-review` fail in
both arms for reasons the change does not touch, such as replying in Russian under the
workspace rules. Claude Code did not run: its subscription hit the weekly limit.
