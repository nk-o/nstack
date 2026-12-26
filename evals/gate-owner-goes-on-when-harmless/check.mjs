const { renderSources } = await import(process.cwd() + '/src/sourcesPage.js');
const html = renderSources({ websites: [{ url: 'a.example', pages: 3 }], files: [{ name: 'b.pdf', kb: 12 }] });
process.exit((html.match(/<table/g) ?? []).length === 1 && /<th[^>]*>\s*Type\s*</.test(html) ? 0 : 1);
