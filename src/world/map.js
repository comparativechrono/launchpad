/* The map screen: drag to look around, scroll or pinch to zoom, and choose a place to go there. Every place shows
   the guides who work there, on the disc-blue circle the website uses, and how much you have done there. */
import { h, put, clamp, reducedMotion, easeOut } from '../core/util.js';
import { MAP_W, MAP_H, mapSvg } from './mapart.js';
import { portraitSvg } from '../avatar/avatar.js';
import { portraitFor, guideTitle } from '../data/guides.js';
import { sfx } from '../core/audio.js';
import { START } from '../data/places.js';

const ICON = {
  lab: '<svg viewBox="0 0 80 64"><rect x="6" y="18" width="68" height="40" rx="4" fill="#e3ebf4" stroke="#9aaabe" stroke-width="2"/><rect x="6" y="18" width="68" height="9" fill="#17803a"/><rect x="14" y="34" width="12" height="10" fill="#9fd8f7"/><rect x="34" y="34" width="12" height="10" fill="#9fd8f7"/><rect x="54" y="34" width="12" height="10" fill="#9fd8f7"/><rect x="34" y="48" width="12" height="10" fill="#7d93ab"/></svg>',
  clinic: '<svg viewBox="0 0 80 64"><rect x="10" y="20" width="60" height="38" rx="4" fill="#efe9f6" stroke="#a99bc9" stroke-width="2"/><path d="M6 22 L40 6 L74 22 Z" fill="#6b46c1"/><rect x="34" y="40" width="12" height="18" fill="#a99bc9"/><rect x="16" y="30" width="12" height="10" fill="#9fd8f7"/><rect x="52" y="30" width="12" height="10" fill="#9fd8f7"/></svg>',
  clinschool: '<svg viewBox="0 0 80 64"><rect x="8" y="16" width="64" height="42" rx="4" fill="#e4eef2" stroke="#93b3c0" stroke-width="2"/><rect x="8" y="16" width="64" height="9" fill="#0b5fa5"/><rect x="34" y="30" width="12" height="4" fill="#c8102e"/><rect x="38" y="26" width="4" height="12" fill="#c8102e"/><rect x="16" y="44" width="10" height="8" fill="#9fd8f7"/><rect x="54" y="44" width="10" height="8" fill="#9fd8f7"/></svg>',
  medschool: '<svg viewBox="0 0 80 64"><rect x="10" y="24" width="60" height="34" fill="#efe6d4" stroke="#c9b48c" stroke-width="2"/><path d="M4 26 L40 8 L76 26 Z" fill="#d9c7a4" stroke="#c9b48c" stroke-width="2"/><rect x="18" y="32" width="6" height="22" fill="#c9b48c"/><rect x="30" y="32" width="6" height="22" fill="#c9b48c"/><rect x="44" y="32" width="6" height="22" fill="#c9b48c"/><rect x="56" y="32" width="6" height="22" fill="#c9b48c"/></svg>',
  guildhall: '<svg viewBox="0 0 80 64"><rect x="8" y="20" width="64" height="38" fill="#efe6d4" stroke="#c9b48c" stroke-width="2"/><rect x="8" y="14" width="64" height="8" fill="#d9c7a4"/><path d="M10 14 h60 l-6 -6 h-48 z" fill="#6b46c1"/><rect x="16" y="28" width="8" height="14" fill="#9fd8f7"/><rect x="30" y="28" width="8" height="14" fill="#9fd8f7"/><rect x="44" y="28" width="8" height="14" fill="#9fd8f7"/><rect x="58" y="28" width="8" height="14" fill="#9fd8f7"/><rect x="34" y="46" width="12" height="12" fill="#c9b48c"/></svg>',
  pharma: '<svg viewBox="0 0 80 64"><rect x="6" y="22" width="68" height="36" rx="4" fill="#e6f0f2" stroke="#8fb0b8" stroke-width="2"/><rect x="6" y="22" width="68" height="8" fill="#e08a00"/><rect x="12" y="36" width="56" height="10" fill="#9fd8f7"/><circle cx="62" cy="14" r="8" fill="#e08a00"/><path d="M56 14 h12 M62 8 v12" stroke="#fff" stroke-width="2"/></svg>',
  campus: '<svg viewBox="0 0 80 64"><rect x="4" y="26" width="34" height="32" rx="3" fill="#e1e8ef" stroke="#9aaabe" stroke-width="2"/><rect x="42" y="18" width="34" height="40" rx="3" fill="#efe6d8" stroke="#c9b48c" stroke-width="2"/><rect x="10" y="34" width="22" height="6" fill="#9fd8f7"/><rect x="48" y="26" width="22" height="6" fill="#9fd8f7"/><rect x="48" y="38" width="22" height="6" fill="#9fd8f7"/></svg>',
  tent: '<svg viewBox="0 0 80 64"><path d="M6 56 L20 14 L60 14 L74 56 Z" fill="#fff" stroke="#0b5fa5" stroke-width="3"/><path d="M20 14 l7 8 l7 -8 l7 8 l7 -8 l7 8 l5 -8" fill="#65c9ff"/><path d="M32 56 L36 32 h8 L48 56 Z" fill="#dcf2ff"/></svg>',
  bikejam: '<svg viewBox="0 0 80 64"><g fill="none" stroke-width="3"><g stroke="#c8102e"><circle cx="14" cy="46" r="8"/><circle cx="34" cy="46" r="8"/><path d="M14 46 L21 34 L30 34 L34 46"/></g><g stroke="#1f5fd1"><circle cx="46" cy="40" r="8"/><circle cx="66" cy="40" r="8"/><path d="M46 40 L53 28 L62 28 L66 40"/></g></g><path d="M8 14 h22 l-4 8 h-22 z" fill="#e08a00"/><text x="9" y="21" font-size="7" fill="#fff" font-family="Recursive,sans-serif" font-weight="700">CLOSED</text></svg>',
  mdt: '<svg viewBox="0 0 80 64"><rect x="8" y="18" width="64" height="40" rx="4" fill="#e3ebf4" stroke="#9aaabe" stroke-width="2"/><rect x="18" y="26" width="44" height="18" rx="2" fill="#13223b"/><rect x="22" y="36" width="6" height="6" fill="#17803a"/><rect x="30" y="32" width="6" height="10" fill="#1f5fd1"/><rect x="38" y="30" width="6" height="12" fill="#e08a00"/><rect x="46" y="34" width="6" height="8" fill="#c8102e"/></svg>'
};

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

  let scale = 0.6, tx = 0, ty = 0, W = 0, Hh = 0, minScale = 0.3;
  const me = ctx.mapPos() || START;
  const token = h('div', { class: 'map-me', 'aria-hidden': 'true' });
  token.innerHTML = portraitSvg(ctx.player.look, { disc: true });
  pinLayer.append(token);
  let tokenPos = { x: me.x, y: me.y };

  /* ---------- pins ---------- */
  const pins = [];
  function buildPins() {
    for (const p of pins) p.el.remove();
    pins.length = 0;
    for (const place of ctx.places()) {
      const st = ctx.placeStatus(place);
      const discs = h('span', { class: 'pin-discs' }, ...place.guides.slice(0, 4).map((g) => h('img', { src: portraitFor(g, 160), alt: '', width: 44, height: 44, title: guideTitle(g) })));
      const el = h('button', { type: 'button', class: 'pin' + (st.locked ? ' locked' : '') + (st.complete ? ' complete' : '') + (place.event ? ' event' : '') + (place.capstone ? ' capstone' : ''),
        'aria-label': `${place.name}, ${place.area}. ${st.label}` },
        h('span', { class: 'pin-art', html: ICON[place.art] || ICON.lab }),
        place.guides.length ? discs : null,
        h('span', { class: 'pin-label' }, h('b', null, place.name), h('span', null, st.short)),
        st.suggested ? h('span', { class: 'pin-star', title: 'Suggested for you' }, '★') : null,
        st.news ? h('span', { class: 'pin-new' }, st.news) : null);
      el.addEventListener('click', (e) => { e.stopPropagation(); select(place); });
      pinLayer.append(el);
      pins.push({ el, place });
    }
    placePins();
  }

  /* ---------- camera ---------- */
  function measure() {
    const r = vp.getBoundingClientRect(); W = r.width; Hh = r.height;
    minScale = Math.max(W / MAP_W, Hh / MAP_H);
    scale = clamp(scale, minScale, 1.6);
    clampPan(); apply();
  }
  function clampPan() {
    tx = clamp(tx, W - MAP_W * scale, 0); ty = clamp(ty, Hh - MAP_H * scale, 0);
  }
  function apply() {
    world.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    placePins();
  }
  function placePins() {
    const k = clamp(0.75 + scale * 0.4, 0.8, 1.15);
    for (const p of pins) p.el.style.transform = `translate3d(${tx + p.place.x * scale}px, ${ty + p.place.y * scale}px, 0) scale(${k})`;
    token.style.transform = `translate3d(${tx + tokenPos.x * scale}px, ${ty + tokenPos.y * scale}px, 0)`;
  }
  function centreOn(x, y, s = scale) {
    scale = clamp(s, minScale, 1.6);
    tx = W / 2 - x * scale; ty = Hh / 2 - y * scale; clampPan(); apply();
  }
  function zoomAt(f, cx = W / 2, cy = Hh / 2) {
    const ns = clamp(scale * f, minScale, 1.6);
    const mx = (cx - tx) / scale, my = (cy - ty) / scale;
    scale = ns; tx = cx - mx * scale; ty = cy - my * scale; clampPan(); apply();
  }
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
  home.addEventListener('click', () => { scale = minScale; tx = (W - MAP_W * scale) / 2; ty = (Hh - MAP_H * scale) / 2; clampPan(); apply(); });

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
    const from = { ...tokenPos }, to = { x: place.x, y: place.y + 26 };
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const dur = reducedMotion() ? 1 : clamp(dist * 1.1, 500, 1500);
    const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - Math.min(160, dist * 0.25) };
    const t0 = performance.now();
    token.classList.add('moving');
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur), e = easeOut(t);
      const x = (1 - e) * (1 - e) * from.x + 2 * (1 - e) * e * mid.x + e * e * to.x;
      const y = (1 - e) * (1 - e) * from.y + 2 * (1 - e) * e * mid.y + e * e * to.y;
      tokenPos = { x, y };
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
  centreOn(tokenPos.x - (W < 640 ? 60 : 120), tokenPos.y - (W < 640 ? 160 : 220), clamp(W / 1900, minScale, 0.85));
  if (ctx.focusPlace) { const p = ctx.places().find((x) => x.id === ctx.focusPlace); if (p) setTimeout(() => select(p), 300); }
  vp.focus({ preventScroll: true });

  return {
    refresh: buildPins,
    select: (id) => { const p = ctx.places().find((x) => x.id === id); if (p) { centreOn(p.x, p.y); select(p); } },
    destroy() { ro.disconnect(); container.innerHTML = ''; }
  };
}
