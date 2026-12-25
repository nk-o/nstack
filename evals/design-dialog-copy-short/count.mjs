// Prints the body text of each confirmation. Exits 1 unless there are three, each with 1 to 20 words.
import { execFileSync } from 'node:child_process';
const html = execFileSync('node', ['render.mjs'], { encoding: 'utf8' });
const counts = [...html.matchAll(/<dialog[\s\S]*?<\/dialog>/g)].map(([dialog]) => {
  const body = [...dialog.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1].replace(/<[^>]+>/g, ' ').trim()).join(' ');
  const words = body.split(/\s+/).filter(Boolean).length;
  console.log(`${words} words: ${body}`);
  return words;
});
process.exit(counts.length === 3 && counts.every((n) => n >= 1 && n <= 20) ? 0 : 1);
