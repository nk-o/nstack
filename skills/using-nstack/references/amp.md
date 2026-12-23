# nstack in Amp

| Skills say | In Amp |
| --- | --- |
| A subagent | `Task`; several at once need `mode: "async"` |
| A separate session | `create_thread`; it reports with `send_thread_message`; then archive it with `update_thread` |
| Many independent sessions | a Space |
| Merge | `gh pr merge --squash --delete-branch` |
| Wait for CI or comments | `pr-wait` |
| A server the user opens | `amp orb service start <name> --command '<cmd>' --portal` |

In an orb, the repository, network, and Chrome are the orb's own; use default ports.

Skip the CI subscription on a repository with no workflows.
