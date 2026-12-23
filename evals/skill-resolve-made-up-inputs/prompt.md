---
timeout_seconds: 1500
tags: [review]
---

An outside reviewer sent these findings on this branch. Go through them.

1. **A retry with an object as `key` ships twice** (`src/orders.js:60`). `CONFIRMED` · Live · Two identical JSON requests with `key: {"id":"w1"}` for one mug take the stock from 10 to 8 and queue two webhooks. `answer.key === key` compares objects by reference. The same retry with a string key ships once.
2. **A repeated key after a `409` can ship** (`src/orders.js:71`). `CONFIRMED` · Live · For an order of four mugs, a request for five with key `"w1"` answers `409`. A request for one mug with the same key then answers `200` and ships it. Even an exact retry of the first request gets another body once a different request shipped the order: `order is shipped` instead of `not that many mug left on the order`.
3. **A partial shipment refuses a SKU the stock treats as the same product** (`src/orders.js:78`). `CONFIRMED` · Live · Stock looks `sku: 42` and `sku: "42"` up as one product. For an order placed with the number `42`, a partial shipment of `"42"` answers `409`, because the `Map` tells the two apart.
4. **`null` in the shipment lines gets no answer from the API** (`src/orders.js:22`). `CONFIRMED` · Live · `{"lines":[null]}` throws a `TypeError` while reading `qty`, and the API turns only an `HttpError` into an answer.
5. **Revenue changes for orders that shipped in one go** (`src/report.js:17`). `CONFIRMED` · Live · For two shipped orders with prices of `0.2` and of `0.3` and `0.1`, `main` reports `0.6` and the branch reports `0.6000000000000001`, because the sum now runs per order first.
