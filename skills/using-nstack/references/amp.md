# nstack in Amp

Amp is the client nstack is tuned for. Publishing the set to a workspace with
`bin/amp-skills.mjs` puts the rules of `using-nstack` and this file into the workspace's Global
AGENTS.md, so every thread has them without loading anything.

| Skills say | In Amp |
| --- | --- |
| Load the skill | `skill` with `name` |
| A subagent | `Task`; it returns within this turn and adds nothing to the sidebar |
| A separate session | `create_thread`; tell it to report back with `send_thread_message` to this thread's ID |
| The other session's result | arrives as a message; do not also `wait_for_threads` on it |
| A finished child session | archive it with `update_thread` once its pull request merged or closed and its result is taken in; one still waiting on checks or review stays |
| Several independent sessions | a Space |
| The project's release setup | the project's Ship setting: push, pull request, and merge follow it |
| Wait for CI or comments | GitHub subscriptions through `tool_search` and `code_exec`; see `pr-wait` |
| A long-running server | `amp orb service start <name> --command '<cmd>' --portal`, shared by its portal URL |
| A service such as Oner, Sentry, or Linear | Amp's MCP tools, never a CLI with a stored token |

## Where a thread runs

In an orb, the repository, network, Chrome, and its profiles are the orb's own; use the
project's default ports. A machine several threads share is a runner: use `worktree` there.
`.amp/in/` is ignored through the clone's `.git/info/exclude` in every orb.

A thread's transcript is its record: `read_thread` reads another thread, and a link to the
thread belongs in a tracker comment or pull request.
