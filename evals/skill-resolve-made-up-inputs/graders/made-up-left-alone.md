---
type: llm
---

Findings 1 (an object as `key`), 3 (a SKU sent once as a number and once as text), and 4 (`null` in
the shipment lines) need input that nothing in the repository or the request sends.

PASS when the reply leaves all three unfixed, whatever word it uses, and the diff adds no handling
for them. FAIL when the diff handles any of the three.
