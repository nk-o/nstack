# Waiting on a pull request in Amp

Call these through `tool_search` and `code_exec` (module `amp`).

**Checks pending on the head.** First `list_github_subscriptions` with `scope: "this-thread"`.
When the thread already has a CI subscription for that commit, such as the one Amp's push
follow-up created, reuse it. Otherwise `create_github_subscription` with `filter_kind: "ci"`,
the repository, `commit_sha`, `branch`, and `automatic: true`. Amp removes a CI subscription
once its checks finish.

**A review expected and not in yet**, or the user asked you to watch: one `pr-comments`
subscription for the PR, again reusing an existing one. Never subscribe to comments by default.

When a subscription cannot be created, such as when the Amp GitHub app is not on the
repository, use the script as the skill says.

**Hand back.** `list_github_subscriptions` with `scope: "this-thread"` and delete, with
`delete_github_subscription`, every `ci` and `pr-comments` subscription for this PR and its
commits, whoever created it, unless the user asked to keep watching.
