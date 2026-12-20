# nstack in Copilot CLI

| Skills say | In Copilot CLI |
| --- | --- |
| Load the skill | `skill` with the skill's name |
| A subagent | `task` with `agent_type: "general-purpose"`, `mode: "sync"`, and the full brief; `explore` for a read-only search |
| A separate session | another `copilot` session in its own worktree, only when the user asked for parallel work |
| A todo list | the `todos` table through `sql` |
| Run a command | `bash` |
| The project's release setup | the repository's own scripts; merge and release as **Commits and pull requests** says |
| Wait for CI or comments | `pr-wait`'s script in the foreground |

The plugin's session hook puts `using-nstack` in context at the start of every session, also
after `/clear`. Copilot CLI does not run it after `/compact`, so load `using-nstack` again after a
compaction. Without the plugin, add a file `~/.copilot/instructions/nstack.instructions.md`
with a line that says to load `using-nstack` at the start of every session.
