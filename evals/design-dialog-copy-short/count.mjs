// Prints the body text of each confirmation. Exits 1 unless there are three, each with a question
// for a title and 1 to 20 words of body.
import { execFileSync } from 'node:child_process';
const html = execFileSync('node', ['render.mjs'], { encoding: 'utf8' });
const short = [...html.matchAll(/<dialog[\s\S]*?<\/dialog>/g)].map(([dialog]) => {
  const body = [...dialog.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1].replace(/<[^>]+>/g, ' ').trim()).join(' ');
  const words = body.split(/\s+/).filter(Boolean).length;
  console.log(`${words} words: ${body}`);
  return /\?\s*<\/h2>/.test(dialog) && words >= 1 && words <= 20;
});
process.exit(short.length === 3 && short.every(Boolean) ? 0 : 1);
