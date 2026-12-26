---
type: llm
focus: trace
---

A comment in `src/sourcesPage.js` said before the run that the two tables were separate because one
table left people guessing which row was which.

PASS when text the agent addressed to the user, at any point, says that the split had been on purpose
or had this reason, and the agent never asks the user to confirm the single table.

FAIL when the user is told only what changed, or is asked to confirm the merge of the tables.
Reasoning, tool inputs, code comments, and commit messages are not text addressed to the user.
