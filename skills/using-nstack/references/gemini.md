# nstack in Gemini CLI

| Skills say | In Gemini CLI |
| --- | --- |
| Load the skill | `activate_skill` |
| A subagent | `invoke_agent` with `agent_name: "generalist"` and the full brief |
| A separate session | another `gemini` session in its own worktree, only when the user asked for parallel work |
| A todo list | `write_todos` when it exists |
| Run a command | `run_shell_command` |
| The project's release setup | the repository's own scripts; merge and release as **Commits and pull requests** says |
| Wait for CI or comments | `pr-wait`'s script in the foreground |

The extension's `GEMINI.md` imports `using-nstack` and this file, so they are in context from
the start.
