/* Small helpers shared by every part of the game. */

/** Build a DOM element: h('p', { class: 'x', onclick: fn }, 'text', child). Same shape as LP.h on the website. */
export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}

/** Append children, skipping null, undefined and false (the DOM's own append would write "null"). */
export function put(el, ...kids) {
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : String(kid));
  return el;
}

/** A link to another site. It opens in a new tab, so that the game stays where the player left it, and says so to
    a screen reader. (main.js opens any other link to another site in a new tab too, such as the labs' credits.) */
export function outLink(href, text, attrs) {
  return h('a', Object.assign({ href, target: '_blank', rel: 'noopener' }, attrs), text, h('span', { class: 'visually-hidden' }, ' (opens in a new tab)'));
}

/** An element whose content is trusted HTML from our own data (course questions keep <sup>, <i> and so on). */
export const rich = (tag, html, attrs) => h(tag, Object.assign({}, attrs, { html }));

const SVGNS = 'http://www.w3.org/2000/svg';
export function svgEl(tag, attrs) {
  const el = document.createElementNS(SVGNS, tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  return el;
}
/** Parse an SVG string into an element. */
export function svgFrom(markup) {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstElementChild;
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
export const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = (n) => Number(n).toLocaleString('en-GB');
export const plural = (n, one, many) => `${fmt(n)} ${n === 1 ? one : (many || one + 's')}`;
/** "Medical student" -> "medical student", but "PhD student" stays as it is (as LP.lower on the site). */
export const lower = (t) => (/^[A-Z][a-z]*[A-Z]/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
export const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/** A small seeded random generator, so drawings with "random" detail look the same every time. */
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}
export function hashStr(str) { let x = 2166136261; for (const c of str) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; }

export const reducedMotion = () => document.documentElement.classList.contains('reduce-motion') ||
  (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

/** Shuffle a copy of an array (Fisher–Yates). */
export function shuffled(arr, rand = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Darken or lighten a hex colour by a factor (-1..1). */
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

/** A tiny event bus. */
export class Emitter {
  constructor() { this.map = new Map(); }
  on(ev, fn) { if (!this.map.has(ev)) this.map.set(ev, new Set()); this.map.get(ev).add(fn); return () => this.off(ev, fn); }
  off(ev, fn) { const s = this.map.get(ev); if (s) s.delete(fn); }
  emit(ev, ...args) { const s = this.map.get(ev); if (s) for (const fn of [...s]) fn(...args); }
}
export const bus = new Emitter();

/** Keep focus inside a dialog while it is open; returns a function that undoes it. */
export function trapFocus(root) {
  const sel = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
  const onKey = (e) => {
    if (e.key !== 'Tab') return;
    const items = [...root.querySelectorAll(sel)].filter((x) => x.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  root.addEventListener('keydown', onKey);
  return () => root.removeEventListener('keydown', onKey);
}

/** The Launchpad mark: a disc-blue circle with the two strands crossing it. */
export const MARK_SVG = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#65c9ff"/><path d="M10.5 5C21.5 9.5 21.5 12 16 16S10.5 22.5 21.5 27" fill="none" stroke="#c8102e" stroke-width="2.8" stroke-linecap="round"/><path d="M21.5 5C10.5 9.5 10.5 12 16 16S21.5 22.5 10.5 27" fill="none" stroke="#0b5fa5" stroke-width="2.8" stroke-linecap="round"/></svg>`;
export const wordmark = (sub) => rich('span', MARK_SVG + 'launchpad' + (sub ? `<span class="sub">${escapeHtml(sub)}</span>` : ''), { class: 'wordmark' });

/** Colour a DNA or RNA sequence by base, as everywhere in the course. */
export function seqHtml(seq) {
  return [...seq].map((c) => ('ACGTU'.includes(c) ? `<span class="${c}">${c}</span>` : escapeHtml(c))).join('');
}
