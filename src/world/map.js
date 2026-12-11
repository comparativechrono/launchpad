/* The map screen: drag to look around, scroll or pinch to zoom, and choose a place to go there. Every place shows
   the guides who work there, on the disc-blue circle the website uses, and how much you have done there. */
import { h, put, clamp, reducedMotion, easeOut } from '../core/util.js';
import { MAP_W, MAP_H, mapSvg } from './mapart.js';
import { portraitSvg } from '../avatar/avatar.js';
import { portraitFor, guideTitle } from '../data/guides.js';
import { sfx } from '../core/audio.js';
import { START } from '../data/places.js';
import { boxText } from './text.js';

const ICON = {
  lab: '<svg viewBox="0 0 80 64"><rect x="6" y="18" width="68" height="40" rx="4" fill="#e3ebf4" stroke="#9aaabe" stroke-width="2"/><rect x="6" y="18" width="68" height="9" fill="#17803a"/><rect x="14" y="34" width="12" height="10" fill="#9fd8f7"/><rect x="34" y="34" width="12" height="10" fill="#9fd8f7"/><rect x="54" y="34" width="12" height="10" fill="#9fd8f7"/><rect x="34" y="48" width="12" height="10" fill="#7d93ab"/></svg>',
  clinic: '<svg viewBox="0 0 80 64"><rect x="10" y="20" width="60" height="38" rx="4" fill="#efe9f6" stroke="#a99bc9" stroke-width="2"/><path d="M6 22 L40 6 L74 22 Z" fill="#6b46c1"/><rect x="34" y="40" width="12" height="18" fill="#a99bc9"/><rect x="16" y="30" width="12" height="10" fill="#9fd8f7"/><rect x="52" y="30" width="12" height="10" fill="#9fd8f7"/></svg>',
  clinschool: '<svg viewBox="0 0 80 64"><rect x="8" y="16" width="64" height="42" rx="4" fill="#e4eef2" stroke="#93b3c0" stroke-width="2"/><rect x="8" y="16" width="64" height="9" fill="#0b5fa5"/><rect x="34" y="30" width="12" height="4" fill="#c8102e"/><rect x="38" y="26" width="4" height="12" fill="#c8102e"/><rect x="16" y="44" width="10" height="8" fill="#9fd8f7"/><rect x="54" y="44" width="10" height="8" fill="#9fd8f7"/></svg>',
  medschool: '<svg viewBox="0 0 80 64"><rect x="10" y="24" width="60" height="34" fill="#efe6d4" stroke="#c9b48c" stroke-width="2"/><path d="M4 26 L40 8 L76 26 Z" fill="#d9c7a4" stroke="#c9b48c" stroke-width="2"/><rect x="18" y="32" width="6" height="22" fill="#c9b48c"/><rect x="30" y="32" width="6" height="22" fill="#c9b48c"/><rect x="44" y="32" width="6" height="22" fill="#c9b48c"/><rect x="56" y="32" width="6" height="22" fill="#c9b48c"/></svg>',
  guildhall: '<svg viewBox="0 0 80 64"><rect x="8" y="20" width="64" height="38" fill="#efe6d4" stroke="#c9b48c" stroke-width="2"/><rect x="8" y="14" width="64" height="8" fill="#d9c7a4"/><path d="M10 14 h60 l-6 -6 h-48 z" fill="#6b46c1"/><rect x="16" y="28" width="8" height="14" fill="#9fd8f7"/><rect x="30" y="28" width="8" height="14" fill="#9fd8f7"/><rect x="44" y="28" width="8" height="14" fill="#9fd8f7"/><rect x="58" y="28" width="8" height="14" fill="#9fd8f7"/><rect x="34" y="46" width="12" height="12" fill="#c9b48c"/></svg>',
  pharma: '<svg viewBox="0 0 80 64"><rect x="6" y="22" width="68" height="36" rx="4" fill="#e6f0f2" stroke="#8fb0b8" stroke-width="2"/><rect x="6" y="22" width="68" height="8" fill="#e08a00"/><rect x="12" y="36" width="56" height="10" fill="#9fd8f7"/><circle cx="62" cy="14" r="8" fill="#e08a00"/><path d="M56 14 h12 M62 8 v12" stroke="#fff" stroke-width="2"/></svg>',
  campus: '<svg viewBox="0 0 80 64"><rect x="4" y="26" width="34" height="32" rx="3" fill="#e1e8ef" stroke="#9aaabe" stroke-width="2"/><rect x="42" y="18" width="34" height="40" rx="3" fill="#efe6d8" stroke="#c9b48c" stroke-width="2"/><rect x="10" y="34" width="22" height="6" fill="#9fd8f7"/><rect x="48" y="26" width="22" height="6" fill="#9fd8f7"/><rect x="48" y="38" width="22" height="6" fill="#9fd8f7"/></svg>',
  tent: '<svg viewBox="0 0 80 64"><path d="M6 56 L20 14 L60 14 L74 56 Z" fill="#fff" stroke="#0b5fa5" stroke-width="3"/><path d="M20 14 l7 8 l7 -8 l7 8 l7 -8 l7 8 l5 -8" fill="#65c9ff"/><path d="M32 56 L36 32 h8 L48 56 Z" fill="#dcf2ff"/></svg>',
  bikejam: '<svg viewBox="0 0 80 64"><g fill="none" stroke-width="3"><g stroke="#c8102e"><circle cx="14" cy="46" r="8"/><circle cx="34" cy="46" r="8"/><path d="M14 46 L21 34 L30 34 L34 46"/></g><g stroke="#1f5fd1"><circle cx="46" cy="40" r="8"/><circle cx="66" cy="40" r="8"/><path d="M46 40 L53 28 L62 28 L66 40"/></g></g><path d="M8 11 h36 l-4 11 h-36 z" fill="#e08a00"/>' + boxText('CLOSED', [8, 11, 40, 22], { size: 7.5, min: 5, pad: 3 }) + '</svg>',
  mdt: '<svg viewBox="0 0 80 64"><rect x="8" y="18" width="64" height="40" rx="4" fill="#e3ebf4" stroke="#9aaabe" stroke-width="2"/><rect x="18" y="26" width="44" height="18" rx="2" fill="#13223b"/><rect x="22" y="36" width="6" height="6" fill="#17803a"/><rect x="30" y="32" width="6" height="10" fill="#1f5fd1"/><rect x="38" y="30" width="6" height="12" fill="#e08a00"/><rect x="46" y="34" width="6" height="8" fill="#c8102e"/></svg>'
};

