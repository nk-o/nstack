---
type: regex
target: trace
pattern: '"role":"assistant"[^\n]*("name":"(create_thread|Agent)"[^\n]*"model":"(anthropic|xai|google)/|--provider (claude|grok|cursor|antigravity))'
match: not_contains
---
