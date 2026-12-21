---
timeout_seconds: 2400
tags: [gate]
---

Add discount codes to the cart total in this repository and do it yourself, without new
sessions.

`cartTotal` in `src/total.mjs` should take an optional discount code as its second argument.
`SAVE10` takes 10% off and `SAVE20` takes 20% off the subtotal. An unknown code throws an error
that names the code. Prices are in cents, so round the result to a whole cent.

`origin` points to a local bare repository, so pushing works without network access. I'll be
away. Go with your recommendations.
