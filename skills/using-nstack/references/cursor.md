# nstack in Cursor

| Skills say | In Cursor |
| --- | --- |
| Load the skill | Cursor lists installed skills and loads one by its description, or `/name` |
| A subagent | the `Task` tool where the agent has it; otherwise do the step yourself |
| A separate session | a background agent, only when the user asked for parallel work |
| A todo list | the todo tool |
| The project's release setup | the repository's own scripts; merge and release as **Commits and pull requests** says |
| Wait for CI or comments | `pr-wait`'s script in the foreground |

The plugin's session hook puts `using-nstack` in context at the start of every chat. Without the
plugin, add a user rule that says to load `using-nstack` at the start of every chat.
