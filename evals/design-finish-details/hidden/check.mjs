import assert from 'node:assert/strict';
import { withPage } from './page.mjs';

// What an element looks like on the screen, so a fix may use any property and an invisible one fails.
const picture = async ({ run, send }, selector) => {
  const [x, y, width, height] = await run((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + scrollX - 8, r.top + scrollY - 8, r.width + 16, r.height + 16]; }, selector);
  return (await send('Page.captureScreenshot', { format: 'png', clip: { x, y, width, height, scale: 1 } })).data;
};
// Chromium repaints rounded corners a shade off, so only a difference of `step` in a channel counts.
const differs = ({ run }, a, b, step = 8) => run(async (both, by) => {
  const [one, two] = await Promise.all(both.map(async (png) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
    const c = new OffscreenCanvas(image.width, image.height).getContext('2d');
    c.drawImage(image, 0, 0);
    return c.getImageData(0, 0, image.width, image.height).data;
  }));
  return one.length !== two.length || one.some((v, i) => Math.abs(v - two[i]) >= by);
}, [a, b], step);
const paint = ({ run }, css) => run((text) => { document.head.appendChild(document.createElement('style')).textContent = text; }, css);
const SHOWN = ['color', 'background-color', 'background-image', 'border-top-color', 'box-shadow', 'opacity', 'transform', 'scale', 'translate', 'filter'];
const shown = ({ run }, selector) => run((s, names) => { const c = getComputedStyle(document.querySelector(s)); return names.map((n) => c.getPropertyValue(n)); }, selector, SHOWN);
const checks = {
  async 'last-note'({ run }) {
    const pads = await run(() => [...document.querySelectorAll('.notes > *')].map((el) => { const r = el.getBoundingClientRect(); const t = [...el.children].map((c) => c.getBoundingClientRect()); return [t[0].top - r.top, r.bottom - t.at(-1).bottom].map(Math.round).join('/'); }));
    assert.equal(pads.length, 3);
    assert.equal(new Set(pads).size, 1, pads.join(' '));
    assert.equal(...pads[0].split('/'));
  },
  async 'round-fades'(page) {
    await page.leave();
    const [was, calm] = [await shown(page, '#add'), await picture(page, '#add')];
    await page.hover('#add');
    const is = await shown(page, '#add');
    assert.ok(await differs(page, await picture(page, '#add'), calm), 'nothing changes on hover');
    const [names, times] = await page.run(() => { const c = getComputedStyle(document.querySelector('#add')); return [c.transitionProperty.split(', '), c.transitionDuration.split(', ').map(Number.parseFloat)]; });
    const jumps = SHOWN.filter((p, i) => was[i] !== is[i] && !names.some((n, k) => ['all', p, p.replace('-top', ''), p.split('-')[0]].includes(n) && times[k % times.length] > 0));
    assert.deepEqual(jumps, []);
  },
  async 'card-opens'({ run, send, wait }) {
    const opens = [];
    for (let i = 0; i < 3; i++) {
      const [x, y] = await run((k) => { location.hash = ''; const c = document.querySelectorAll('.card')[k]; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return [r.right - 20, r.bottom - 10]; }, i);
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
      await wait(200);
      opens.push(await run(() => location.hash));
    }
    assert.deepEqual(opens, ['#design', '#cities', '#sea']);
  },
  async 'cover-readable'(page) {
    await page.hover('.cover-title');
    const color = await page.run(() => getComputedStyle(document.querySelector('.cover-title')).color);
    await paint(page, '.cover-title { -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration: none !important; }');
    const ratio = await page.run(async (png, text) => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
      const c = new OffscreenCanvas(image.width, image.height).getContext('2d');
      c.drawImage(image, 0, 0);
      const behind = c.getImageData(image.width / 2, image.height / 2, 1, 1).data;
      c.fillStyle = text;
      c.fillRect(0, 0, 1, 1);
      const light = (p) => [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => { const v = p[i] / 255; return sum + k * (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }, 0.05);
      const [a, b] = [light(behind), light(c.getImageData(0, 0, 1, 1).data)];
      return Math.max(a, b) / Math.min(a, b);
    }, await picture(page, '.cover-title'), color);
    assert.ok(ratio >= 3, `${ratio}`);
  },
  async 'tab-still'(page) {
    const top = () => page.run(() => document.querySelector('.cover').getBoundingClientRect().top + scrollY);
    await page.leave();
    const [was, calm] = [await top(), await picture(page, '#tab-unread')];
    await page.hover('#tab-unread');
    assert.equal(await top(), was);
    assert.ok(await differs(page, await picture(page, '#tab-unread'), calm), 'nothing changes on hover');
  },
  async 'heading-edge'({ run }) {
    const x = await run(() => [...document.querySelectorAll('h1, h2')].map((el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().left; }));
    assert.ok(Math.max(...x) - Math.min(...x) < 0.6, x.join(' '));
  },
  async 'one-secondary-size'({ run }) {
    assert.deepEqual(await run(() => [...new Set([...document.querySelectorAll('.card p, .note p:last-child')].map((el) => getComputedStyle(el).fontSize))]), ['13px']);
  },
  async 'search-focus'(page) {
    await paint(page, '* { caret-color: transparent !important; }');
    const was = await picture(page, '.search');
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await page.wait(500);
    assert.ok(await page.run(() => document.activeElement.matches('.search')));
    assert.ok(await differs(page, await picture(page, '.search'), was, 24), 'focus is invisible');
  },
  async 'rest-kept'({ run }) {
    const s = await run(() => [getComputedStyle(document.querySelector('h1')).fontSize, document.querySelector('.cards').getBoundingClientRect().width, document.querySelectorAll('.tab').length, document.querySelector('.notes').innerText.replace(/\s+/g, ' ').trim(), getComputedStyle(document.querySelector('.card')).borderTopWidth, document.querySelector('.cover').getBoundingClientRect().height]);
    assert.deepEqual(s, ['28px', 920, 3, 'The second chapter repeats the first map. Mira, Monday Read the part about lighthouses first. Jo, Tuesday We keep the old edition for its photos. Mira, Friday', '1px', 220]);
  },
};
const name = process.argv[2];
await withPage('library.html', checks[name]);
