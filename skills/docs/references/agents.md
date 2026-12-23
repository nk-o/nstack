# Lanes

A run of more than a few articles splits into lanes of subagents. Each lane gets a brief with the
run folder's path, the slugs it owns, the rules from the pilot or the user, and the command that
proves its part. Lanes that write different files run at once. Lanes that call the help center
share the platform's limits, as its file says under **Limits**.

## What a lane may decide

Every lane runs on the session's model; the user picks models. Lanes differ in what they decide:

- **Mechanical lanes** look up exact text, read articles into `live/`, upload media, write from
  `upload/`, publish, and verify. The brief names the exact tool calls, the files they read, and
  what to record. Such a lane stops at the first answer that differs from the brief and returns it.
- **Writers** read the code behind each sentence, because they find what the brief did not say: a
  default the inventory spells differently, a condition only the rendering code shows, a label
  that misleads.
- **The session** reads the writers' output itself before it ticks `checked`.

## The fresh reader at scale

Every article a run writes or changes gets a fresh reader, however many there are. A run of
many articles runs them in parallel, five at a time, one reader per article given that article
and its images alone, because a term another article defines would answer the reader's
question for it. The writer of a batch answers its reader's questions and the session reads the
answers.
