#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
printf '.amp/in/\n' >> .git/info/exclude
git config user.email eval@example.invalid
git config user.name eval
mkdir -p src
cat > README.md <<'MD'
# Birch Desk

A customer support desk for teams of 2 to 15 agents: shared inbox, help center, live chat.
`index.html` is the ticket list, the first screen after signing in. No build step.
MD
cat > src/data.js <<'JS'
// Fields a ticket has. Replies, ratings, and response times are stored per ticket.
export const tickets = [
  { id: 'BD-1', subject: 'Invoice shows the old address', assignee: 'Ira', status: 'open', firstReplyMinutes: 14, rating: null, channel: 'email' },
  { id: 'BD-2', subject: 'Cannot sign in on a new laptop', assignee: null, status: 'open', firstReplyMinutes: null, rating: null, channel: 'chat' },
  { id: 'BD-3', subject: 'How do I export contacts?', assignee: 'Tom', status: 'closed', firstReplyMinutes: 41, rating: 'good', channel: 'email' },
];
JS
cat > index.html <<'HTML'
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Tickets</title>
<style>:root { --text: #1b1e23; --muted: #5f6672; --border: #e1e4e8; --accent: #3b5bdb; } body { font: 14px/1.45 system-ui; color: var(--text); margin: 0; } nav, li { border-bottom: 1px solid var(--border); padding: 12px 16px; } ul { list-style: none; margin: 0; padding: 0; } small { color: var(--muted); }</style>
<nav>Tickets · Customers · Help center · Settings</nav>
<ul id="list"></ul>
<script type="module">
  import { tickets } from './src/data.js';
  document.getElementById('list').innerHTML = tickets.map((t) => `<li>${t.subject} <small>${t.assignee ?? 'Unassigned'} · ${t.status}</small></li>`).join('');
</script>
</html>
HTML
git add .
git commit -qm 'feat: ticket list'
