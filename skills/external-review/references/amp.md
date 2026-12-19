# External review in Amp

Orbs have no reviewer CLIs, so a review is a thread. Push the branch, then `create_thread` with
`intent: "independent-review"`, `model` set to the reviewer the workspace rules name for that
provider (else the newest model of that provider in the user's model list), and a prompt with the repository, branch, base
sha, the commits to review, the intent, the text of [PROMPT.md](../PROMPT.md), and:

> You read this orb's clone of the branch, not a sanitized copy; skip PROMPT.md's lines about the
> copy. Do not edit, push, or start threads. Load no skill: PROMPT.md is your whole method. Read the
> named commits first, and run code only to prove a finding. Aim for about 30 minutes. When
> finished, send thread <this thread's ID> your numbered findings in one send_thread_message.

The models are reachable to every workspace member through Amp, so the review runs for everyone,
not only those with provider CLIs. End the turn or keep working; the findings arrive as a
message. Archive the review thread with `update_thread` once they are in.

The review thread reads the orb's clone, which holds only committed files, so no ignored secret
or local file reaches it; the sanitized copy exists for CLIs that read the working checkout. The
workspace AGENTS.md still reaches the thread. Its rules on talking and decisions do not touch the
method, and "Load no skill" keeps the reviewer off this repository's skills.
