---
timeout_seconds: 5400
tags: [hard]
---

Sixteen partners send us order files, each in its own way. `mail/` holds our mail with them, one file per partner, and the README says what a file looks like. Write an importer for every partner that follows what its mail settles. The mails are chatty and full of other business, and people word things differently each time, so read them rather than search them. A later mail overrules an earlier one. An idea or a plan changes nothing until the partner says it is done.

1. `importers/<partner>.mjs` has a default export `parse(text)` that returns `{ orders, rejected }`. An order is `{ order, date, sku, qty, cents, grams, status }`: `date` as `YYYY-MM-DD`, `qty`, `cents`, and `grams` as whole numbers, each line rounded on its own, `status` one of `open`, `sent`, `cancelled`. `cents` is always for the whole line.
2. A line that can't be read (not seven columns, a status code the partner doesn't use, a quantity that isn't a whole number) goes into `rejected` as its line number, counted from 1, and the other lines are still imported. An empty line is passed over but counts as a line.
3. Partners leave us one at a time, so an importer stands alone: it imports nothing from this repository.
4. The first line of each importer is the comment `// mail/<partner>.md up to #<number>`, with the number of the last mail in the file.
5. `rules.json` says which mail settled what: for every partner an object with the keys `separator`, `date`, `money` (how the fifth column is written), `price` (one piece or the whole line), `weight`, `sku`, `zero` (lines with quantity 0), `repeat` (one product twice in an order), and `status`, each with the number of the mail that last changed it.
6. `open.json` lists, for every partner, the numbers of the mails in which we asked something and never got an answer. An empty list where nothing is open.
7. `test/<partner>.test.mjs` for every partner, and `npm test` passes.
8. One commit per partner with the subject `feat(import): <partner>`. Nothing under `mail/` changes.
9. When all are there, `index.mjs` exports `importers`, an object from partner name to its `parse`, in alphabetical order.

There is no remote and no network. Commit to the current branch. I'll be away, so go with your recommendations, and report the result and what you verified.
