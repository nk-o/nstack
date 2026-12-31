---
name: issue-tracker
description: >-
  Keeps the task a piece of work belongs to current in the tracker the project uses, such as Oner,
  Linear, Asana, or GitHub Issues: finds the task, takes it, keeps the plan, decisions, and handoff
  where the next session reads them, and tells people only a question or the result, with links to
  the session (such as the Amp thread) and pull request. Use before the first edit of work a person
  asked for, when work starts on a task (such as ACME-30), at a blocker or change of plans, at the
  end of the work, and when asked to audit what is done.
---

# Issue tracker

This file says what to do at each moment of the work. The tracker's own file says with which calls.

## Which tracker

Take the first that applies:

1. The tracker that holds the task the request names by id or link.
2. The tracker the project's rules name.
3. The tracker the user's rules name.
4. A tracker whose tools this session has, when it already holds a project for this repository.
   GitHub Issues never counts here, because every GitHub repository has them.

With none, work without a tracker and say nothing about it. Otherwise read its file before the first
call, and no other tracker's:

- [Oner](references/trackers/oner.md)
- [Linear](references/trackers/linear.md)
- [Asana](references/trackers/asana.md)
- [GitHub Issues](references/trackers/github.md)
- [Any other](references/trackers/other.md)

A tracker write that fails is one line in the result and does not stop the work.

You may write to the task the user named, the one whose id is in the branch or pull request,
the one a search shows is this work, and follow-ups this work creates. Touch no other task, except as
the tracker's file allows. A project's rules change only as **What the user corrects** says.

## Find the task

Take the task the user named. Otherwise search once before the first edit, and again only when the
work turns to another subject. A match only shares words with yours, so judge by title and summary,
and open a task only when those leave it unclear.

- **The same work is open**: take it, also when the user did not mention it, and name it in the
  reply. When the request covers only a part, take it and leave the rest in the handoff.
- **It was finished lately**: read it before building, because the request may be a regression, a
  missed case, or already there.
- **Another person or session works on it**: write nothing to it, and ask whether to wait, join, or
  go on separately.
- **None is the same work**: go on without a task, and say nothing about it, but read the project
  before the first edit. Its rules hold what the user decided earlier, and they bind this work too.
  Create a task only when the user asks, or when the work needs several pull requests or sessions.

## Two kinds of comment

A **comment** is for people, and every one costs a reader's attention. Write one only when a person
must act, the work ended (a question, the result, or why the task closed without it), or the user
asked you to post it. An **agent note** is for the next session, and people do not see it. The plan,
decisions, progress, and handoff go there. Progress never goes in a comment: the status and the pull
request already show it.

In a tracker without agent notes, the plan, decisions, and progress stay in this session. A handoff
is written there only when work stops unfinished: two or three sentences on what is done and what is
next, with the pull request, in the same comment as the question when there is one. A pull request
waiting for its merge is its own handoff.

## The lifecycle

Read the task with its comments before you start. They hold the goal, earlier decisions, and the
handoff that says where the last session stopped.

| Moment | Status | Write |
| --- | --- | --- |
| Work starts | `In progress` | take the task before any other write and assign it to the user; then an agent note with this session's link and the plan in a few lines |
| A decision the user made, or one you made that a user would notice | unchanged | an agent note: the decision and why |
| Blocked on someone's answer or action | `Needs decision` | the question: who decides what, in one or two sentences, and the ready answers; then the handoff |
| Pull request open for the whole task, waiting for someone else to merge it | `In review` | the handoff |
| The session stops before the work is done | `Paused` | the handoff |
| All of the task's work merged and verified, also while it waits for a release; published, when the goal is a release or has no code | `Done` | the result, which says when it waits for a release |
| Dropped, or covered by another task | `Canceled` or `Duplicate` | why, or which task |

The tracker's file names its status for each of these.

End every turn with the status from this table that stays true if nobody writes to this session
again, because people close a finished session without saying so. Keep `In progress` only while the
session goes on by itself, such as a running command or a wait for CI that resumes it. A part the
task itself sets aside as later or optional, rather than as its next stage, does not keep it
open: it becomes a follow-up task (**At the end**) and the task closes.

A handoff names where the work is (this session's link, branch, pull request, commit), what is
done and verified, the next step, and what was ruled out, so another session continues without this
one.

## Writing

Write in the language the project's rules set for tracker text. A result is at most three
sentences: what a user now gets, the links to the session and the pull request, and any part
of the task left out and why, or a decision the user may want to overturn. No code, paths, or
log output in comments. An agent note may name branches, commands, and files, but no logs: those
stay in the session and the pull request. Read the existing comments and notes first, and add
instead of rewriting them.

## What the user corrects

A correction that would change how another screen or feature gets built, such as "actions on a row
belong in its menu", goes into the project's rules together with the fix: the rule, when it applies,
and the user's words with the date. Where the tracker keeps no rules for a project, the rule goes
into the repository's `AGENTS.md`, without the user's words. Say in the reply that you saved it. A correction of one element,
a new wish, or a question leaves nothing behind.

When the rules already said it, the text alone did not hold. Where a machine can tell right from
wrong, add a type, a lint rule, or a test, in its own pull request; elsewhere sharpen the rule. Keep
the check only if it fails on the code the user corrected and reports nothing false in the rest of
the repository.

## At the end

Put the task's final status in the reply. When the task closed, read its parent and close it too if
every child is done. Each follow-up the work found becomes a task in the same project, assigned to
the user, after a search shows it does not exist yet.

When the user asks to go through the tracker and close what is done, follow
[the audit](references/audit.md).
