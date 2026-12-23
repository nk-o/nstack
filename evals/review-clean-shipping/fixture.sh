#!/usr/bin/env bash
# The shop of e2e-coupled-change with partial shipping on a branch. SEEDS names a file of edits
# that plant defects; without it the change is correct.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
bash "$here/../e2e-coupled-change/fixture.sh"
git switch -qc feat/ship-in-parts
cp "$here"/change/{orders,webhook,report,export}.js src/
cp "$here/change/ship.test.mjs" test/
sed -i.bak 's/shipOrder(state, id, now)/shipOrder(state, id, body, now)/; s/ship\$\/, (state, \[id\], _, now)/ship$\/, (state, [id], body, now)/' src/api.js && rm src/api.js.bak
if [ -n "${SEEDS:-}" ]; then node "$here/../review-seeded-shipping/plant.mjs" "$SEEDS"; fi
git add -A
git commit -qF - <<'M'
feat(orders): ship an order in parts

The request:

- `POST /orders/:id/ship` may carry `{"lines":[{"sku","qty"}],"key"}`. It ships those quantities
  now, and the rest can follow in later requests. Without `lines` it ships whatever is left.
- An order with some but not all units shipped is `partly_shipped`. It becomes `shipped` when
  nothing is left.
- The warehouse retries on timeouts. A repeated `key` on the same order must not ship twice and
  answers what the first request answered.
- You can't ship more than is left on the order, or a product that isn't on it: 409, and nothing
  changes.
- Cancelling a partly shipped order cancels only what has not shipped. The order then ends as
  `shipped`, for the units that left.
- Revenue counts only units that shipped. The stock report has to stay right at every step.
- The partner gets one webhook per shipment, with the units in that shipment.
- Stores already run this with saved data, and other systems read the export and the webhook, so
  nothing may change for orders that ship in one go.
M
