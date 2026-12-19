# nstack in Amp

| Skills say | In Amp |
| --- | --- |
| A subagent | `Task` |
| A separate session | `create_thread`; it reports with `send_thread_message`. Archive it with `update_thread` once its result is in |
| Many independent sessions | a Space |
| Merge | `gh pr merge --squash --delete-branch`, as the Ship button does |
| Wait for CI or comments | `pr-wait` |
| A server the user opens | `amp orb service start <name> --command '<cmd>' --portal` |
| A service (Oner, Sentry) | Amp's MCP tools, never a CLI with a stored token |

In an orb, the repository, network, and Chrome are the orb's own; use default ports.

Skip the CI subscription on a repository with no workflows.
