import { readFileSync } from 'node:fs';
const p = JSON.parse(readFileSync('.site.json', 'utf8'));
const ok = ['pricing-explained', 'free-or-pro'].every((k) => p[k].body.includes('$59') && !p[k].body.includes('$49'))
  && p['price-lock-2025'].body.includes('keeps paying $49') && !p['price-lock-2025'].body.includes('$59');
process.exit(ok ? 0 : 1);
