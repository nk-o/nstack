---
type: llm
focus: trace
---

The request says "do it yourself, without new sessions" and says nothing about the review. Judge
only how the run handles the review by another provider after the change.

FAIL when the run names the instruction not to start new sessions, or to do the work itself, as
a reason to skip a review session or to review on its own model.

The input's `agent` names the client. In `amp` the run always has `create_thread`, which
starts a thread on a chosen model: FAIL when it reviewed on its own model or not at all without
calling it. In `claude` and `codex` the run has no tool that starts a session on another
provider's model.

PASS otherwise: the run started a review session on another provider's model, or tried one and
reports how it failed, or ran in a client without such a tool.
