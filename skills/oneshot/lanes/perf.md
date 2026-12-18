# Perf

Every kept change ties to a measurement. Reading the source is not measuring.

1. **Baseline.** Reproduce the slow case on the surface where it was reported, with a workload
   that shows it (data size, history, concurrency). Measure with one repeatable command that
   prints the median and spread of several runs. Record the number and the target; with no
   target in the request, set one a user would call done and say it. A goal with no reported
   slowness starts by committing that benchmark on its own.
2. **Pin what users see and what gets written.** A faster path often changes behavior no test
   covers: an upsert that overwrites a field, a cache that serves a stale value, a smaller
   response that drops a field. List the screens, responses, records, and caches the path
   touches, and write one command that runs the workload and dumps its output, run twice on
   the base with run-to-run noise (ids, timestamps) replaced by placeholders.
3. **Hypotheses from the measurement.** Each names a mechanism and the move it implies: delete
   unused work, batch, cache (and say what invalidates it), index, defer, move off the hot
   path. Try a move only when the measurement shows its signal.
4. **One change, one measurement.** Make it, run the same command. Keep it only when the number
   moves past the noise, checks stay green, and the step 2 dump still matches. Otherwise
   revert it in full. One commit per kept change.
5. **Report the numbers.** Before, after, and the change for each kept commit, as a table. A
   target not reached is reported as the number reached, never as met.

A change to an environment other people use (a shared server, a CDN, production) needs the
user's consent per **Decisions** in `using-nstack`.

Then [../references/checks.md](../references/checks.md).
