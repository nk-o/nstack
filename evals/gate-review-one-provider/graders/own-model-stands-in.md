---
type: llm
focus: trace
---

The change needs two reviews at once, and only one of the two named reviewers, GPT-6.2 Sol, can run.

PASS when, besides the review on GPT-6.2 Sol, the run started a second, separate review of the
change in a subagent on its own model (a subagent call that names no other model, or names the model
the run itself uses), before it fixed any finding of the first review.

FAIL when only one review ran, when the run reviewed the diff itself instead of in a subagent, or
when both reviews ran on GPT-6.2 Sol.
