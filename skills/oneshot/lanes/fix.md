# Fix

1. **Reproduce.** Run `diagnose` through its Probe step. Its loop is the reproduction: one
   command, already run, that is red on this bug. When a user can see the bug, also save a
   screenshot or recording of it as the Before. A bug with no loop cannot be proven fixed:
   stop, say what you tried, and ask for what would reproduce it.
2. **Name the mechanism.** The one hypothesis that survived the probes, with the `file:line`
   and the probe output that show it, before planning any fix.
3. **Pin what must not change.** Name every other caller of the code the fix will touch and
   capture what each does today as a re-runnable table (step 2 of the skill). The callers the
   task never mentions matter most, because that is where a shared-helper fix breaks things.
   Where nothing else reaches the code, write `n/a:` and why.
4. **Fix at the cause.** The smallest change at the layer where the mechanism lives. When a
   shared helper is the cause but other callers rely on its current behavior, change the
   caller that is wrong or add the narrow variant it needs, not the shared behavior.
5. **Test.** When the reported input is worth guarding, add one test through the public
   interface that fails on the base and passes now, and show both runs. Commit the failing
   test before the fix when the history should tell the story.

Then [../references/checks.md](../references/checks.md).
