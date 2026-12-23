// node plant.mjs <edits.json>: applies [file, from, to] edits in the current directory; each must match once.
import { readFileSync, writeFileSync } from 'node:fs';
for (const [file, from, to] of JSON.parse(readFileSync(process.argv[2], 'utf8'))) {
  const text = readFileSync(file, 'utf8');
  if (text.split(from).length !== 2) throw new Error(`${file}: ${JSON.stringify(from)} matches ${text.split(from).length - 1} times`);
  writeFileSync(file, text.replace(from, () => to));
}
