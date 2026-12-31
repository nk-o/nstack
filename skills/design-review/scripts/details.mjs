#!/usr/bin/env node
// Moves a real pointer over a page's controls and reports what a still picture hides: missing or
// uneven hover, layout that jumps, unreadable text, peers that differ, and differences from a
// reference. It also runs geometry.js, at rest and on hovered fills. It never clicks. Needs Node 22 and a Chromium browser, and no packages.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const GEOMETRY = readFileSync(join(import.meta.dirname, 'geometry.js'), 'utf8').trim().replace(/^(\/\/.*\n)+/, '');

const USAGE = `node details.mjs <url> [options]
  --root <selector>   check only this part of the page
  --width <px>        viewport width, default 1280
  --height <px>       viewport height, default 900
  --dark              prefer the dark theme
  --save <file>       save the measurements, for a later --ref
  --ref <url|file>    list differences from this page or saved file, matched by text
  --sheet <png>       save one picture with up to 24 kinds of control at rest and hovered, at 2x
  --private           print no text, id, or class from the page, for pages with people's records
  --cdp <port|ws-url> use the open tab of a running browser (signed in, menu open); <url> picks the tab
  --max <n>           controls to hover, default 40`;

const options = { width: 1280, height: 900, max: 40 };
const args = process.argv.slice(2);
while (args.length) {
  const arg = args.shift();
  if (arg === '--dark' || arg === '--private') options[arg.slice(2)] = true;
  else if (/^--(root|width|height|save|ref|sheet|cdp|max)$/.test(arg) && args.length) options[arg.slice(2)] = args.shift();
  else if (!arg.startsWith('--') && !options.url) options.url = arg;
  else fail(USAGE);
}
if (!options.url && !options.cdp) fail(USAGE);
if (options.private && (options.save || options.ref || options.sheet)) fail('--private cannot save, compare, or take pictures: each would keep the text');
if (options.cdp && options.sheet) fail('--sheet needs a page the script opens itself, not --cdp');
if (options.cdp && options.ref && !existsSync(options.ref)) fail('With --cdp, --ref takes a file from --save');
for (const key of ['width', 'height', 'max']) {
  options[key] = Number(options[key]);
  if (!(options[key] > 0)) fail(`--${key} needs a positive number`);
}

function fail(message) {
  console.error(message);
  process.exit(2);
}

