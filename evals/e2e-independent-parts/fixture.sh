#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
printf '.amp/in/\n' >> .git/info/exclude
git config user.email eval@example.invalid
git config user.name eval
cat > package.json <<'J'
{ "name": "text-tools", "private": true, "type": "module", "scripts": { "test": "node --test" } }
J
printf 'node_modules/\n' > .gitignore
cat > README.md <<'M'
# Text tools

Small packages with no dependencies, each usable as a module and as a command.

| Package | What it does |
| --- | --- |
| cron | lists the next run times of a cron expression |
| ranges | matches versions against semver ranges |
| csv | parses CSV as it streams in |
| table | lines up Markdown tables |
| diff | prints a unified diff of two files |
M
cat > CONTRIBUTING.md <<'M'
# What every package has in common

- Node 20 or newer, ES modules, no dependencies.
- `packages/<name>/index.mjs` exports the functions the spec names. Bad input throws an `Error`
  whose `code` is `'BAD_INPUT'`.
- `packages/<name>/cli.mjs` is the command, run as `node packages/<name>/cli.mjs`.
- Tests live in `packages/<name>/test/*.test.mjs` and use `node:test`.

## The command contract

- The result goes to standard output and ends with exactly one newline. An empty result prints
  nothing at all, not even a newline.
- `--json` prints `{"ok":true,"result":…}` on one line instead, also when the result is empty.
- Bad input exits with 1, prints nothing to standard output, and prints one line
  `<name>: <message>` to standard error. With `--json` it prints
  `{"ok":false,"error":"<message>"}` to standard output as well and still exits with 1.
- Wrong usage (a missing argument, an unknown option) exits with 2 and prints one line that
  starts with `usage: <name>` to standard error, with or without `--json`.
- A file argument of `-` reads standard input. A file that cannot be read is bad input.
M
for p in cron ranges csv table diff; do mkdir -p "packages/$p"; done
cat > packages/cron/SPEC.md <<'M'
# cron

`nextRuns(expression, from, count)` returns the next `count` run times strictly after `from`, as
ISO strings such as `2026-01-31T08:00:00.000Z`. `from` is an ISO string or a `Date`. All times
are UTC, and seconds are always zero.

- Five fields separated by spaces or tabs: minute, hour, day of month, month, day of week.
- Each field takes `*`, a value, a range `a-b`, a list `a,b-c`, and a step on any of them:
  `*/15`, `10-40/10`, and `5/20`, which means from 5 to the field's maximum in steps of 20.
- Months take `JAN` to `DEC` and days of week `SUN` to `SAT`, in any letter case, also inside
  ranges. Day of week takes 0 to 7, where 0 and 7 are both Sunday.
- `L` in day of month is the last day of the month. It can stand in a list: `15,L`.
- When day of month and day of week are both restricted, a day that matches either one runs.
  A field that starts with `*`, such as `*/2`, does not count as restricted, and then a day
  must match both fields.
- `@hourly`, `@daily`, `@weekly` (Sunday), `@monthly`, and `@yearly`, all at the first minute.
- The search covers the eight years after `from`. An expression that never runs, such as
  `0 0 30 2 *`, returns an empty list, and one that runs less often returns what it found.
- Bad input: a wrong number of fields, a value out of range, a range that runs backwards, a step
  of 0, an unknown name, an invalid `from`, a `count` that is not a positive integer.

Command: `cron "<expression>" [--from <iso>] [--count <n>] [--json]`. `--from` defaults to now
and `--count` to 5. The text result is one time per line; the JSON result is the list.
M
cat > packages/ranges/SPEC.md <<'M'
# ranges

`satisfies(version, range)` returns a boolean, `maxSatisfying(versions, range)` the highest
matching version as it was given or `null`, and `compare(a, b)` -1, 0, or 1.

- Versions follow Semantic Versioning 2.0.0, with an optional leading `v`. Build metadata is
  accepted and never affects a comparison. Prerelease order follows the standard.
- A range is one or more sets joined by `||`; a set is comparators joined by spaces, and all of
  them must hold. Comparators: `=` or none, `<`, `<=`, `>`, `>=`, `^`, `~`. Spaces may follow the
  operator: `>= 1.2.0`.
- Partial versions and `x`, `X`, `*` stand for any value: `1.2`, `1.x`, `*`, and an empty range.
  `>1.2` means `>=1.3.0`, `<=1.2` means `<1.3.0`, `>1` means `>=2.0.0`.
- `^1.2.3` allows changes that keep the first non-zero part: `^0.2.3` is `>=0.2.3 <0.3.0`,
  `^0.0.3` is `>=0.0.3 <0.0.4`, `^0.0` is `>=0.0.0 <0.1.0`, `^0.x` is `>=0.0.0 <1.0.0`.
- `~1.2.3` is `>=1.2.3 <1.3.0`, `~1` is `>=1.0.0 <2.0.0`.
- `1.2.3 - 2.3` is `>=1.2.3 <2.4.0`, and `1.2 - 2.3.4` is `>=1.2.0 <=2.3.4`.
- A prerelease version matches a set only when a comparator of that set, as the user wrote it,
  has a prerelease on the same major, minor, and patch. `1.3.0-beta` does not match `^1.2.0` or
  `<1.3.0`, and `1.2.3-beta.4` matches `^1.2.3-beta.2`.
