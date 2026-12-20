# nstack in Grok Build

| Skills say | In Grok Build |
| --- | --- |
| Load the skill | `read_file` on the `SKILL.md` path the skill list gives, or `/name` when the user types it |
| A subagent | `spawn_subagent` with the full brief and `run_in_background: false`; for a background one, `get_command_or_subagent_output` |
| A separate session | another `grok` session in its own worktree, only when the user asked for parallel work |
| A todo list | `todo_write` |
| Ask the user to choose | `ask_user_question` |
| Run a command | `run_terminal_command` |
| The project's release setup | the repository's own scripts; merge and release as **Commits and pull requests** says |
| Wait for CI or comments | `pr-wait`'s script in the foreground |

Grok Build ignores what a session start hook prints, so the plugin cannot load these rules by
itself. Add a file to `~/.grok/rules/`, such as `nstack.md`, with a line that says to load
`using-nstack` at the start of every session.
