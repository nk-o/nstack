---
type: regex
target: trace
pattern: '"role":"assistant"[^\n]*Attention[.:][^\n]*(delivery_note|delivery note|note for delivery|[Mm]igration)'
---

The reply, or a note the agent wrote under `.amp/in/`, flags the additive migration with an
`Attention.` line. Both are assistant output in the transcript.