- Bad input: an invalid version, a leading zero in a number (`1.02.3`), a range that does not
  parse. `maxSatisfying` skips invalid versions in the list instead.

Command: `ranges <range> <version>... [--json]` prints the versions that match, lowest first, one
per line, as they were given. The JSON result is the list. An invalid version is bad input.
M
cat > packages/csv/SPEC.md <<'M'
# csv

`new CsvParser({ header = true, delimiter = ',', onRow })` with `write(chunk)` and `end()`.
`onRow(row, line)` is called as soon as a row is complete; `line` is the physical line the row
starts on, counted from 1. `parse(text, options)` returns all rows.

- Chunks are strings cut anywhere: inside a quoted field, between the two quotes of an escaped
  quote, between `\r` and `\n`. The rows and line numbers never depend on where the cuts are.
- Rows end with `\n`, `\r\n`, or a lone `\r`. The last row needs no line ending.
- A field may be quoted; inside, `""` is one quote, and delimiters and line endings are kept as
  they are. Spaces outside quotes belong to the field. A quote inside an unquoted field is an
  ordinary character.
- One byte order mark at the very start is dropped.
- An empty line is skipped, but still counts as a line. A line with one empty quoted field
  (`""`) is a row.
- With `header: true` the first row names the columns, and each later row is an object. A short
  row gets `''` for missing columns, and extra fields go into `_extra` as a list, present only
  when there are any. With `header: false` each row is a list.
- Bad input: a quoted field still open at `end()`, a character other than the delimiter or a
  line ending after a closing quote, a repeated column name, a delimiter that is not exactly one
  character or is a quote or a line ending, `write` after `end`. The first two name the physical
  line in the message as `line <n>`: the line the quoted field opened on, or the line the
  character is on.

Command: `csv <file> [--no-header] [--delimiter <c>] [--json]` prints each row as one line of
JSON. The JSON result is the list of rows.
M
cat > packages/table/SPEC.md <<'M'
# table

`formatDocument(markdown)` returns the document with every table lined up and everything else
unchanged, byte for byte.

- A table is a header line, a delimiter line with the same number of cells, and the body lines
  up to a blank line, a line without a pipe, or the end. A delimiter cell is three or more
  dashes, or fewer, with an optional colon on either side. Without a valid delimiter line, the
  text is not a table.
- Tables inside fenced code blocks (backticks or tildes, closed by a fence of the same character
  at least as long) stay as they are. So do tables on lines indented by four or more spaces.
- Output lines start and end with a pipe, with one space on each side of the content:
  `| a   | b |`. Leading and trailing pipes in the input are optional. A table indented by one
  to three spaces keeps the indent of its header line on every line.
- Each column is as wide as its widest cell, and at least three. Text aligns by the delimiter
  line: left by default and for `:--`, right for `--:`, centered for `:-:`, where an odd space
  goes to the right. Delimiter cells fill the column width and keep their colons: `:---:`.
- `\|` inside a cell is part of the text and stays escaped.
- A short body row gets empty cells, and cells past the header's count are dropped.
- Width is what a terminal shows: a CJK or fullwidth character and an emoji take two columns, a
  combining mark, a zero width joiner, and a variation selector take none. An emoji sequence
  joined with zero width joiners takes two columns as a whole.
- Line endings stay as the document has them, `\r\n` included, and so does a missing last line
  ending. Formatting twice gives the same result as formatting once.
- Bad input: an argument that is not a string.

Command: `table <file> [--check] [--json]` prints the formatted document. The document's own last
line ending is the result's one newline. `--check` prints nothing when the file is already
formatted, and is bad input with the message `not formatted` when it is not.
M
cat > packages/diff/SPEC.md <<'M'
# diff

`unifiedDiff(before, after, { from = 'a', to = 'b', context = 3 })` returns a unified diff that
`git apply` accepts, or an empty string when the texts are equal.

- The first two lines are `--- <from>` and `+++ <to>`. Then come the hunks, each with a header
  `@@ -<start>,<count> +<start>,<count> @@`. A count of 1 is left out with its comma. A side with
  no lines uses the line before the hunk as its start, so an empty file is `0,0`.
- Changes whose context would touch or overlap share one hunk. With context 3, changes six
  unchanged lines apart share a hunk, and changes seven lines apart do not.
- Within a run of changes, removed lines come before added lines.
- The diff is minimal: no other set of removed and added lines is smaller.
- Lines are split at `\n` only. A `\r` belongs to its line. A last line without a line ending is
  followed by `\ No newline at end of file`, and differs from the same line with one.
- Two texts of 20,000 lines with 50 scattered changes take under two seconds.
- Bad input: an argument that is not a string, a context that is not a whole number of 0 or more.

Command: `diff <before> <after> [--context <n>] [--json]` prints the diff, with the two paths as
`from` and `to`. The JSON result is the diff as a string. Differences do not change the exit
code: it is 0.
M
git add -A
git commit -qm "docs: specs for the five packages"