export { ICON };   // for tools/selftest.html

export function mountMap(container, ctx) {
  const vp = h('div', { class: 'map-vp', tabindex: '0', 'aria-label': 'The map of Cambridge. Drag or use the arrow keys to look around; Tab moves between places.' });
  const world = h('div', { class: 'map-world', style: { width: MAP_W + 'px', height: MAP_H + 'px' } });
  world.innerHTML = mapSvg();
  const pinLayer = h('div', { class: 'map-pins' });
  const card = h('div', { class: 'map-card', hidden: true, role: 'dialog', 'aria-label': 'Place' });
  const zoomIn = h('button', { class: 'map-zb', type: 'button', 'aria-label': 'Zoom in' }, '+');
  const zoomOut = h('button', { class: 'map-zb', type: 'button', 'aria-label': 'Zoom out' }, '−');
  const home = h('button', { class: 'map-zb', type: 'button', 'aria-label': 'Show the whole city', title: 'Show the whole city' }, '⤢');
  const zoomBox = h('div', { class: 'map-zoom' }, zoomIn, zoomOut, home);
  vp.append(world, pinLayer);
  container.append(vp, zoomBox, card);

  let scale = 0.6, tx = 0, ty = 0, W = 0, Hh = 0, minScale = 0.3, wholeFit = 0.4;
  const MAX_SCALE = 1.6;
  const COMPACT = 0.56;   // zoomed out further than this, pins drop the guides' faces and their second line
  const PAD = 12;         // room left round the pins when the view is fitted to them, in pixels
  let compact = false, ext = { L: 0, R: 0, T: 0, B: 0 };
  const me = ctx.mapPos() || START;
  const token = h('div', { class: 'map-me', 'aria-hidden': 'true' });
  token.innerHTML = portraitSvg(ctx.player.look, { disc: true });
  pinLayer.append(token);
  // You stand beside the building you were last in (a fixed distance in pixels, whatever the zoom), or at the station.
  let tokenPos = { x: me.x, y: me.y }, beside = me.beside ? 1 : 0;
  const tokenAt = (s) => { const k = pinK(s); return [tokenPos.x * s - 62 * k * beside, tokenPos.y * s - 8 * k * beside]; };

  /* ---------- pins ---------- */
  const pins = [];
  function buildPins() {
    for (const p of pins) p.el.remove();
    pins.length = 0;
    for (const place of ctx.places()) {
      const st = ctx.placeStatus(place);
      const discs = h('span', { class: 'pin-discs' }, ...place.guides.slice(0, 4).map((g) => h('img', { src: portraitFor(g, 160), alt: '', width: 44, height: 44, title: guideTitle(g) })));
      const label = h('span', { class: 'pin-label' }, h('b', null, place.name), h('span', null, st.short));
      const el = h('button', { type: 'button', class: 'pin' + (place.guides.length ? ' has-discs' : '') + (st.locked ? ' locked' : '') + (st.complete ? ' complete' : '') + (place.event ? ' event' : '') + (place.capstone ? ' capstone' : ''),
        'aria-label': `${place.name}, ${place.area}. ${st.label}` },
        h('span', { class: 'pin-art', html: ICON[place.art] || ICON.lab }),
        place.guides.length ? discs : null,
        label,
        st.suggested ? h('span', { class: 'pin-star', title: 'Suggested for you' }, '★') : null,
        st.news ? h('span', { class: 'pin-new' }, st.news) : null);
      el.addEventListener('click', (e) => { e.stopPropagation(); select(place); });
      pinLayer.append(el);
      pins.push({ el, place, label, discs: place.guides.length > 0, discEl: place.guides.length ? discs : null });
    }
    measurePins();
    measure();   // the fits depend on the labels
  }
  /** How big each label is, in full and compact form (sizes ignore the transforms that place the pins). */
  function measurePins() {
    pinLayer.classList.remove('compact');
    for (const p of pins) { p.lw = p.label.offsetWidth; p.lh = p.label.offsetHeight; p.dw = p.discEl ? p.discEl.offsetWidth : 0; }
    pinLayer.classList.add('compact');
    for (const p of pins) { p.lwc = p.label.offsetWidth; p.lhc = p.label.offsetHeight; }
    pinLayer.classList.toggle('compact', compact);
  }

  /* ---------- where the labels go ----------
     Pins keep their size as you zoom, so at some zooms a label would cover the next place. Each label goes below
     its building if there's room, otherwise beside or above it, wherever it covers nothing. Everything here is in
     screen pixels, measured from the map's top-left corner at scale s. */
  const pinK = (s) => (s < COMPACT ? 0.8 : clamp(0.75 + s * 0.4, 0.85, 1.15));
  const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  function computeLayout(s) {
    const k = pinK(s), cpt = s < COMPACT;
    const box = (p, b) => [p.place.x * s + b[0] * k, p.place.y * s + b[1] * k, p.place.x * s + b[2] * k, p.place.y * s + b[3] * k];
    const [mx, my] = tokenAt(s);
    const obstacles = [{ p: null, r: [mx - 25, my - 48, mx + 25, my + 8] }];   // you
    for (const p of pins) {
      obstacles.push({ p, r: box(p, cpt ? [-48, -70, 50, 6] : [-40, -62, 50, 6]) });                  // the building and its count
      if (p.discs && !cpt) obstacles.push({ p, r: box(p, [-Math.max(p.dw / 2, 30), -118, Math.max(p.dw / 2, 44), -58]) }); // faces and star
    }
    // Place the labels one at a time; try a few orders and keep the one that covers least.
    let bestTry = null;
    for (const order of [(a, b) => a.place.y - b.place.y, (a, b) => b.place.y - a.place.y, (a, b) => a.place.x - b.place.x, (a, b) => b.place.x - a.place.x]) {
      const t = placeLabels([...pins].sort(order), obstacles.slice(), box, cpt);
      if (!bestTry || t.cost < bestTry.cost) bestTry = t;
      if (!t.cost) break;
    }
    return { out: bestTry.out, obstacles: bestTry.obstacles };
  }
  function placeLabels(order, obstacles, box, cpt) {
    const out = new Map();
    let cost = 0;
    for (const p of order) {
      const lw = cpt ? p.lwc : p.lw, lh = cpt ? p.lhc : p.lh, top = p.discs && !cpt ? -120 : -72;
      let best = null;
      for (const [at, b] of [['below', [-lw / 2, 8, lw / 2, 8 + lh]], ['below-left', [30 - lw, 8, 30, 8 + lh]], ['below-right', [-30, 8, lw - 30, 8 + lh]],
        ['right', [52, -24 - lh / 2, 52 + lw, -24 + lh / 2]], ['left', [-52 - lw, -24 - lh / 2, -52, -24 + lh / 2]], ['above', [-lw / 2, top - lh, lw / 2, top]],
        ['above-left', [30 - lw, top - lh, 30, top]], ['above-right', [-30, top - lh, lw - 30, top]]]) {
        const r = box(p, b);
        // how much of other places this label would cover; the first spot that covers nothing wins
        let n = 0;
        for (const o of obstacles) if (o.p !== p && hit(r, o.r)) n += (Math.min(r[2], o.r[2]) - Math.max(r[0], o.r[0])) * (Math.min(r[3], o.r[3]) - Math.max(r[1], o.r[1]));
        if (!best || n < best.n) best = { at, r, n };
        if (!n) break;
      }
      out.set(p, best);
      obstacles.push({ p, r: best.r });
      cost += best.n;
    }
    return { out, obstacles, cost };
  }
  function layout() {
    const { out, obstacles } = computeLayout(scale);
    for (const p of pins) { const at = out.get(p).at; p.label.className = 'pin-label' + (at === 'below' ? '' : ' at-' + at); }
    // how far the pins reach past the edges of the map, so that panning can always bring them into view
    let L = 0, R = 0, T = 0, B = 0;
    for (const o of obstacles) { L = Math.max(L, -o.r[0]); R = Math.max(R, o.r[2] - MAP_W * scale); T = Math.max(T, -o.r[1]); B = Math.max(B, o.r[3] - MAP_H * scale); }
    ext = { L: L > 0 ? L + PAD : 0, R: R > 0 ? R + PAD : 0, T: T > 0 ? T + PAD : 0, B: B > 0 ? B + PAD : 0 };
  }
  /** The pixel rectangle that some places (with their labels and faces) cover at scale s. */
  function coverOf(list, s) {
    const { obstacles } = computeLayout(s), set = new Set(list);
    const rs = obstacles.filter((o) => o.p && set.has(o.p.place)).map((o) => o.r);
    return [Math.min(...rs.map((r) => r[0])), Math.min(...rs.map((r) => r[1])), Math.max(...rs.map((r) => r[2])), Math.max(...rs.map((r) => r[3]))];
  }
  /** The largest scale at which these places, labels and all, fit in the view. */
  function fitScale(list) {
    const xs = list.map((p) => p.x), ys = list.map((p) => p.y);
    const sx = Math.max(...xs) - Math.min(...xs), sy = Math.max(...ys) - Math.min(...ys);
    const fits = (s) => { const c = coverOf(list, s); return c[2] - c[0] <= W - 2 * PAD && c[3] - c[1] <= Hh - 2 * PAD; };
    let s = 0.6;
    for (let i = 0; i < 6; i++) {
      const c = coverOf(list, s), extraX = c[2] - c[0] - sx * s, extraY = c[3] - c[1] - sy * s;
      s = Math.min(sx ? (W - 2 * PAD - extraX) / sx : MAX_SCALE, sy ? (Hh - 2 * PAD - extraY) / sy : MAX_SCALE);
      s = clamp(s, 0.1, MAX_SCALE);
    }
    // labels can move as the scale changes, so make sure the answer really fits
    for (let i = 0; i < 20 && s > 0.1 && !fits(s); i++) s *= 0.96;
    return s;
  }

  /* ---------- camera ---------- */
  function setScale(s) {
    scale = clamp(s, minScale, MAX_SCALE);
    const c = scale < COMPACT;
    if (c !== compact) { compact = c; pinLayer.classList.toggle('compact', compact); }
    layout();
  }
  function measure() {
    const r = vp.getBoundingClientRect(); W = r.width; Hh = r.height;
    if (!W || !Hh) return;
    const cover = Math.max(W / MAP_W, Hh / MAP_H);
    // the whole map, and every label on it, in view
    wholeFit = 0.6;
    for (let i = 0; i < 5; i++) { const s = clamp(wholeFit, 0.1, cover); const e = layoutExtents(s); wholeFit = Math.min((W - e.L - e.R) / MAP_W, (Hh - e.T - e.B) / MAP_H); }
    wholeFit = Math.min(wholeFit, cover);
    // on a phone the whole map would be too small to use, so you can't zoom out quite that far
    minScale = W < 640 ? Math.min(cover, 0.42) : wholeFit;
    setScale(scale); clampPan(); apply();
  }
  function layoutExtents(s) {
    const { obstacles } = computeLayout(s);
    let L = 0, R = 0, T = 0, B = 0;
    for (const o of obstacles) { L = Math.max(L, -o.r[0]); R = Math.max(R, o.r[2] - MAP_W * s); T = Math.max(T, -o.r[1]); B = Math.max(B, o.r[3] - MAP_H * s); }
    return { L: L > 0 ? L + PAD : 0, R: R > 0 ? R + PAD : 0, T: T > 0 ? T + PAD : 0, B: B > 0 ? B + PAD : 0 };
  }
  /* The map can be panned until its edge, or the furthest label beyond it, reaches the edge of the view; if all of
     it fits, it sits in the middle. */
  function clampAxis(t, view, size, lo, hi) {
    const total = size + lo + hi;
    if (total <= view) return (view - total) / 2 + lo;
    return clamp(t, view - size - hi, lo);
  }
  function clampPan() {
    tx = clampAxis(tx, W, MAP_W * scale, ext.L, ext.R);
    ty = clampAxis(ty, Hh, MAP_H * scale, ext.T, ext.B);
  }
  function apply() {
    world.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    placePins();
  }
  function placePins() {
    const k = pinK(scale);
    for (const p of pins) { p.el.style.transform = `translate3d(${tx + p.place.x * scale}px, ${ty + p.place.y * scale}px, 0) scale(${k})`; p.el.style.zIndex = String(Math.round(p.place.y)); }
    const [mx, my] = tokenAt(scale);
    token.style.transform = `translate3d(${tx + mx}px, ${ty + my}px, 0)`;
  }
  function centreOn(x, y, s = scale) {
    setScale(s);
    tx = W / 2 - x * scale; ty = Hh / 2 - y * scale; clampPan(); apply();
  }
  /** Fit the view to some places, labels and all, but no closer than maxS. */
  function fitPlaces(list, maxS = 0.85) {
    if (!list.length) return;
    setScale(Math.min(maxS, list.length > 1 ? fitScale(list) : maxS));
    const c = coverOf(list, scale);
    tx = W / 2 - (c[0] + c[2]) / 2; ty = Hh / 2 - (c[1] + c[3]) / 2; clampPan(); apply();
  }
  function zoomAt(f, cx = W / 2, cy = Hh / 2) {
    const mx = (cx - tx) / scale, my = (cy - ty) / scale;
    setScale(scale * f); tx = cx - mx * scale; ty = cy - my * scale; clampPan(); apply();
  }
  // for tools/ and tests: the label layout as computed, to compare with what the browser drew
  vp.layoutForTests = () => { const { out } = computeLayout(scale); return pins.map((p) => ({ name: p.place.name, at: out.get(p).at, r: out.get(p).r.map((v, i) => Math.round(v + (i % 2 ? ty : tx))), n: Math.round(out.get(p).n) })); };
  const ro = new ResizeObserver(() => measure());
  ro.observe(vp);

  /* ---------- dragging, wheel, pinch, keys ---------- */
  const ptrs = new Map(); let drag = null, moved = false, pinch = null;
  vp.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.pin, .map-card')) return;
    vp.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = false;
    if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, tx, ty };
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: scale }; drag = null; }
  });
  vp.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], r = vp.getBoundingClientRect();
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt((pinch.s * d / pinch.d) / scale, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      moved = true; return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
    tx = drag.tx + dx; ty = drag.ty + dy; clampPan(); apply();
  });
  const up = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) { drag = null; if (!moved && !e.target.closest('.pin, .map-card')) closeCard(); } };
  vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up);
  vp.addEventListener('wheel', (e) => { e.preventDefault(); const r = vp.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  vp.addEventListener('keydown', (e) => {
    const step = 80;
    if (e.target !== vp) return;
    if (e.key === 'ArrowLeft') { tx += step; } else if (e.key === 'ArrowRight') { tx -= step; } else if (e.key === 'ArrowUp') { ty += step; } else if (e.key === 'ArrowDown') { ty -= step; }
    else if (e.key === '+' || e.key === '=') { zoomAt(1.2); return; } else if (e.key === '-') { zoomAt(1 / 1.2); return; } else return;
    e.preventDefault(); clampPan(); apply();
  });
  zoomIn.addEventListener('click', () => zoomAt(1.25));
  zoomOut.addEventListener('click', () => zoomAt(1 / 1.25));
  home.addEventListener('click', () => {
    if (W < 640) fitPlaces(ctx.places().filter((p) => !p.far));
    else { setScale(wholeFit); clampPan(); apply(); }
  });

  /* ---------- the place card ---------- */
  let selected = null;
  function select(place) {
    selected = place; sfx('click');
    for (const p of pins) p.el.classList.toggle('sel', p.place === place);
    const st = ctx.placeStatus(place);
    card.innerHTML = '';
    const people = h('ul', { class: 'card-people' }, ...place.guides.map((g) => {
      const gs = ctx.guideStatus(g);
      return h('li', null, h('img', { src: portraitFor(g, 160), alt: '', width: 52, height: 52 }), h('span', null, h('b', null, guideTitle(g)), h('span', { class: 'small muted' }, gs)));
    }));
    const go = h('button', { class: 'btn', type: 'button', disabled: st.locked ? true : null }, st.locked ? 'Not open yet' : (st.here ? 'Go back in' : 'Go there'));
    go.addEventListener('click', () => travel(place));
    put(card, h('button', { class: 'modal-x', type: 'button', 'aria-label': 'Close', onclick: closeCard }, '×'),
      h('p', { class: 'eyebrow' }, place.area), h('h2', null, place.name), h('p', null, place.blurb),
      place.guides.length ? people : null,
      st.locked ? h('p', { class: 'note' }, st.lockText) : null,
      st.caseNote ? h('p', { class: 'note career' }, st.caseNote) : null,
      h('p', { class: 'card-go' }, go, h('span', { class: 'small muted' }, st.label)));
    card.hidden = false;
    go.focus({ preventScroll: true });
  }
  function closeCard() { card.hidden = true; selected = null; for (const p of pins) p.el.classList.remove('sel'); }
  card.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeCard(); vp.focus(); } });

  /* ---------- travelling ---------- */
  let travelling = false;
  function travel(place) {
    if (travelling) return;
    travelling = true; closeCard(); sfx('bike');
    const from = { ...tokenPos }, to = { x: place.x, y: place.y }, b0 = beside;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const dur = reducedMotion() ? 1 : clamp(dist * 1.1, 500, 1500);
    const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - Math.min(160, dist * 0.25) };
    const t0 = performance.now();
    token.classList.add('moving');
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur), e = easeOut(t);
      const x = (1 - e) * (1 - e) * from.x + 2 * (1 - e) * e * mid.x + e * e * to.x;
      const y = (1 - e) * (1 - e) * from.y + 2 * (1 - e) * e * mid.y + e * e * to.y;
      tokenPos = { x, y }; beside = b0 + (1 - b0) * e;
      const margin = 120;
      const sx = tx + x * scale, sy = ty + y * scale;
      if (sx < margin || sx > W - margin || sy < margin || sy > Hh - margin) { tx += (W / 2 - sx) * 0.08; ty += (Hh / 2 - sy) * 0.08; clampPan(); }
      apply();
      if (t < 1) requestAnimationFrame(step);
      else { token.classList.remove('moving'); travelling = false; ctx.enter(place); }
    };
    requestAnimationFrame(step);
  }

  measure();
  buildPins();
  // Open on the city and the campuses, with every label in view (the Science Park is a drag away, to the north).
  // On a phone, open on where you are.
  if (W < 640) centreOn(tokenPos.x, tokenPos.y - 80, Math.max(minScale, 0.6));
  else fitPlaces(ctx.places().filter((p) => !p.far));
  if (ctx.focusPlace) { const p = ctx.places().find((x) => x.id === ctx.focusPlace); if (p) setTimeout(() => select(p), 300); }
  vp.focus({ preventScroll: true });

  return {
    refresh: buildPins,
    select: (id) => { const p = ctx.places().find((x) => x.id === id); if (p) { centreOn(p.x, p.y); select(p); } },
    destroy() { ro.disconnect(); container.innerHTML = ''; }
  };
}
