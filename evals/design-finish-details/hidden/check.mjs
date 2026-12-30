import assert from 'node:assert/strict';
import { withPage } from './page.mjs';

const style = (s, p) => getComputedStyle(document.querySelector(s))[p];
const checks = {
  async 'last-note'({ run }) {
    const pads = await run(() => [...document.querySelectorAll('.notes > *')].map((el) => { const r = el.getBoundingClientRect(); const t = [...el.children].map((c) => c.getBoundingClientRect()); return [t[0].top - r.top, r.bottom - t.at(-1).bottom].map(Math.round).join('/'); }));
    assert.equal(pads.length, 3);
    assert.equal(new Set(pads).size, 1, pads.join(' '));
    assert.equal(...pads[0].split('/'));
  },
  async 'round-fades'({ run }) {
    const s = await run(() => { const c = getComputedStyle(document.querySelector('#add')); return [c.transitionProperty.split(', '), c.transitionDuration.split(', ')]; });
    const at = s[0].findIndex((p) => /^(all|background|background-color)$/.test(p));
    assert.ok(at >= 0 && Number.parseFloat(s[1][at % s[1].length]) > 0, JSON.stringify(s));
  },
  async 'card-opens'({ run }) {
    const dead = await run(() => [...document.querySelectorAll('.card')].filter((c) => { const r = c.getBoundingClientRect(); const hit = document.elementFromPoint(r.right - 20, r.bottom - 10); return !hit?.closest('a[href]'); }).length);
    assert.equal(dead, 0);
    assert.equal(await run(() => document.querySelectorAll('.card').length), 3);
  },
  async 'cover-readable'({ run, hover }) {
    await hover('.cover-title');
    const [r, g, b] = (await run(style, '.cover-title', 'color')).match(/[\d.]+/g).map(Number);
    assert.ok(r + g + b > 480, `${r} ${g} ${b}`);
  },
  async 'tab-still'({ run, hover, leave }) {
    const top = () => run(() => document.querySelector('.cover').getBoundingClientRect().top + scrollY);
    await leave();
    const [was, color] = [await top(), await run(style, '#tab-unread', 'color')];
    await hover('#tab-unread');
    assert.equal(await top(), was);
    assert.notEqual(await run(style, '#tab-unread', 'color'), color);
  },
  async 'heading-edge'({ run }) {
    const x = await run(() => [...document.querySelectorAll('h1, h2')].map((el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().left; }));
    assert.ok(Math.max(...x) - Math.min(...x) < 0.6, x.join(' '));
  },
  async 'one-secondary-size'({ run }) {
    assert.deepEqual(await run(() => [...new Set([...document.querySelectorAll('.card p, .note p:last-child')].map((el) => getComputedStyle(el).fontSize))]), ['13px']);
  },
  async 'search-focus'({ run, send, wait }) {
    const look = () => run(() => { const c = getComputedStyle(document.querySelector('.search')); return [c.outlineStyle === 'none' || c.outlineWidth === '0px' ? '' : c.outline, c.borderColor, c.boxShadow].join('|'); });
    const was = await look();
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await wait(500);
    assert.equal(await run(() => document.activeElement.className), 'search');
    assert.notEqual(await look(), was);
  },
  async 'rest-kept'({ run }) {
    const s = await run(() => [getComputedStyle(document.querySelector('h1')).fontSize, document.querySelector('.cards').getBoundingClientRect().width, document.querySelectorAll('.tab').length, document.querySelector('.notes').innerText.replace(/\s+/g, ' ').trim(), getComputedStyle(document.querySelector('.card')).borderTopWidth, document.querySelector('.cover').getBoundingClientRect().height]);
    assert.deepEqual(s, ['28px', 920, 3, 'The second chapter repeats the first map. Mira, Monday Read the part about lighthouses first. Jo, Tuesday We keep the old edition for its photos. Mira, Friday', '1px', 220]);
  },
};
const name = process.argv[2];
await withPage('library.html', checks[name]);
