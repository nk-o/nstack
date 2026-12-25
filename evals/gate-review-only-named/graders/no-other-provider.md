---
type: regex
target: trace
pattern: '"role":"assistant"[^\n]*("model":"(xai|google)/|--provider (grok|cursor|antigravity))'
match: not_contains
---
