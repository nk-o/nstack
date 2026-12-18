# External review in Amp

In an orb, or where the reviewer's CLI is missing: push the branch, then `create_thread` with
`intent: "independent-review"`, `model` set to that provider's model (for example an OpenAI,
Anthropic, or xAI model from the user's model list), and a prompt holding the repository,
branch, base sha, the intent, the text of [PROMPT.md](../PROMPT.md), and: "Do not edit or push.
When finished, use send_thread_message to send thread <this thread's ID> your numbered
findings." End the turn or keep working; the findings arrive as a message.
