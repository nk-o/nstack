# nstack in Claude Code

| Skills say | In Claude Code |
| --- | --- |
| Load the skill | the `Skill` tool, or `/name` when the user types it |
| A subagent | the `Agent` tool (named `Task` in older versions), `subagent_type: general-purpose` unless a skill names a read-only search |
| A separate session | no tool starts one: tell the user the exact prompt and the branch or worktree to start it in, or run `claude -p '<prompt>'` in a worktree in the background when the user asked for parallel work |
| A todo list | `TodoWrite` |
| Ask the user to choose | `AskUserQuestion` when it exists, else numbered options in the reply |
| The project's release setup | the repository's own scripts; merge and release as **Commits and pull requests** says |
| Wait for CI or comments | `pr-wait`'s script, run in the foreground or with `Monitor` where it exists |

The plugin's session hook puts `using-nstack` in context at the start, after `/clear`, and after
compaction. Without the plugin, add `@~/.claude/skills/using-nstack/SKILL.md` to
`~/.claude/CLAUDE.md`.