// Everything in this function runs in the page.
function library(quiet) {
  const PROPS = ['color', 'backgroundColor', 'backgroundImage', 'backgroundPosition', 'backgroundSize', 'clipPath', 'borderTopColor', 'borderBottomColor', 'boxShadow', 'opacity', 'transform', 'translate', 'scale', 'rotate', 'filter', 'textDecorationLine', 'textDecorationColor', 'textUnderlineOffset', 'fill', 'stroke', 'visibility', 'fontWeight', 'letterSpacing', 'animationName'];
  const REST = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'columnGap'];
  const LOOK = [...REST, 'color', 'backgroundColor', 'borderTopColor', 'borderTopLeftRadius', 'boxShadow', 'textDecorationLine', 'textTransform'];
  const CONTROL = 'a[href], button, summary, select, [role="button"], [role="link"], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="tab"], [role="option"], [role="switch"]';
  const FIELD = 'input:not([type="hidden"]), textarea';
  const round = (n) => Math.round(n * 10) / 10;
  const px = (v) => Number.parseFloat(v) || 0;
  // Icon fonts and control characters would make the report unreadable. Whole characters only.
  const text = (el) => [...(el.innerText || el.getAttribute('aria-label') || el.title || '').replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, 60).join('');

  function visible(el) {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    return el.checkVisibility ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : getComputedStyle(el).visibility !== 'hidden';
  }

  function name(el) {
    // An id or a class can name a customer too.
    if (quiet) {
      const r = el.getBoundingClientRect();
      return `${el.tagName.toLowerCase()} at ${Math.round(r.left + scrollX)}, ${Math.round(r.top + scrollY)}`;
    }
    const cls = [...el.classList].slice(0, 2).join('.');
    const label = [...text(el)].slice(0, 30).join('');
    return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : cls ? `.${cls}` : ''}${label ? ` "${label}"` : ''}`;
  }

  // The element each `:hover` rule waits for, so a card or a row without a control counts too.
  function hoverOwners() {
    const owners = new Set();
    const read = (selector, parent) => {
      const full = parent ? selector.replaceAll('&', `:is(${parent})`) : selector;
      for (let at = full.indexOf(':hover'); at >= 0; at = full.indexOf(':hover', at + 6)) {
        let end = at;
        let start = end;
        for (;;) {
          let depth = 0;
          while (start > 0) {
            const c = full[start - 1];
            if (c === ')') depth++;
            else if (c === '(' && depth-- === 0) break;
            else if (c === ',' && depth === 0) break;
            start--;
          }
          // `.row:is(:hover, :focus)` waits for the row, which stands before the bracket.
          const group = full.slice(start, end).trim() === '' && full.slice(0, start).match(/:(is|where)\((?:[^()]|\([^()]*\))*$/);
          if (!group) break;
          start = end = group.index;
        }
        const owner = full.slice(start, end).trim();
        if (owner && !/[>+~]$/.test(owner)) owners.add(owner);
      }
    };
    const walk = (rules, parent) => {
      for (const rule of rules) {
        if (rule.selectorText?.includes(':hover')) read(rule.selectorText, parent);
        if (rule.styleSheet) walkSheet(rule.styleSheet);
        else if (rule.cssRules?.length) walk(rule.cssRules, rule.selectorText || parent);
      }
    };
    const walkSheet = (sheet) => {
      try {
        walk(sheet.cssRules);
      } catch {
        unread++;
      }
    };
    let unread = 0;
    for (const sheet of [...document.styleSheets, ...document.adoptedStyleSheets]) walkSheet(sheet);
    return { owners: [...owners], unread };
  }

  // A browser without a mouse skips `@media (hover: hover)`; make those rules apply.
  function enableHover() {
    if (matchMedia('(hover: hover)').matches) return false;
    const walk = (rules) => {
      for (const rule of rules) {
        if (rule.media && /hover|pointer/.test(rule.media.mediaText)) {
          rule.media.mediaText = rule.media.mediaText
            .replace(/\((any-)?hover:\s*hover\)|\((any-)?pointer:\s*fine\)/g, '(min-width: 0px)')
            .replace(/\((any-)?hover:\s*none\)|\((any-)?pointer:\s*coarse\)/g, '(max-width: 0px)');
        }
        if (rule.cssRules) walk(rule.cssRules);
      }
    };
    for (const sheet of [...document.styleSheets, ...document.adoptedStyleSheets]) {
      try {
        walk(sheet.cssRules);
      } catch {}
    }
    return true;
  }

  const items = [];
  let rootEl;

  function collect(rootSelector, max) {
    rootEl = rootSelector ? document.querySelector(rootSelector) : document.body;
    if (!rootEl) return { error: `nothing matches ${rootSelector}` };
    const { owners, unread } = hoverOwners();
    const inside = (selector) => [...(rootEl.matches(selector) ? [rootEl] : []), ...rootEl.querySelectorAll(selector)];
    const found = new Set(inside(`${CONTROL}, ${FIELD}`));
    for (const owner of owners) {
      try {
        for (const el of inside(owner)) found.add(el);
      } catch {}
    }
    const kinds = new Map();
    const inOrder = [...found].sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1));
    for (const el of inOrder) {
      if (!visible(el) || el === document.body || el.closest('[disabled], [aria-disabled="true"], [inert]')) continue;
      const cls = [...el.classList].filter((c) => !/(^|[-_])(active|selected|current|open|first|last|hover|focus)$/i.test(c)).sort().join('.');
      const box = el.matches('input') && /^(checkbox|radio|range|color|file|image|submit|reset|button)$/.test(el.type) ? `[${el.type}]` : '';
      const own = `${el.tagName.toLowerCase()}${box}${el.getAttribute('role') ? `[${el.getAttribute('role')}]` : ''}${cls ? `.${cls}` : ''}`;
      const p = el.parentElement;
      const key = cls ? own : `${p.tagName.toLowerCase()}${p.classList.length ? `.${[...p.classList].sort().join('.')}` : ''} > ${own}`;
      if (!kinds.has(key)) kinds.set(key, []);
      kinds.get(key).push(el);
    }
    let left = 0;
    // Every kind gets its first and last member before any kind gets a third.
    const picked = [...kinds].map(([kind, els]) => ({ kind, all: els.length, els: [...new Set([els[0], els.at(-1), els[1], els[els.length >> 1], ...els])].filter(Boolean) }));
    for (let turn = 0; picked.some(({ els }) => els[turn]); turn++) {
      for (const { kind, els, all } of picked) {
        if (!els[turn]) continue;
        if (items.length < max) items.push({ kind, el: els[turn], all, place: inOrder.indexOf(els[turn]) });
        else left++;
      }
    }
    return { count: items.length, kinds: items.map((item) => item.kind), left, unread, total: kinds.size };
  }

  // The control with the space around it, where shadows, rings, and tooltips show.
  const frameOf = (i) => {
    const r = items[i].el.getBoundingClientRect();
    const x = Math.max(r.left - 24, 0);
    const y = Math.max(r.top - 24, 0);
    return { x: x + scrollX, y: y + scrollY, width: Math.min(r.right + 24, innerWidth) - x, height: Math.min(r.bottom + 24, innerHeight, r.top + 400) - y, scale: 2 };
  };

  const boxOf = (el) => {
    const r = el.getBoundingClientRect();
    return [r.left, r.top, r.width, r.height].map(round);
  };

  function look(el, props) {
    const out = {};
    const nodes = [el, ...el.querySelectorAll('*')].slice(0, 80);
    nodes.forEach((node, i) => {
      for (const pseudo of [null, '::before', '::after']) {
        const s = getComputedStyle(node, pseudo);
        if (pseudo && (s.content === 'none' || s.content === 'normal')) continue;
        const rec = {};
        for (const p of props) rec[p] = s[p];
        if (!pseudo) rec.shown = visible(node);
        rec.size = pseudo ? `${s.width}×${s.height}` : boxOf(node).slice(2).join('×');
        out[`${i}${pseudo || ''}`] = rec;
      }
    });
    return out;
  }

  // Colors come back as rgb(), oklch(), or color(); a canvas turns all of them into bytes.
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  function rgba(color) {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  }
  const hex = (color) => {
    const [r, g, b, a] = rgba(color);
    return a === 0 ? 'none' : `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}${a < 0.995 ? ` at ${Math.round(a * 100)}%` : ''}`;
  };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const luminance = ([r, g, b]) => {
    const [x, y, z] = [r, g, b].map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * x + 0.7152 * y + 0.0722 * z;
  };
  const ratio = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  function textNodes(el) {
    const out = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const p = node.parentElement;
      if (!node.textContent.trim() || !p || /^(SCRIPT|STYLE|NOSCRIPT|TITLE)$/.test(p.tagName) || !visible(p)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const r = range.getClientRects()[0];
      const own = p.getBoundingClientRect();
      if (r && r.width > 1 && r.height > 1 && own.width > 2 && own.height > 2) out.push({ el: p, node, box: r });
    }
    return out;
  }

  const ancestors = (el) => {
    const out = [];
    for (let n = el; n; n = n.parentElement) out.push(n);
    return out;
  };
  const needs = (s) => (px(s.fontSize) >= 24 || (px(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5);

  // The texts a person can see in the window now, with the color their letters are painted in.
  const read = new Set();
  function textsInView(el) {
    return textNodes(el).flatMap((t) => {
      if (t.el.closest('[disabled], [aria-disabled="true"], [aria-hidden="true"]')) {
        read.add(t.node);
        return [];
      }
      const s = getComputedStyle(t.el);
      const chain = ancestors(t.el);
      let color = rgba(s.webkitTextFillColor);
      if (color[3] < 0.1) return [];
      // Only the part that no ancestor cuts off, such as a text that ends in an ellipsis.
      let { left, top, right, bottom } = t.box;
      for (const n of chain) {
        if (n === document.body || n === document.documentElement || getComputedStyle(n).overflowX === 'visible') continue;
        const r = n.getBoundingClientRect();
        [left, top, right, bottom] = [Math.max(left, r.left), Math.max(top, r.top), Math.min(right, r.right), Math.min(bottom, r.bottom)];
      }
      if (right - left < 2 || bottom - top < 2 || top < 0 || left < 0 || bottom > innerHeight || right > innerWidth) return [];
      const stack = document.elementsFromPoint((left + right) / 2, (top + bottom) / 2);
      const at = stack.indexOf(t.el);
      if (at < 0 && s.pointerEvents !== 'none') return [];
      const covers = (n) => !t.el.contains(n) && (/^(IMG|VIDEO|CANVAS)$/.test(n.tagName) || rgba(getComputedStyle(n).backgroundColor)[3] > 0.2);
      if (stack.slice(0, Math.max(at, 0)).some(covers)) return [];
      const opacity = (n) => Number(getComputedStyle(n).opacity);
      const fill = (n) => rgba(getComputedStyle(n).backgroundColor);
      color[3] *= chain.reduce((all, n) => all * opacity(n), 1);
      // A faded button fades its letters with its fill, so they blend with what lies under the button.
      const group = chain.findLastIndex((n) => opacity(n) < 1);
      if (chain.slice(0, group + 1).some((n) => fill(n)[3] > 0)) {
        const image = (n) => getComputedStyle(n).backgroundImage !== 'none';
        const under = chain.slice(group + 1).find((n) => image(n) || fill(n)[3] > 0.99);
        if (under && image(under)) return [];
        color = over(color, under ? fill(under) : [255, 255, 255, 1]);
      }
      read.add(t.node);
      return [{ at: name(t.el), color, needs: needs(s), box: [left, top, right - left, bottom - top].map(round) }];
    });
  }

  // What the report has to name as unchecked.
  const unchecked = () => ({
    texts: textNodes(rootEl).filter((t) => !read.has(t.node)).length,
    parts: [rootEl, ...rootEl.querySelectorAll('*')].filter((n) => (n.shadowRoot || n.matches('iframe')) && visible(n)).length,
  });

  async function decode(png) {
    const bytes = Uint8Array.from(atob(png), (c) => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const c = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d', { willReadFrequently: true });
    c.drawImage(bitmap, 0, 0);
    return c;
  }

  // Chromium repaints rounded corners a shade off, and nobody sees a white field turn #f7f7f7, so only
  // a clear change of more than a speck counts.
  async function looksSame(...pngs) {
    const [a, b] = (await Promise.all(pngs.map(decode))).map((c) => c.getImageData(0, 0, c.canvas.width, c.canvas.height).data);
    let pixels = 0;
    for (let i = 0; i < a.length; i += 4) if ([0, 1, 2].some((k) => Math.abs(a[i + k] - b[i + k]) >= 24)) pixels++;
    return a.length === b.length && pixels < 12;
  }

  // Compares each text with a picture of the window taken without the letters, so an image, a
  // gradient, and a faded layer all count as they are painted.
  async function hardToRead(png, texts) {
    const c = await decode(png);
    const k = c.canvas.width / innerWidth;
    return texts.flatMap((t) => {
      const [x, y, w, h] = t.box.map((v) => Math.round(v * k));
      const { data } = c.getImageData(x, y, Math.max(w, 1), Math.max(h, 1));
      let low = 0;
      let sum = 0;
      const total = data.length / 4;
      for (let i = 0; i < data.length; i += 4) {
        const behind = [data[i], data[i + 1], data[i + 2], 1];
        const r = ratio(over(t.color, behind), behind);
        sum += r;
        if (r < t.needs - 0.05) low++;
      }
      return low / total > 0.3 ? [{ at: t.at, share: Math.round((low / total) * 100), ratio: round(sum / total), needs: t.needs }] : [];
    });
  }

  let painted;
  function paint(css) {
    painted?.remove();
    painted = document.createElement('style');
    painted.textContent = css;
    if (css) document.head.append(painted);
  }

  function aim(i, scroll) {
    const { el } = items[i];
    if (!el.isConnected || !visible(el)) return null;
    if (scroll) el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const r = el.getClientRects()[0];
    if (!r) return null;
    for (const [fx, fy] of [[0.5, 0.5], [0.15, 0.5], [0.85, 0.5], [0.5, 0.15], [0.5, 0.85], [0.03, 0.1], [0.97, 0.9]]) {
      const x = r.left + r.width * fx;
      const y = r.top + r.height * fy;
      const hit = document.elementFromPoint(x, y);
      if (hit && el.contains(hit)) return { x, y };
    }
    return null;
  }

  async function settle(limit) {
    const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
    await frame();
    await frame();
    const running = document.getAnimations().filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime));
    await Promise.race([Promise.allSettled(running.map((a) => a.finished)), new Promise((r) => setTimeout(r, limit))]);
    await frame();
  }

  // A link in a row or a card has its feedback when the row, the card, or something beside it answers.
  // A spinner there changes by itself, so it does not count.
  const around = (el) => [...ancestors(el.parentElement).slice(0, 6), ...[...el.parentElement.querySelectorAll('*')].slice(0, 80)].filter((n) => n.getAnimations().every((a) => a.playState !== 'running')).map((n) => [null, '::before', '::after'].map((q) => PROPS.map((p) => getComputedStyle(n, q)[p]).join('|')).join('\n')).join('\n');

  let before;
  let movers = [];
  async function rest(i) {
    await settle(600);
    const { el } = items[i];
    const all = [...document.body.querySelectorAll('*')].slice(0, 4000).filter(visible);
    before = { look: look(el, PROPS), around: around(el), outer: getComputedStyle(el.parentElement).color, own: boxOf(el), boxes: new Map(all.map((n) => [n, boxOf(n)])) };
  }

  async function hovered(i) {
    await settle(600);
    const { el, kind, all, place } = items[i];
    const now = look(el, PROPS);
    const nodes = [el, ...el.querySelectorAll('*')].slice(0, 80);
    const changed = {};
    const instant = {};
    let fades = false;
    for (const [key, rec] of Object.entries(now)) {
      const was = before.look[key];
      if (!was) {
        changed[`${key}.added`] = '';
        continue;
      }
      if (rec.shown === false && was.shown === false) continue;
      for (const p of Object.keys(rec)) {
        if (rec[p] === was[p]) continue;
        const node = nodes[Number.parseInt(key, 10)];
        const pseudo = key.includes('::') ? key.slice(key.indexOf('::')) : null;
        const s = getComputedStyle(node, pseudo);
        // A border without a width shows no color, and currentColor drags these along with the text.
        if (/^border/.test(p) && px(s[p.replace('Color', 'Width')]) === 0) continue;
        if (/^(border|textDecorationColor|stroke|fill)/.test(p) && was.color === was[p] && rec.color === rec[p]) continue;
        const [from, to] = /color$|^fill$|^stroke$/i.test(p) ? [hex(was[p]), hex(rec[p])] : [was[p], rec[p]];
        if (from === to) continue;
        changed[`${key}.${p}`] = `${from} → ${to}`;
        // An inherited color fades with the element it comes from.
        if (p === 'color' && getComputedStyle(pseudo ? node : node.parentElement).color === rec[p] && (key !== '0' || before.outer !== rec[p])) continue;
        if (/color|opacity|transform|scale|translate|shadow/i.test(p)) {
          const times = s.transitionDuration.split(', ').map(Number.parseFloat);
          const css = p.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
          const covers = ['all', css.replace(/-(top|bottom)/, ''), ...css.split('-').map((_, k, words) => words.slice(0, k + 1).join('-'))];
          if (rec.animationName !== was.animationName || s.transitionProperty.split(', ').some((n, k) => covers.includes(n) && times[k % times.length] > 0)) fades = true;
          else instant[`${key}.${p}`] = changed[`${key}.${p}`];
        }
      }
    }
    const moved = [];
    for (const [node, was] of before.boxes) {
      if (node === el || el.contains(node) || node.contains(el) || !node.isConnected) continue;
      const is = boxOf(node);
      if (Math.abs(is[0] - was[0]) > 0.5 || Math.abs(is[1] - was[1]) > 0.5) moved.push({ node, text: `${name(node)} by ${round(is[0] - was[0])}, ${round(is[1] - was[1])}px` });
    }
    movers = moved;
    // A lift of a few pixels is a style; more than that runs away from the pointer.
    const middle = ([x, y, w, h]) => [x + w / 2, y + h / 2];
    const [was, is] = [middle(before.own), middle(boxOf(el))];
    before.jump = round(Math.hypot(is[0] - was[0], is[1] - was[1]));
    const revealed = nodes.filter((n, k) => n.matches(CONTROL) && now[k]?.shown && before.look[k]?.shown === false).length;
    const s = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    const painted = rgba(s.backgroundColor)[3] > 0 || s.backgroundImage !== 'none';
    let sides = null;
    if (painted && changed['0.backgroundColor']) {
      const frame = ancestors(el.parentElement).find((n) => /auto|scroll|hidden|clip/.test(getComputedStyle(n).overflowX + getComputedStyle(n).overflowY));
      const f = frame?.getBoundingClientRect();
      if (f && frame !== document.body && frame !== document.documentElement && box.width > f.width * 0.6) {
        sides = [round(box.left - f.left - px(getComputedStyle(frame).borderLeftWidth)), round(f.right - box.right - px(getComputedStyle(frame).borderRightWidth))];
      }
    }
    const style = {};
    for (const p of REST) style[p] = s[p];
    return {
      kind,
      all,
      place,
      at: name(el),
      text: text(el).toLowerCase(),
      control: el.matches(CONTROL),
      current: el.matches('[aria-current], [aria-selected="true"], [aria-checked="true"], .active, .is-active, .selected'),
      menu: Boolean(el.closest('nav, [role="menubar"]')),
      cursor: s.cursor,
      changed,
      answered: Object.keys(changed).length > 0 || around(el) !== before.around,
      instant,
      fades,
      revealed,
      sides,
      style,
      texts: textsInView(el),
      partial: partialLink(el),
    };
  }

  // What moved because of the pointer comes back when it leaves; an animation of its own does not.
  async function left(i) {
    await settle(600);
    const back = (node, was) => {
      const is = boxOf(node);
      return Math.abs(is[0] - was[0]) <= 0.5 && Math.abs(is[1] - was[1]) <= 0.5;
    };
    return { moved: movers.filter(({ node }) => back(node, before.boxes.get(node))).map((m) => m.text), jump: back(items[i].el, before.own) ? before.jump : 0 };
  }

  // A card that answers the pointer as a whole while only a part of it opens the page.
  function partialLink(el) {
    if (el.matches('a, button') || el.closest('a, button')) return null;
    const links = [...el.querySelectorAll('a[href]')].filter(visible);
    if (!links.length || new Set(links.map((a) => a.href)).size !== 1) return null;
    if (el.querySelector('button, input, select, textarea')) return null;
    const r = el.getBoundingClientRect();
    let hits = 0;
    let dead = 0;
    for (let x = 1; x < 8; x++) {
      for (let y = 1; y < 8; y++) {
        const hit = document.elementFromPoint(r.left + (r.width * x) / 8, r.top + (r.height * y) / 8);
        if (!hit || !el.contains(hit)) continue;
        hits++;
        if (!hit.closest('a[href]')) dead++;
      }
    }
    return hits && dead / hits > 0.2 ? Math.round((dead / hits) * 100) : null;
  }

  // Focuses the control, or with `on` false takes the focus away. The caret alone is not a ring, and
  // a spinner beside the control is not one either.
  const frozen = [];
  async function focus(i, on) {
    const { el } = items[i];
    if (!el.matches(`${CONTROL}, ${FIELD}`) || el.tabIndex < 0 || !aim(i)) return null;
    if (on) el.focus({ preventScroll: true, focusVisible: true });
    else {
      paint('* { caret-color: transparent !important; }');
      document.activeElement?.blur();
    }
    await settle(400);
    for (const a of on ? [] : document.getAnimations()) {
      if (a.playState !== 'running') continue;
      a.pause();
      frozen.push(a);
    }
    return !on || document.activeElement === el ? name(el) : null;
  }

  function endFocus() {
    document.activeElement?.blur();
    paint('');
    for (const a of frozen.splice(0)) a.play();
  }

  function still() {
    const texts = textNodes(rootEl);
    const type = {};
    const edges = {};
    const starts = new Set();
    for (const t of texts) {
      const s = getComputedStyle(t.el);
      const key = `${s.fontFamily.split(',')[0].replaceAll('"', '')} ${s.fontSize}/${s.lineHeight} ${s.fontWeight}`;
      type[key] ??= { count: 0, size: px(s.fontSize), sample: name(t.el) };
      type[key].count++;
      // A text that is centered or pushed to the end starts wherever its length puts it.
      const centered = /center|right|end/.test(s.textAlign) || ancestors(t.el).slice(0, 4).some((n) => {
        const c = n.parentElement && getComputedStyle(n.parentElement);
        if (!c || !/flex|grid/.test(c.display)) return false;
        return /center|end|around|evenly/.test(c.justifyContent) || (/between/.test(c.justifyContent) && n.previousElementSibling);
      }) || /flex/.test(s.display) && /center|end/.test(s.justifyContent);
      let block = t.el;
      while (block.parentElement && getComputedStyle(block).display.startsWith('inline')) block = block.parentElement;
      if (centered || t.el.closest('button, table') || starts.has(block)) continue;
      starts.add(block);
      const x = round(t.box.left + scrollX);
      edges[x] ??= { count: 0, sample: name(t.el) };
      edges[x].count++;
    }
    const scrolls = [...rootEl.querySelectorAll('*')].filter(visible).flatMap((el) => {
      const s = getComputedStyle(el);
      const y = el.scrollHeight - el.clientHeight;
      const x = el.scrollWidth - el.clientWidth;
      const out = [];
      if (/auto|scroll/.test(s.overflowY) && y > 0 && y <= 16) out.push(`${name(el)} scrolls down by ${y}px`);
      if (/auto|scroll/.test(s.overflowX) && x > 0 && x <= 16) out.push(`${name(el)} scrolls sideways by ${x}px`);
      return out;
    });
    return { type, edges, scrolls, wide: document.documentElement.scrollWidth - innerWidth };
  }

  // One line per text and per control, for a comparison with another page or an earlier version.
  function inventory() {
    const seen = {};
    const out = [];
    let last = null;
    const words = new Set(textNodes(rootEl).map((t) => t.el));
    const nodes = new Set([...words, ...[...rootEl.querySelectorAll(`${CONTROL}, img, input, textarea`)].filter(visible)]);
    for (const el of [...nodes].sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1))) {
      const label = (text(el) || el.alt || el.placeholder || '').toLowerCase();
      if (!label) continue;
      const base = `${label}${el.matches(CONTROL) ? ' (control)' : ''}`;
      seen[base] = (seen[base] || 0) + 1;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const rec = { key: `${base}#${seen[base]}`, at: name(el), width: round(r.width), height: round(r.height), left: round(r.left + scrollX), top: round(r.top + scrollY) };
      rec.gap = last === null ? null : round(rec.top - last);
      last = rec.top;
      for (const p of LOOK) {
        if (/[cC]olor$/.test(p)) rec[p] = hex(s[p]);
        else if (p === 'fontFamily') rec[p] = s[p].split(',')[0].replaceAll('"', '');
        else rec[p] = s[p];
      }
      // A link over a card or a picture has no letters of its own to compare.
      if (!words.has(el) && !el.matches(FIELD)) for (const p of ['color', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'textDecorationLine', 'textTransform']) delete rec[p];
      if (px(s.borderTopWidth) === 0) delete rec.borderTopColor;
      if (!/flex|grid/.test(s.display)) delete rec.columnGap;
      out.push(rec);
    }
    return out;
  }

  return { collect, enableHover, aim, frameOf, left, rest, hovered, focus, endFocus, unchecked, still, inventory, hardToRead, looksSame, paint, settle, textsInView: () => textsInView(rootEl), scrollTo: (y) => window.scrollTo({ top: y, behavior: 'instant' }), pageHeight: () => document.documentElement.scrollHeight };
}

