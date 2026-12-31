# Oner

Call the Oner MCP server's functions (in Amp, the module `tool_search` finds for "oner", through `code_exec`): `find_work`, `read_record`,
`search_records`, `list_projects`, `read_project`, `edit_project`, `edit_rule`, `edit_record`,
`comment_record`, `create_record`, `propose_changes`, `read_me`, `start_work`, `report_work`,
`end_work`. Oner calls a task a record. Its statuses have the names of the lifecycle table.

## Find

Call `find_work` with the repository, as `github.com/owner/name`, and `about`: the screen, feature, or
error by name, in English and in the language of the records. `open` holds the open matches and `done` the ones finished
lately. `project` holds the project's rules and its group's, also when no record matches. Call
`read_project` with its id when `moreRules` says some were left out, or when `project` has neither
`rules` nor `group`, since an older Oner server does not send them. Without `project` in the answer,
find it in `list_projects`.

## Work on a record

| Moment | Calls |
| --- | --- |
| Work starts | `start_work` before any other write; then `edit_record` with `assignee` set to the name `read_me` returns, and the agent note |
| Blocked | `end_work` with `question`; the handoff goes in `result` |
| Waiting for someone else's merge | `edit_record` with `In review`, which `end_work` keeps; then `end_work` with `outcome` `paused` and the handoff in `result` |
| The session stops early | `end_work` with `outcome` `paused` and the handoff in `result` |
| Done | `end_work` with `outcome` `done` and the result |
| Dropped or covered | `edit_record` with the status, then why, or which record, in `end_work` with `outcome` `done`, or in a comment when you hold no session |

**`start_work`** takes the record, `executor` as `Agent · Model`, such as `Amp · Claude Opus 5.5`,
and this session's link as `link`. Keep the `session` it returns. It sets the record's `executor` and
its status, which a document or reference keeps, so leave both alone at the start. Its `brief` is the
record with its comments and agent notes, and the project with its rules and its group's, which hold
for the work. Read the record again only before a later `edit_record`, which takes the values you
read as `before`.

It refuses while another session works on the record: then write nothing to the record, because an
edit would replace that session's status and executor, and ask as in **Find the task**.

**Staying live.** Oner shows Working while the session is live, and an hour of silence hides that.
Your edits and comments on the record keep it live, as `report_work` does, so call that one only when
an hour would pass without any of them, or to read a person's answer. After a longer silence call it
before you write anything: it brings the session back, or is refused because the session ended or
another one took the record. When it is refused, call `start_work` again if you continue.

**`end_work`** comes last. It writes the comment or note, sets the status, and closes the session, so
do neither by hand. It takes a `result` only with a link: the pull request or release, or else this
session's. Its answer holds the record's final status.

## Settled tasks you come across

When a task you read on the way, not your own, is already done by a merged pull request, or asks for
exactly what another task asks, call `propose_changes` with `sure: true` and the link of that pull
request or task in `reason`. First check in the pull request that it does all the task asks. Oner
applies the change at once, and a person can undo it. When you are less certain, write nothing. Look
for such tasks only when the user asks.

## Project rules

A rule has `text`, `when` it applies, and `decision`, which holds the user's words and the date.
`edit_rule` adds, changes, or removes one rule and leaves the others alone. It takes the project's
`id` and the whole `rule`, because a field you leave out is dropped; `null` removes it. To change or
remove one, add its key as `name` and the rule as you read it as `before`. A `conflict` means someone
changed it meanwhile: read `details.current` and decide whether your edit still holds. Pass a UUID as
`operation`, and after a call whose answer never came send the same call with the same UUID: it applies
once. A group's rules change only through `edit_group`, by the workspace's owner.

A server without `edit_rule` has only `edit_project`, which replaces all the rules at once: read the
project right before and send every rule it returned, unchanged, with the new one.

## Comments and notes

An agent note is `comment_record` with `agentActivity: true`: the app hides it from people, and
`read_record` returns it to the next session. Pass `executor` as `Agent · Model` on every
`comment_record`, so the app shows which model wrote it for the person. Both are append-only.

## Links and follow-ups

A record's address is its `link`. Its id stays out of the pull request, because Oner does not read
pull requests. A follow-up is `create_record` after `find_work`, with `assignee` set to the `read_me`
name; give it `executor` only when this session does that work too.
