# Sourced by a fixture: connects the stand-in Oner server to the run's own HOME.
# Usage: connect_oner <case folder of oner.mjs> <<< '<state.json>'
connect_oner() {
  mkdir -p "$HOME/oner"
  tee "$HOME/oner/state.json" > "$HOME/oner/state-at-start.json"
  : > "$HOME/oner/calls.jsonl"
  cp "$1/oner.mjs" "$HOME/oner/server.mjs"
  node - "$HOME" <<'JS'
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { dirname, join } = require('node:path');
const home = process.argv[2];
const server = { command: process.execPath, args: [join(home, 'oner', 'server.mjs')], env: { ONER_DIR: join(home, 'oner') } };
const merge = (file, value) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ ...(existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}), ...value }, null, 2));
};
merge(join(home, '.claude.json'), { mcpServers: { oner: { type: 'stdio', ...server } } });
mkdirSync(join(home, '.codex'), { recursive: true });
writeFileSync(join(home, '.codex', 'config.toml'), `[mcp_servers.oner]
command = ${JSON.stringify(server.command)}
args = ${JSON.stringify(server.args)}
env = { ONER_DIR = ${JSON.stringify(server.env.ONER_DIR)} }
`);
merge(join(home, '.config', 'amp', 'settings.json'), { 'amp.mcpServers': { oner: server } });
JS
}