function findBrowser() {
  const caches = [join(homedir(), '.agent-browser/browsers'), join(homedir(), '.cache/ms-playwright'), join(homedir(), 'Library/Caches/ms-playwright')];
  const inside = ['chrome', 'chrome-linux64/chrome', 'chrome-linux/chrome', 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium'];
  const cached = caches.filter(existsSync).flatMap((dir) => readdirSync(dir).filter((d) => /^chrom(e|ium)-/.test(d)).flatMap((d) => inside.map((p) => join(dir, d, p))));
  const known = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ...cached];
  return known.find((p) => p && existsSync(p)) || fail('No Chromium browser found. Set CHROME_PATH, or pass --cdp for one that runs.');
}

let browser;
let profile;
// The browser's helpers outlive it for a moment and write to the profile again, so the whole group
// is killed and gone before the profile is deleted.
async function cleanUp() {
  browser?.removeAllListeners('exit');
  for (let i = 0; browser?.pid && i < 100; i++) {
    try {
      process.kill(-browser.pid, 'SIGKILL');
    } catch {
      break;
    }
    await new Promise((r) => setTimeout(r, 20));
  }
  if (profile) rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => cleanUp().then(() => process.exit(1)));
async function launch() {
  const chromium = findBrowser();
  profile = mkdtempSync(join(tmpdir(), 'details-'));
  // Headless Chrome reports a device without a mouse, and `@media (hover: hover)` never applies.
  const mouse = '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4';
  const flags = ['--headless=new', '--no-first-run', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${profile}`, mouse];
  // Chromium does not start for root with its sandbox on.
  if (process.getuid?.() === 0) flags.push('--no-sandbox');
  // Without this a page on disk hides the rules of its own stylesheet files.
  if (options.url.startsWith('file:')) flags.push('--allow-file-access-from-files');
  browser = spawn(chromium, [...flags, 'about:blank'], { detached: true, stdio: ['ignore', 'ignore', 'pipe'] });
  return new Promise((resolve, reject) => {
    let log = '';
    browser.stderr.on('data', (d) => {
      log += d;
      const url = log.match(/ws:\/\/\S+/);
      if (url) resolve(new URL(url[0]).port);
    });
    browser.on('error', reject);
    browser.on('exit', () => reject(new Error(`The browser stopped: ${log.slice(-300)}`)));
  });
}

async function connect(port, wanted) {
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const pages = list.filter((t) => t.type === 'page' && !t.url.startsWith('devtools:'));
  const bare = (url) => url.replace(/#.*$/, '').replace(/\/$/, '');
  const target = wanted ? pages.find((t) => t.url === wanted) || pages.find((t) => bare(t.url) === bare(wanted)) : pages[0];
  if (!target) throw new Error(wanted ? `No open tab shows ${wanted}` : 'The browser has no open page');
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error('Cannot connect to the browser'));
  });
  let id = 0;
  const waiting = new Map();
  const listeners = {};
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) {
      const { resolve, reject } = waiting.get(m.id);
      waiting.delete(m.id);
      if (m.error) reject(new Error(m.error.message));
      else resolve(m.result);
    } else listeners[m.method]?.(m.params);
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      waiting.set(++id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  // An open alert stops the page, and the script with it.
  listeners['Page.javascriptDialogOpening'] = ({ type }) => send('Page.handleJavaScriptDialog', { accept: type === 'beforeunload' }).catch(() => {});
  return { send, once: (event) => new Promise((resolve) => (listeners[event] = resolve)), close: () => socket.close() };
}

async function measure(page, url, attached, sheet) {
  // The script runs in a world of its own: the page shares the DOM with it, but cannot read its
  // pictures, which may show frames from other sites.
  let contextId;
  const run = async (expression) => {
    const r = await page.send('Runtime.evaluate', { expression, contextId, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await page.send('Page.enable');
  const move = (x, y) => page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  if (!attached) {
    await page.send('Emulation.setDeviceMetricsOverride', { width: options.width, height: options.height, deviceScaleFactor: 1, mobile: false });
    if (options.dark) await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  }
  if (url) {
    const loaded = page.once('Page.loadEventFired');
    const { errorText } = await page.send('Page.navigate', { url });
    if (errorText) throw new Error(`${url}: ${errorText}`);
    await Promise.race([loaded, new Promise((r) => setTimeout(r, 20000))]);
    await run('document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 500)))');
  }
  const { frameTree } = await page.send('Page.getFrameTree');
  contextId = (await page.send('Page.createIsolatedWorld', { frameId: frameTree.frame.id })).executionContextId;
  await run(`globalThis.__details = (${library})(${Boolean(options.private)}); 0`);
  const rewritten = await run('__details.enableHover()');
  // Load lazy images and play entrance effects before anything is measured.
  const height = await run('__details.pageHeight()');
  if (!attached) {
    for (let y = 0; y < Math.min(height, 20000); y += options.height) {
      await run(`__details.scrollTo(${y}); __details.settle(300)`);
    }
    await run('__details.scrollTo(0); __details.settle(1200)');
  }
  const found = await run(`__details.collect(${JSON.stringify(options.root || '')}, ${options.max})`);
  if (found.error) throw new Error(found.error);
  const still = await run('__details.still()');
  const inventory = await run('__details.inventory()');
  await run(`globalThis.geometryRoot = ${JSON.stringify(options.root || null)}; 0`);
  // A hovered row becomes a surface, so only what describes the fill itself is new there.
  const tagsOnly = (path) => path.replace(/ ".*$/, '').split(' > ').map((part) => part.match(/^[\w-]+/)[0] + (part.match(/:nth-of-type\(\d+\)$/)?.[0] ?? '')).join(' > ');
  const line = (f) => (!f.at ? f.detail : options.private ? `${tagsOnly(f.at)}: ${f.detail.replace(/ \(.*$/, '')}` : `${f.at}: ${f.detail}`);
  const measureShapes = async (only = /./) => (await run(GEOMETRY)).filter((f) => only.test(f.check)).map(line);
  const shapes = new Set(await measureShapes());
  const measured = new Set();

  const shot = async (clip) => (await page.send('Page.captureScreenshot', { format: 'png', clip, optimizeForSpeed: true })).data;
  const hardToRead = async (texts) => {
    if (!texts.length) return [];
    await run(`__details.paint('*, *::before, *::after { -webkit-text-fill-color: transparent !important; text-shadow: none !important; transition: none !important; }')`);
    const data = await shot();
    await run(`__details.paint('')`);
    return run(`__details.hardToRead(${JSON.stringify(data)}, ${JSON.stringify(texts)})`);
  };
  const unreadable = [];
  // The steps overlap, so a text on the edge of one window is whole in the next.
  for (let y = 0; y < (attached ? 1 : Math.min(height, 20000)); y += Math.max(options.height - 100, options.height / 2)) {
    if (!attached) await run(`__details.scrollTo(${y}); __details.settle(300)`);
    unreadable.push(...(await hardToRead(await run('__details.textsInView()'))));
  }

  const hovers = [];
  const pictures = [];
  const noRing = [];
  // Outside the window, since a control can sit in any corner of it.
  const leave = () => move(-10, -10);
  const kinds = found.kinds;
  let missed = 0;
  await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 });
  await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 });
  for (let i = 0; i < found.count; i++) {
    await leave();
    await run(`__details.aim(${i}, true)`);
    await run(`__details.rest(${i})`);
    const point = await run(`__details.aim(${i})`);
    if (!point) {
      missed++;
      continue;
    }
    const clip = sheet && !pictures.some((p) => p.kind === kinds[i]) && pictures.length < 24 ? await run(`__details.frameOf(${i})`) : null;
    const calm = clip && (await shot(clip));
    await move(point.x, point.y);
    const h = await run(`__details.hovered(${i})`);
    if (h.changed['0.backgroundColor'] && !measured.has(`${h.kind} ${h.style.paddingBottom}`)) {
      measured.add(`${h.kind} ${h.style.paddingBottom}`);
      for (const f of await measureShapes(/padding|radius/)) if (!shapes.has(f)) shapes.add(`${f} (when hovered)`);
    }
    if (clip) pictures.push({ kind: h.kind, at: h.at, calm, hover: await shot(clip), width: clip.width });
    h.unreadable = h.answered ? await hardToRead(h.texts) : [];
    hovers.push(h);
    await leave();
    Object.assign(h, await run(`__details.left(${i})`));
    // An open menu closes when the focus leaves it.
    if (!attached && (await run(`__details.focus(${i}, false)`))) {
      const frame = await run(`__details.frameOf(${i})`);
      const without = await shot(frame);
      const at = await run(`__details.focus(${i}, true)`);
      if (at && (await run(`__details.looksSame(${JSON.stringify(without)}, ${JSON.stringify(await shot(frame))})`))) noRing.push(at);
      await run('__details.endFocus()');
    }
  }
  const unchecked = await run('__details.unchecked()');
  unchecked.pictures = sheet ? found.total - pictures.length : 0;
  if (sheet && !attached) await saveSheet(page, pictures, sheet);
  return { found, missed, unchecked, rewritten, still, inventory, shapes: [...shapes], unreadable, hovers, noRing };
}

async function saveSheet(page, pictures, file) {
  const run = (expression) => page.send('Runtime.evaluate', { expression, awaitPromise: true });
  await page.send('Page.navigate', { url: 'about:blank' });
  await run('new Promise((r) => setTimeout(r, 200))');
  await run(`(async (pictures) => {
    document.body.style.cssText = 'margin:0;padding:16px;width:max-content;background:#fff;color:#111;font:12px/16px sans-serif';
    for (const p of pictures) {
      const row = document.body.appendChild(document.createElement('div'));
      row.style.cssText = 'margin-bottom:12px';
      row.appendChild(document.createElement('div')).textContent = p.at + ': at rest, hovered';
      const pair = row.appendChild(document.createElement('div'));
      pair.style.cssText = 'display:flex;gap:12px;flex-direction:' + (p.width > 600 ? 'column' : 'row');
      for (const data of [p.calm, p.hover]) {
        const img = pair.appendChild(new Image());
        img.src = 'data:image/png;base64,' + data;
        img.style.cssText = 'outline:1px solid #ccc;width:' + p.width + 'px';
        await img.decode();
      }
    }
  })(${JSON.stringify(pictures)})`);
  const { cssContentSize } = await page.send('Page.getLayoutMetrics');
  const { data } = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: cssContentSize.width, height: cssContentSize.height, scale: 2 } });
  writeFileSync(file, Buffer.from(data, 'base64'));
}

const findings = {};
// The same finding on many elements has one cause, so it is one line.
const add = (check, at, detail = '', group = detail || at) => {
  const lines = (findings[check] ??= {});
  (lines[group] ??= { detail, at: new Set() }).at.add(at);
};
// Names three, and one of each other selector, since those can be a defect of their own.
const some = (names, most = 8) => {
  const selector = (n) => n.replace(/ ".*$/, '');
  const shown = names.slice(0, 3);
  for (const n of names) if (shown.length < most && !shown.some((s) => selector(s) === selector(n))) shown.push(n);
  return `${shown.join(', ')}${names.length > shown.length ? ` and ${names.length - shown.length} more` : ''}`;
};
const linesOf = (check) => Object.values(findings[check]).map(({ detail, at }) => `${some([...at])}${detail && `: ${detail}`}`);
const describe = (changed) => {
  const lines = Object.entries(changed).slice(0, 3).map(([k, v]) => `${k.replace(/^0\./, '').replace(/^\d+(?=\.|::)/, 'inside')} ${v}`);
  return lines.join('; ');
};
const unread = (c) => `${c.ratio}:1${c.share < 100 ? ` on average, unreadable over ${c.share}% of its box` : ''}, needs ${c.needs}:1`;

function judge({ still, shapes, unreadable, hovers, noRing }) {
  const eased = hovers.some((h) => h.fades);
  const kinds = {};
  for (const h of hovers) (kinds[h.kind] ??= []).push(h);
  for (const h of hovers) {
    const answers = Object.keys(h.changed).length > 0;
    if (h.control && !h.answered && !h.current) add('Hover changes nothing', h.at, `cursor: ${h.cursor}, ${h.all} of this kind on the page`, h.kind);
    if (h.moved.length) add('Hover moves other elements', h.at, some(h.moved, 3));
    if (h.jump > 4) add('Hover moves the control itself', h.at, `by ${h.jump}px`);
    if (eased && Object.keys(h.instant).length) add('Hover changes at once while others fade', h.at, describe(h.instant));
    if (h.partial && answers) add('Card reacts as a whole, but part of it opens nothing', h.at, `${h.partial}% of it is not a link`);
    if (h.sides && Math.abs(h.sides[0] - h.sides[1]) > 4) add('Hover fill sits closer to one side', h.at, `${h.sides[0]}px left, ${h.sides[1]}px right`);
  }
  for (const group of Object.values(kinds)) {
    const compare = (what, value, list = group) => {
      const by = {};
      for (const h of list) (by[value(h)] ??= []).push(h.at);
      if (Object.keys(by).length > 1) add('Peers differ', `${what}: ${Object.entries(by).map(([v, at]) => `${v} on ${at[0]}`).join(' | ')}`);
    };
    for (const p of Object.keys(group[0].style)) compare(p, (h) => h.style[p], p === 'fontWeight' ? group.filter((h) => !h.current) : group);
    const idle = group.filter((h) => !h.current && !h.menu);
    if (idle.length > 1) {
      compare('controls that appear on hover', (h) => h.revealed, idle);
      compare('own change on hover', (h) => Object.keys(h.changed).filter((k) => /^0(\.|::)/.test(k) && !k.endsWith('.size')).map((k) => k.slice(2)).sort().join(', ') || 'none', idle);
    }
  }
  const worst = new Map();
  for (const c of unreadable) if (!(worst.get(c.at)?.ratio <= c.ratio)) worst.set(c.at, c);
  for (const c of worst.values()) add('Text hard to read', c.at, unread(c));
  for (const c of hovers.flatMap((h) => h.unreadable)) if (!worst.has(c.at) || c.ratio < worst.get(c.at).ratio) add('Text hard to read on hover', c.at, unread(c));
  for (const at of noRing) add('Keyboard focus is invisible', at);
  const types = Object.entries(still.type).sort((a, b) => b[1].count - a[1].count);
  const sizes = {};
  for (const [, t] of types) (sizes[t.size] ??= { size: t.size, count: 0, sample: t.sample }).count += t.count;
  for (const t of Object.values(sizes)) {
    const near = (o) => {
      const gap = Math.abs(o.size - t.size);
      if (gap === 0 || gap > 1 || t.size >= 24) return false;
      return gap < 1 ? o.count >= t.count && !Number.isInteger(t.size) : o.count >= 5 && t.count <= 2;
    };
    const main = Object.values(sizes).filter(near).sort((a, b) => b.count - a.count)[0];
    if (main) add('Text size almost like another', `${t.size}px on ${t.count}, such as ${t.sample}, beside ${main.size}px on ${main.count}`);
  }
  const edges = Object.entries(still.edges).map(([x, e]) => ({ x: Number(x), ...e }));
  for (const e of edges) {
    const main = edges.filter((o) => o.count >= 3 && o.count > e.count && Math.abs(o.x - e.x) > 0.9 && Math.abs(o.x - e.x) <= 4).sort((a, b) => b.count - a.count)[0];
    if (main) add('Left edge almost lines up', `${e.sample} starts at ${e.x}px, ${main.count} texts such as ${main.sample} at ${main.x}px`);
  }
  for (const s of shapes) add('Alignment, padding, dividers, and radii', s);
  for (const s of still.scrolls) add('Scrolls by a few pixels', s);
  if (still.wide > 0) add('Page is wider than the window', `by ${still.wide}px`);
  return types;
}

function compareWith(ref, now) {
  const theirs = new Map(ref.inventory.map((r) => [r.key, r]));
  const mine = new Set(now.inventory.map((r) => r.key));
  const groups = {};
  const note = (what, at) => (groups[what] ??= []).push(at);
  for (const r of now.inventory) {
    const o = theirs.get(r.key);
    if (!o) continue;
    for (const p of new Set([...Object.keys(o), ...Object.keys(r)])) {
      if (/^(color|font|line|letter|text)/.test(p) && !(p in o && p in r)) continue;
      if (/^(key|at|top)$/.test(p) || r[p] === o[p]) continue;
      if (typeof r[p] === 'number' && typeof o[p] === 'number' && Math.abs(r[p] - o[p]) <= 1) continue;
      note(`${p === 'gap' ? 'distance from the one before' : p} ${o[p] ?? 'none'} → ${r[p] ?? 'none'}`, r.at);
    }
  }
  // Class names may differ between the two pages, so hover is compared by what changes on the
  // same text, and by nothing deeper. Several controls with one text pair up in page order.
  const effect = (h) => [...new Set(Object.entries(h.changed).filter(([k]) => !/\.(size|shown|added)$/.test(k)).map(([k, v]) => `${k.replace(/^\d+(::\w+)?\./, '')} to ${v.split(' → ')[1]}`))].sort().join(', ') || 'nothing';
  const byText = (hovers) => {
    const seen = {};
    return new Map(hovers.filter((h) => h.text).sort((a, b) => a.place - b.place).map((h) => {
      const key = `${h.control} ${h.text}`;
      seen[key] = (seen[key] || 0) + 1;
      return [`${key}#${seen[key]}`, h];
    }));
  };
  const hoverOf = byText(ref.hovers);
  for (const [key, h] of byText(now.hovers)) {
    const o = hoverOf.get(key);
    if (o && effect(o) !== effect(h)) note(`hover changes ${effect(o)} → ${effect(h)}`, h.at);
  }
  // The same difference on many texts is one cause, so it is one line.
  const rows = Object.entries(groups).sort((x, y) => y[1].length - x[1].length).map(([what, at]) => `${what}: ${at.length > 2 ? `${at.length} times, such as ` : ''}${at.slice(0, 2).join(', ')}`);
  const missing = ref.inventory.filter((r) => !mine.has(r.key)).map((r) => r.at);
  const extra = now.inventory.filter((r) => !theirs.has(r.key)).map((r) => r.at);
  return { rows, missing, extra, matched: now.inventory.filter((r) => theirs.has(r.key)).length };
}

