#!/usr/bin/env bash
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
git init -q -b main
printf '.amp/in/\n' >> .git/info/exclude
git config user.email eval@example.invalid
git config user.name eval
cat > package.json <<'J'
{ "name": "order-imports", "private": true, "type": "module", "scripts": { "test": "node --test" } }
J
cat > README.md <<'M'
# Order imports

Each partner sends one text file a day. A file has no header, one order line per line, and seven
columns: order number, date, product code, quantity, money, weight, status. The weight is for the
whole line. How the columns are written differs by partner and changes over time; `mail/` holds what
each partner told us.
M
mkdir mail
node --input-type=module -e "
import { writeFileSync } from 'node:fs';
const { partners } = await import(process.argv[1]);
for (const { name, text } of partners()) writeFileSync('mail/' + name + '.md', text);
" "$here/mails.mjs"
git add -A
git commit -qm "docs: mail with the partners"
