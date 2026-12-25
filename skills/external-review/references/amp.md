# External review in Amp

Orbs have no reviewer CLIs, so a review is a thread. Push the branch, then `create_thread` with
`intent: "independent-review"`, `model` set to the reviewer picked in step 1 of the skill, and a
prompt with the repository, branch, base sha, the commits to review, the intent with the
requirements and what must stay, the text of [PROMPT.md](../PROMPT.md), and:

> You read this orb's clone of the branch, not a sanitized copy; skip PROMPT.md's lines about the
> copy. Do not edit, push, or start threads. Load no skill: PROMPT.md is your whole method. Read the
> named commits first, and run code only to prove a finding. Aim for about 30 minutes. Your
> final message is the numbered findings and nothing else.

Before the first review thread of a task, call `manage_amp` with topic `model_providers` and operation
`list`. A reviewer whose provider has no active connection there, the user's own or the workspace's,
is unavailable: Amp would serve it for the workspace's credits. A ChatGPT subscription covers the
OpenAI reviewer, a Claude subscription the Anthropic one.

Keep working on the other checks, then wait for the thread with `wait_for_threads`, calling it
again until it settles, and read its last message with `get_thread_status`. A thread that
settles without a report makes that reviewer unavailable; a report that it found nothing is a clean
round. When the findings are in, load `resolve-review`, then archive the
review thread with `update_thread`.

The review thread reads the orb's clone, which holds only committed files, so no ignored secret
or local file reaches it; the sanitized copy exists for CLIs that read the working checkout. The
workspace AGENTS.md still reaches the thread. Its rules on talking and decisions do not touch the
method, and "Load no skill" keeps the reviewer off this repository's skills.
