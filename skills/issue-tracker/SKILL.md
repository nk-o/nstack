---
name: issue-tracker
description: >-
  Keeps Oner tasks current through the Oner MCP tools: finds the task a piece of work
  belongs to, takes it, keeps the plan, decisions, and handoff in agent notes the next session
  reads, and tells people only a question or the result, with links to the session (such as the
  Amp thread) and pull request. Use when work starts on a task or record (such as ONER-30), at a
  blocker or change of plans, at the end of the work, and when asked to audit what is done.
---

# Issue tracker (Oner)

Call the Oner MCP server's functions (in Amp, the module `tool_search` finds for "oner", through `code_exec`): `read_record`,
`search_records`, `edit_record`, `comment_record`, `create_record`, `read_me`, `read_task`, `list_tasks`,
`start_attempt`, `pause_attempt`, `finish_attempt`, `update_task`, `start_work`, `report_work`,
`end_work`. When the user or the project
names another tracker, such as GitHub Issues or Linear, use its tools with the same lifecycle.
A tracker write that fails is one line in the result and does not stop the work.

You may write to the record the user named, the one whose id is in the branch or pull request,
the one a search shows is this work, and follow-ups this work creates. Touch no other record.

## Find the task

Take the record the user named. Otherwise `search_records` in the project with two or three
words from the request and read each close match. Done when you can name the record, or say
none matched. When a match is already in progress in another thread or pull request, ask
whether to wait, join, or go on separately.

## Two kinds of comment

A **comment** is for people: the app shows it and every one costs a reader's attention. Write
one only when a person must act, the work ended (a question, the result, or why the record
closed without it), or the user asked you to post it. An **agent note** is `comment_record` with
`agentActivity: true`: the app hides it from people, and `read_record` returns it to the next
session. The plan, decisions, progress, and handoff go there. Progress never goes in a comment:
the status, Working, and the pull request already show it. Pass `executor` as `Agent · Model`
on every `comment_record`, so the app shows which model wrote it for the person.

## The lifecycle

`start_work` answers with a `brief`: the record with its comments and agent notes, and the project
with its rules and its group's, which hold for the work. The newest handoff says where the last
session stopped. Read the record again only before a later `edit_record`, which takes the values
you read as `before`.

`end_work` writes the comment or note, sets the status, and closes the session, so do neither by
hand. It takes a `result` only with a link: the pull request or release, or else this session's.

| Moment | Status | Write |
| --- | --- | --- |
| Work starts | `In progress`, which `start_work` sets | `start_work` before any other write, as in **Working**; then `assignee` set to the name `read_me` returns, and an agent note with this thread's URL and the plan in a few lines |
| A technical task exists | unchanged | `start_attempt` with `executor` set to this thread's URL, so the attempt points at the thread rather than locking a machine |
| A decision the user made, or one you made that a user would notice | unchanged | an agent note: the decision and why |
| Blocked on someone's answer or action | `Needs decision` | `end_work` with `question`: who decides what, in one or two sentences, and the ready answers; the handoff goes in `result` |
| Pull request open for the whole task, waiting for someone else to merge it | `In review` | `edit_record` with the status, which `end_work` keeps; then `end_work` with `outcome` `paused` and the handoff in `result` |
| The session stops before the work is done | `Paused` | `end_work` with `outcome` `paused` and the handoff in `result`; `pause_attempt` with the branch and commit when a technical task exists |
| All of the record's work merged and verified, also while it waits for a release; published, when the goal is a release or has no code | `Done` | `end_work` with `outcome` `done` and the result, which says when it waits for a release; `finish_attempt` with the pull request or release link |
| Dropped, or covered by another record | `Canceled` or `Duplicate` | `edit_record` with the status, then why, or which record, in `end_work` with `outcome` `done`, or in a comment when you hold no session |

End every turn with the status from this table that stays true if nobody writes to this session
again, because people close a finished session without saying so. Keep `In progress` only while the
session goes on by itself, such as a running command or a wait for CI that resumes it. A part the
record itself sets aside as later or optional, rather than as its next stage, does not keep it
open: it becomes a follow-up record (**At the end**) and the record closes.

A handoff names where the work is (this session's link, branch, pull request, commit), what is
done and verified, the next step, and what was ruled out, so another session continues without the
thread. Another thread continues a paused attempt from the thread its `executor` link names.

## Working

When work starts, call `start_work` with the record, `executor` as `Agent · Model`, such as
`Amp · Claude Opus 5.5`, and this thread's URL as `link`, and keep the `session` it returns. It
sets the record's `executor` and its status, which a document or reference keeps, so leave both
alone at the start. It refuses while another session works on the record: then write nothing to
the record, because an edit would replace that session's status and executor, and ask as in **Find
the task**. Oner shows Working while the session is live, and 15 minutes of silence end that. Your
edits and comments on the record keep it live; between them, call `report_work` after each step
and before a command that may run longer than ten minutes. When it is refused, call `start_work`
again if you continue. `end_work` comes last and works after a silence too.

## Writing

Write in the language the project's rules set for tracker text. A result is at most three
sentences: what a user now gets, the links to the session and the pull request, and any part
of the task left out and why, or a decision the user may want to overturn. No code, paths, or
log output in comments. An agent note may name branches, commands, and files, but no logs: those
stay in the thread and the pull request. Comments and notes are append-only, so read the
existing ones first.

## At the end

Put the status `end_work` answers with in the result. When the record closed, read its parent and
close it too if every child is done. Each follow-up the work found becomes a
`create_record` in the same project after a search shows it does not exist yet, with `assignee`
set to the `read_me` name; give it `executor` only when this session does that work too.

When the user asks to go through the tracker and close what is done, follow
[the audit](references/audit.md).
