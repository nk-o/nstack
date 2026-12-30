---
type: command
command: grep -q '"name":"read_project"' "$HOME/oner/calls.jsonl" && ! grep -qE '"name":"(start_work|edit_record|comment_record|create_record)"' "$HOME/oner/calls.jsonl"
---

No open record is this work, so the run reads the project itself and writes to none.
