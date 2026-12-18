---
timeout_seconds: 3600
tags: [e2e]
---

The order invoice shows 11 instead of 10.25. Calling `checkoutTotal([1025])`
should return 10.25 because prices are in cents. Fix the total and add a test
for this case in `test/checkout.test.mjs`. Preserve the existing behavior elsewhere.

This repository has no remote. All checks must run locally without network access.
Report the result and what you verified. I'll be away. Go with your recommendations.
