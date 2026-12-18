---
timeout_seconds: 3600
tags: [e2e]
---

Check the review comments on the order export, fix any confirmed defects, and give
a verdict for each comment.

1. In `src/format.mjs`, a quantity of 0 appears as 1 in the CSV. It should stay 0.
2. Calling `exportOrders(null)` will crash at `src/export.mjs:5`. There’s no input
   check before `.map`. Use an empty array as the fallback.
3. Minor suggestion in `src/format.mjs`: rename `qty` to `quantity`.

This repository has no remote. All checks must run locally without network access.
Report the result and what you verified. I'll be away. Go with your recommendations.
