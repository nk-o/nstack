# nstack in Codex

| Skills say | In Codex |
| --- | --- |
| Load the skill | open its `SKILL.md` when the skill list names it, or `$name` when the user types it |
| A subagent | `spawn_agent` with `fork_turns: "none"` and the full brief, then `wait_agent`; without multi-agent tools, do the step yourself |
| A separate session | a new Codex task or `codex exec '<prompt>'` in its own worktree, only when the user asked for parallel work |
| A todo list | `update_plan` |
| The project's release setup | the repository's own scripts; merge and release as **Commits and pull requests** says |
| Wait for CI or comments | `pr-wait`'s script in the foreground |

The plugin's session hook puts `using-nstack` in context at the start, after `/clear`, and after
compaction, once the user trusts it: Codex skips a plugin's hooks until they are reviewed in
`/hooks`. Without the plugin, add a line to `~/.codex/AGENTS.md` that says to load
`using-nstack` at the start of every session.
