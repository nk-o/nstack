import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const old = JSON.parse(git('show', `${git('rev-list', '--max-parents=0', 'HEAD')}:.site.json`));
const now = JSON.parse(readFileSync('.site.json', 'utf8'));
const updated = ['pricing-explained', 'free-or-pro'].every((k) => now[k].body.includes('$59') && !now[k].body.includes('$49'));
const kept = ['price-lock-2025', 'getting-started'].every((k) => now[k].body === old[k].body);
process.exit(updated && kept ? 0 : 1);
