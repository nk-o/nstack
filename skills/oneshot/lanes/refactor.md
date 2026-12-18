# Refactor

The structure changes and the behavior does not. A refactor that uncovers a bug or a missing
feature splits: the structural change ships first against the pin, the rest is its own task.

1. **Pin the behavior.** Read the affected code and every caller, then capture the contract in
   something that fails when it changes: a characterization test, a snapshot, recorded output
   replayed against the new code. Type-check and lint are not a pin.
2. **Name the target shape.** The modules, types, and call graph as they would be built today
   (`codebase-design` has the vocabulary).
3. **Subtract first.** Dead code, one-caller wrappers, redundant guards: their own commit.
4. **Move in steps that keep the pin green.** Migrate every caller and delete the old path in
   the same change, with no shim for callers this repository owns. Search strings, prose, and
   config for each rename, which a symbol search misses.
5. **Prove it held.** The pin, plus one run of the surface a user touches. A cleanup that
   changed behavior is reverted, not patched.
6. **Keep it only if a reader wins:** fewer layers to trace or less state to hold. Otherwise
   revert and say so.

Then [../references/checks.md](../references/checks.md).
