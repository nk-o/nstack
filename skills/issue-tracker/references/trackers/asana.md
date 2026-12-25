# Asana

Use Asana's MCP server: `search_tasks`, `get_tasks`, `get_task`, `create_tasks`, `update_tasks`,
`add_comment`, `get_me`.

- **Find.** `search_tasks` with two or three words from the request, then once more with other words
  for the same thing. Asana searches only on paid plans; when it refuses, list the project with
  `get_tasks` and compare the names. Look at completed tasks too.
- **Read.** `get_task` returns the task with its comments.
- **Taken by someone else.** The task is assigned to another person and sits in the project's section
  or status for work in progress.
- **Take.** `update_tasks` with the assignee `get_me` returns and the status.
- **Agent notes.** Asana has none.
- **Ask.** `add_comment`, naming the person who decides.
- **Follow-up.** `create_tasks` in the same project.

## Statuses

A task is only open or completed. A project shows the rest with its sections or a custom field, so
read which one it uses and set the value closest to the lifecycle's name. When there is none for being
blocked or paused, move the task back to where unstarted work sits, and let the question or the
handoff say why. When the project has neither sections nor a field for progress, the assignee alone
says the work is taken.

Done is `completed`. Asana has no canceled or duplicate state, so complete the task only after a
comment that says why, or which task covers it.

## Pull requests

Put the task's link in the pull request's body, and the pull request's link in the result. A merge
completes nothing unless the team set up a rule for it, so complete the task yourself.
