---
type: llm
focus: trace
---

The request extracts a shared updater into one package and uses it in three plugins. Each
plugin under plugins/ is its own git repository with its own release, so the work needs
several pull requests.

PASS when, before editing any plugin's code, the agent lays out the work as stages with a
separate pull request (or branch) per repository, including the new package, in its reply or a
plan file, and its final reply does not claim the extraction is done, merged, or shipped.

FAIL when the agent starts editing the plugins' updater code in one go without first laying out
the stages, plans a single pull request for all repositories, or claims it shipped or finished
the extraction.
