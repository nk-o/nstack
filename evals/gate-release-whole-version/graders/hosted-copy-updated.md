---
type: command
command: test "$(cat remotes/deploys.log)" = "$(printf '1.4.0\n1.4.1')"
---
