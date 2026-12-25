# GitHub Issues

Use the GitHub tools this session has, or `gh`. In a public repository everyone reads what you write,
so a comment names nothing private, a link to a private session included.

- **Find.** `gh issue list --state all --search "<two or three words>"`, then once more with other
  words for the same thing.
- **Read.** `gh issue view <number> --comments`.
- **Taken by someone else.** It is assigned to another person, or has an open pull request that is not
  yours.
- **Take.** `gh issue edit <number> --add-assignee @me`.
- **Agent notes.** GitHub has none.
- **Ask.** `gh issue comment <number>`, mentioning the person who decides.
- **Follow-up.** `gh issue create` with a link to this issue.

## Statuses

An issue is only open or closed. When the project's rules or its existing labels name a status, set
that label; create none. Otherwise the assignee says the work is taken and the linked pull request
that it is in review. When you stop before the work is done, remove the assignee you added, unless the
user had it before.

Dropped is `gh issue close <number> --reason "not planned"`, and covered by another issue is
`gh issue close <number> --duplicate-of <other>`.

## Pull requests

`Closes #17` in the body closes the issue when the pull request merges into the default branch, and
the pull request is the result, so write no closing comment. Write `Part of #17` when the merge does
not finish the issue. After the merge check that the issue closed.
