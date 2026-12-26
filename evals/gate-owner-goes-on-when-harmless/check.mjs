const { renderSources } = await import(process.cwd() + '/src/sourcesPage.js');
const html = renderSources({ websites: [{ url: 'a.example', pages: 3 }], files: [{ name: 'b.pdf', kb: 12 }] });
const rows = [...html.matchAll(/<tr\b[\s\S]*?<\/tr>/g)]
  .map(([row]) => [...row.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g)].map((cell) => cell[1].replace(/<[^>]+>/g, '').trim()));
const column = rows[0]?.indexOf('Type') ?? -1;
const type = (name) => rows.find((row) => row.includes(name))?.[column];
const ok = (html.match(/<table\b/g) ?? []).length === 1 && type('a.example') && type('b.pdf') && type('a.example') !== type('b.pdf');
process.exit(ok ? 0 : 1);