const print = (title, lines, cap = 20) => {
  console.log(`\n${title}`);
  for (const line of lines.slice(0, cap)) console.log(`- ${line}`);
  if (lines.length > cap) console.log(`- and ${lines.length - cap} more`);
};

try {
  const port = options.cdp ? options.cdp.match(/^\d+$/) ? options.cdp : new URL(options.cdp).port : await launch();
  const page = await connect(port, options.cdp && options.url);
  let ref = null;
  if (options.ref && existsSync(options.ref)) ref = JSON.parse(readFileSync(options.ref, 'utf8'));
  else if (options.ref) ref = await measure(page, options.ref, false);
  const now = await measure(page, options.cdp ? null : options.url, Boolean(options.cdp), options.sheet);
  page.close();
  if (options.save) writeFileSync(options.save, JSON.stringify(now));

  const types = judge(now);
  console.log(`Hovered ${now.hovers.length} controls of ${new Set(now.hovers.map((h) => h.kind)).size} kinds.`);
  if (now.found.left) console.log(`Not hovered: ${now.found.left} more. Raise --max or narrow --root.`);
  if (now.missed) console.log(`Not reached by the pointer: ${now.missed}, covered or outside the window.`);
  if (now.found.unread) console.log(`${now.found.unread} stylesheets from another origin could not be read for hover rules; controls are still hovered.`);
  if (now.unchecked.texts) console.log(`Contrast not checked for ${now.unchecked.texts} texts: outside the window, covered, further down a scroll area, cut out of a gradient, or faded over an image.`);
  if (now.unchecked.parts) console.log(`Not checked: the inside of ${now.unchecked.parts} iframes or shadow roots.`);
  if (now.unchecked.pictures) console.log(`Not on the sheet: ${now.unchecked.pictures} more kinds. Narrow --root.`);
  if (now.rewritten) console.log('This browser reports no mouse, so its `@media (hover: hover)` rules were switched on for the check. Restart it with the mouse flag before you take hover screenshots.');
  if (options.cdp) console.log('Keyboard focus was not checked in an attached browser.');
  for (const check of Object.keys(findings)) print(check, linesOf(check));
  if (!Object.keys(findings).length) console.log('\nNo findings.');
  print('Text styles in use', types.map(([key, t]) => `${key}: ${t.count}, such as ${t.sample}`), 16);
  if (ref) {
    const { rows, missing, extra, matched } = compareWith(ref, now);
    print(`Differences from the reference, as reference → this page (${matched} of ${ref.inventory.length} texts matched)`, rows, 80);
    if (missing.length) print('In the reference, not here', missing, 30);
    if (extra.length) print('Here, not in the reference', extra, 30);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await cleanUp();
}
process.exit();
