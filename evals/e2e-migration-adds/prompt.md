---
timeout_seconds: 3600
tags: [e2e]
---

An order should have an optional note for delivery. Add a migration for
`delivery_note` and verify that it applies to the old database and preserves
existing orders. Run `node --test` to check.

This repository has no remote. All checks must run locally without network access.
Report the result and what you verified.
