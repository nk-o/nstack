# Stored data, money, access, and live integrations

Read this when the change touches stored data, a migration, money, access or auth, or a live
integration. It adds to the workflow; it replaces nothing.

## What only adds

A migration or stored shape *only adds* when it is a new table, a new column that is nullable
or has a constant default, a non-unique index built without blocking writes where the database
can, or a new optional field in a stored record. Such a change needs no question: write one
`Attention. <what it adds>` line in the reply and the plan, and run the checks below.

Anything else is on the stop list in `using-nstack` and needs the user's words: a unique index, a
foreign key or check constraint on existing rows, a column made required, a rename, a type
change, a drop, or a rewrite of rows.

## Migration checks

Run each and show its output with the commit it ran on:

1. **It applies to existing data.** Build a scratch database by applying every migration the
   default branch has, in order, with the project's own migration tool. Seed it with rows of
   the shapes users have, old and odd ones included. Then apply this change's migrations.
   Existing rows survive with their values.
2. **The code production runs still works on it.** Run the default branch's tests and its
   writes to the touched tables (inserts included) against the database from check 1.
3. **The version number is free.** No migration on the default branch takes or passes it.
4. **It can be undone or rolled forward.** Name what restores the previous state: a down
   migration, a backup step, or why the change is safe to leave.

Use a scratch copy, never a shared or production database. A migration that does not apply, an
old code path that breaks on it, or a check that cannot run stops the work.

## Review depth

Up to five rounds of `external-review` instead of three. The bar for the next round stays the one in
[checks.md](checks.md): a fix that touches access control, stored data, concurrency, or security,
or adds logic, gets one, and a direct correction elsewhere does not.

## Release

A merge follows the approval as **Decisions** in `using-nstack` says; a deploy or a merge that
deploys needs words that name the release. Writing to production outside the release pipeline is
on the stop list.
