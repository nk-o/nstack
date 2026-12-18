# nstack in Amp

`amp/publish.mjs` publishes these rules and this map as the workspace Global AGENTS.md.

| Skills say | In Amp |
| --- | --- |
| Load the skill | `skill` |
| A subagent | `Task` |
| A separate session | `create_thread`; it reports back with `send_thread_message`. Archive it with `update_thread` once its result is in and its pull request closed |
| Many independent sessions | a Space |
| The release setup | the project's Ship setting |
| Wait for CI or comments | `pr-wait` |
| A server the user opens | `amp orb service start <name> --command '<cmd>' --portal` |
| A service (Oner, Sentry) | Amp's MCP tools, never a CLI with a stored token |

In an orb, the repository, network, and Chrome are the orb's own; use default ports. On a
runner, a machine threads share, use `worktree`.
