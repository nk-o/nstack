# nstack in Amp

- Several subagents at once: `Task` with `mode: "async"`.
- A separate session: `create_thread`; it reports with `send_thread_message`; then archive it with
  `update_thread`. Many independent sessions: a Space.
- Merge: `gh pr merge --squash --delete-branch`.
- A server the user opens: `amp orb service start <name> --command '<cmd>' --portal`.
- Skip the CI subscription on a repository with no workflows.
