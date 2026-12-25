# Linear

Use Linear's MCP server. Its tool names have changed before, so take them from the list this session
has: at the time of writing `list_issues`, `get_issue`, `list_comments`, `list_issue_statuses`,
`save_issue`, and `save_comment`. A `save_` tool creates without an `id` and updates with one.

- **Find.** `list_issues` for the team or project with two or three words from the request, then once
  more with other words for the same thing. Look at closed issues too.
- **Read.** `get_issue`, then `list_comments`, because the issue comes without its discussion.
- **Taken by someone else.** The issue is in a started status and assigned to another person, or it
  has an open pull request that is not yours.
- **Take.** `save_issue` with the assignee and the status, in one call.
- **Agent notes.** Linear has none.
- **Ask.** A comment that mentions the person who decides.
- **Follow-up.** `save_issue` in the same team and project, related to this issue.

## Statuses

Each team names its own, so read them with `list_issue_statuses` before the first write. When a team
has no status for being blocked or paused, move the issue back to its unstarted one, such as `Todo`,
and let the question or the handoff say why. The default names for the rest are `In Progress`,
`In Review`, `Done`, `Canceled`, and `Duplicate`.

## Pull requests

With Linear's GitHub integration, an issue id in the branch name or the pull request title, or
`Fixes ACME-30` in the body, links the two. By default the open pull request then moves the issue to
In Progress and the merge moves it to Done. When the merge does not finish the issue, keep its id out
of the branch name and the title, and write `Part of ACME-30` in the body. After the merge read the
issue, and set the status only when the integration did not.
