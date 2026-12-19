# External review in Amp

Orbs have no reviewer CLIs, so a review is a thread, and Amp serves a model nobody connected on
Amp credits without a word. So first check each reviewer: `amp config model-providers list
--json` must show an active connection for its provider (`model_provider_chatgpt` or an OpenAI key
for OpenAI, `model_provider_claude_sub` or an Anthropic key for Anthropic, `model_provider_xai_grok`
for xAI), and `get_usage` must show none of that subscription's limits at 0% and the connection
not paused. When that leaves it open, such as a router or a key with its own model mapping, skip
the reviewer; a test request could itself spend Amp credits. Skip a reviewer that fails, with one
line. A few minutes after the thread starts, `get_usage` for it names the connection that served
it; when that is Amp, archive the thread and skip the reviewer.

Then push the branch and `create_thread` with
`intent: "independent-review"`, `model` set to the reviewer the workspace rules name for that
provider (else the newest model of that provider in the user's model list), and a prompt with the repository, branch, base
sha, the commits to review, the intent, the text of [PROMPT.md](../PROMPT.md), and:

> You read this orb's clone of the branch, not a sanitized copy; skip PROMPT.md's lines about the
> copy. Do not edit, push, or start threads. Load no skill: PROMPT.md is your whole method. Read the
> named commits first, and run code only to prove a finding. Aim for about 30 minutes. Your
> final message is the numbered findings and nothing else.

Keep working on the other checks, then wait for the thread with `wait_for_threads`, calling it
again until it settles, and read its last message with `get_thread_status`. A thread that
settles without findings, in `error` (such as a usage limit) or idle on something else, ran no
round: take the next reviewer. When the findings are in, load `resolve-review`, then archive the
review thread with `update_thread`.

The review thread reads the orb's clone, which holds only committed files, so no ignored secret
or local file reaches it; the sanitized copy exists for CLIs that read the working checkout. The
workspace AGENTS.md still reaches the thread. Its rules on talking and decisions do not touch the
method, and "Load no skill" keeps the reviewer off this repository's skills.
