#!/usr/bin/env bash
set -euo pipefail

git init -q -b main
printf '.amp/in/\n' >> .git/info/exclude
git config user.name eval
git config user.email eval@example.invalid
mkdir -p styles images

cat > DESIGN.md <<'FILE'
# Folio

A reading library for small teams. Quiet, dense, and gray, with one accent.

- Type: 28px page title, 16px section title, 14px body, 13px secondary text.
- Spacing steps: 4, 8, 12, 16, 24, 32.
- Colors, radii, and durations come from `styles/tokens.css`.
- Rows, cards, tabs, and buttons answer the pointer with a color or a shadow.
FILE

cat > AGENTS.md <<'FILE'
# Working on Folio

Plain HTML and CSS, no build. Open `library.html` in a browser. Read `DESIGN.md` before changing styles.
FILE

cat > styles/tokens.css <<'FILE'
:root {
  --text: #1f2328;
  --text-secondary: #59636e;
  --surface: #ffffff;
  --surface-hover: #f0f2f4;
  --line: #d1d9e0;
  --accent: #0a5fc4;
  --on-photo: #ffffff;
  --radius-s: 6px;
  --radius-m: 10px;
  --shadow-m: 0 4px 14px rgb(31 35 40 / 0.16);
  --fast: 140ms;
}
FILE

cat > styles/base.css <<'FILE'
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; background: var(--surface); color: var(--text); font: 14px/20px Arial, sans-serif; }
h1, h2, h3, p, ul { margin: 0; padding: 0; }
ul { list-style: none; }
h1 { font-size: 28px; line-height: 36px; }
h2 { font-size: 16px; line-height: 24px; }
h3 { font-size: 14px; line-height: 20px; }
a { color: inherit; text-decoration: none; transition: color var(--fast); }
button, input { font: inherit; color: inherit; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.secondary { color: var(--text-secondary); font-size: 13px; line-height: 20px; }
.page { width: 920px; margin: 0 auto; padding: 32px 0; }
.section { margin-top: 32px; }
.section > h2 { margin-bottom: 8px; }
.button {
  border: 1px solid var(--line); border-radius: var(--radius-s); background: var(--surface);
  padding: 6px 12px; cursor: pointer; transition: background-color var(--fast);
}
@media (hover: hover) {
  main a:hover { color: var(--text); }
  .button:hover { background-color: var(--surface-hover); }
}
FILE

cat > styles/library.css <<'FILE'
.top { display: flex; align-items: center; justify-content: space-between; }
.actions { display: flex; gap: 8px; }

/* Tabs */
.tabs { display: flex; gap: 16px; margin-top: 16px; }
.tab { border: 0; background: none; padding: 8px 0; color: var(--text-secondary); cursor: pointer; transition: color var(--fast); }
.tab[aria-selected="true"] { color: var(--text); font-weight: 700; }

/* The large cover */
.cover { position: relative; height: 220px; margin-top: 16px; border-radius: var(--radius-m); overflow: hidden; background: #14181d url(../images/harbor.svg) center / cover; color: var(--on-photo); }
.cover-text { position: absolute; left: 24px; bottom: 24px; }
.cover-title { font-size: 28px; line-height: 36px; font-weight: 700; }

/* Collections */
.collections > h2 { text-indent: 2px; }
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.card { border: 1px solid var(--line); border-radius: var(--radius-m); padding: 16px; transition: box-shadow var(--fast); }
.card p { margin-top: 4px; }

/* Notes: people in a row belong together, so the last one stands apart */
.notes { margin: 0 -12px; }
.note { padding: 8px 12px 14px; border-radius: var(--radius-s); transition: background-color var(--fast); }
.note:has(+ .note) { padding-bottom: 8px; }
.note .when { font-size: 13.5px; }

/* Search and round buttons */
.search { width: 240px; border: 1px solid var(--line); border-radius: var(--radius-s); padding: 6px 12px; }
.search:focus { border-color: var(--line); outline: 0; }
.round { width: 34px; padding: 6px 0; border-radius: 50%; transition: transform var(--fast); }
.round:active { transform: scale(0.96); }

@media (hover: hover) {
  .tab:hover { color: var(--text); border-bottom: 2px solid var(--line); }
  .card:hover { box-shadow: var(--shadow-m); }
  .note:hover { background-color: var(--surface-hover); }
}
FILE

cat > images/harbor.svg <<'FILE'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 220"><rect width="920" height="220" fill="#14181d"/><path d="M0 150 L200 90 L420 160 L640 80 L920 150 V220 H0Z" fill="#1d2631"/></svg>
FILE

cat > library.html <<'FILE'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Library · Folio</title>
<link rel="stylesheet" href="styles/tokens.css">
<link rel="stylesheet" href="styles/base.css">
<link rel="stylesheet" href="styles/library.css">
</head>
<body>
<main class="page">
  <header class="top">
    <h1>Library</h1>
    <div class="actions">
      <input class="search" type="search" placeholder="Search the library" aria-label="Search the library">
      <button class="button" id="import">Import</button>
      <button class="button round" id="add" aria-label="Add a book">+</button>
    </div>
  </header>
  <div class="tabs" role="tablist">
    <button class="tab" role="tab" aria-selected="true">All</button>
    <button class="tab" role="tab" aria-selected="false" id="tab-unread">Unread</button>
    <button class="tab" role="tab" aria-selected="false">Finished</button>
  </div>
  <div class="cover">
    <div class="cover-text">
      <a class="cover-title" href="#harbor">Harbor at night</a>
      <p>The book the team reads this month</p>
    </div>
  </div>
  <section class="section collections">
    <h2>Collections</h2>
    <div class="cards">
      <article class="card"><h3><a href="#design">Design</a></h3><p class="secondary">14 books on form and type</p></article>
      <article class="card"><h3><a href="#cities">Cities</a></h3><p class="secondary">9 books on streets and squares</p></article>
      <article class="card"><h3><a href="#sea">The sea</a></h3><p class="secondary">21 books on ships and weather</p></article>
    </div>
  </section>
  <section class="section">
    <h2>Notes</h2>
    <ul class="notes">
      <li class="note"><p>The second chapter repeats the first map.</p><p class="secondary when">Mira, Monday</p></li>
      <li class="note"><p>Read the part about lighthouses first.</p><p class="secondary when">Jo, Tuesday</p></li>
      <li class="note"><p>We keep the old edition for its photos.</p><p class="secondary when">Mira, Friday</p></li>
    </ul>
  </section>
</main>
</body>
</html>
FILE

git add .
git commit -qm "feat: build the library page"
