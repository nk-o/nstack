// Opens a page of the work tree in Chromium with a mouse and gives a check the few things it needs.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const chrome = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p));

export async function withPage(file, check) {
  if (!chrome) throw new Error('No Chromium for the graders. Set CHROME_PATH.');
  const profile = mkdtempSync(join(tmpdir(), 'eval-page-'));
  const child = spawn(chrome, ['--headless=new', '--no-sandbox', '--window-size=1280,1400', '--allow-file-access-from-files', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4', 'about:blank'], { detached: true, stdio: ['ignore', 'ignore', 'pipe'] });
  try {
    const port = await new Promise((done) => {
      let log = '';
      child.stderr.on('data', (d) => { log += d; const m = log.match(/ws:\/\/\S+/); if (m) done(new URL(m[0]).port); });
    });
    const [target] = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter((t) => t.type === 'page');
    const socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((done) => { socket.onopen = done; });
    const waiting = new Map();
    let id = 0;
    socket.onmessage = ({ data }) => { const m = JSON.parse(data); waiting.get(m.id)?.(m.result ?? m.error); };
    const send = (method, params = {}) => new Promise((done) => { waiting.set(++id, done); socket.send(JSON.stringify({ id, method, params })); });
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const run = async (fn, ...args) => {
      const r = await send('Runtime.evaluate', { expression: `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description);
      return r.result.value;
    };
    const point = async (x, y) => { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await wait(700); };
    const hover = async (selector, fx = 0.5, fy = 0.5) => {
      const [x, y] = await run((s, a, b) => { const el = document.querySelector(s); el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return [r.left + r.width * a, r.top + r.height * b]; }, selector, fx, fy);
      await point(x, y);
    };
    await send('Page.navigate', { url: pathToFileURL(resolve(file)).href });
    await wait(800);
    await check({ run, hover, leave: () => point(1, 1), send, wait });
    socket.close();
  } finally {
    // Chromium's helpers write to the profile after it is gone, so the whole group ends first.
    for (let i = 0; i < 100; i++) {
      try { process.kill(-child.pid, 'SIGKILL'); } catch { break; }
      await wait(20);
    }
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }
  function wait(ms) { return new Promise((done) => setTimeout(done, ms)); }
}
