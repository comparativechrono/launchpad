/* The map screen: drag to look around, scroll or pinch to zoom, and choose a place to go there. Every place shows
   the guides who work there, on the disc-blue circle the website uses, and how much you have done there. Places to
   explore have a round badge instead of a building; landmarks are printed on the map and can be read about.
   The drawing is a real map of Cambridge from OpenStreetMap data (see world/mapart.js and tools/build_map.py). */
import { h, put, clamp, reducedMotion, easeOut } from '../core/util.js';
import { MAP_W, MAP_H, MAP_IMG, FRAMES, mapOverlaySvg, project } from './mapart.js';
import { LABELS } from './mapdata.js';
import { portraitSvg } from '../avatar/avatar.js';
import { portraitFor, guideTitle } from '../data/guides.js';
import { LANDMARKS, landmarkById } from '../data/landmarks.js';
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
  mdt: '<svg viewBox="0 0 80 64"><rect x="8" y="18" width="64" height="40" rx="4" fill="#e3ebf4" stroke="#9aaabe" stroke-width="2"/><rect x="18" y="26" width="44" height="18" rx="2" fill="#13223b"/><rect x="22" y="36" width="6" height="6" fill="#17803a"/><rect x="30" y="32" width="6" height="10" fill="#1f5fd1"/><rect x="38" y="30" width="6" height="12" fill="#e08a00"/><rect x="46" y="34" width="6" height="8" fill="#c8102e"/></svg>',
  // places to explore: round badges
  atom: '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="25" fill="#fff" stroke="#6b46c1" stroke-width="3.5"/><g fill="none" stroke="#1f5fd1" stroke-width="2.4"><ellipse cx="28" cy="28" rx="16" ry="6.5"/><ellipse cx="28" cy="28" rx="16" ry="6.5" transform="rotate(60 28 28)"/><ellipse cx="28" cy="28" rx="16" ry="6.5" transform="rotate(-60 28 28)"/></g><circle cx="28" cy="28" r="3.6" fill="#c8102e"/></svg>',
  punt: '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="25" fill="#fff" stroke="#6b46c1" stroke-width="3.5"/><path d="M8 38 q20 6 40 0" fill="none" stroke="#65c9ff" stroke-width="3"/><path d="M10 31 H42 l4 4 H14 Z" fill="#b98a4a" stroke="#8f6730" stroke-width="1.4"/><circle cx="22" cy="28" r="3" fill="#c8102e"/><circle cx="30" cy="28" r="3" fill="#1f5fd1"/><path d="M42 33 L36 10" stroke="#7a5a2e" stroke-width="2.2"/></svg>',
  gate: '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="25" fill="#fff" stroke="#6b46c1" stroke-width="3.5"/><path d="M13 42 V22 L28 13 L43 22 V42 Z" fill="#e7b9a6" stroke="#a0553f" stroke-width="1.6"/><path d="M22 42 V30 q6 -7 12 0 V42 Z" fill="#3f8f56"/><path d="M16 26 h4 v4 h-4 Z M36 26 h4 v4 h-4 Z" fill="#9fc2d8"/></svg>',
  flower: '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="25" fill="#fff" stroke="#6b46c1" stroke-width="3.5"/><path d="M28 30 V46" stroke="#3f8f56" stroke-width="3" stroke-linecap="round"/><path d="M28 40 q-10 -2 -12 -10 q10 0 12 10 Z" fill="#5aa86c"/><g fill="#7b3fa8"><circle cx="28" cy="15" r="5.5"/><circle cx="35.5" cy="20.5" r="5.5"/><circle cx="32.5" cy="29" r="5.5"/><circle cx="23.5" cy="29" r="5.5"/><circle cx="20.5" cy="20.5" r="5.5"/></g><circle cx="28" cy="23" r="4" fill="#f2c94c"/></svg>',
  cricket: '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="25" fill="#fff" stroke="#6b46c1" stroke-width="3.5"/><path d="M20 40 L34 14" stroke="#c98d5a" stroke-width="6" stroke-linecap="round"/><path d="M20 40 L17 46" stroke="#5f4a2e" stroke-width="3" stroke-linecap="round"/><circle cx="38" cy="36" r="5" fill="#c8102e"/><path d="M35 33 q3 3 6 6" stroke="#fff" stroke-width="1" fill="none"/></svg>'
};

export { ICON };   // for tools/selftest.html

// the title above each inset, which pin labels should not cover, and each inset's card (in world units)
const INSET_TITLES = Object.values(FRAMES).filter((f) => f.id !== 'city').map((f) => [f.x - 14, f.y - 66, f.x + f.w + 14, f.y]);
const FRAME_RECT = Object.fromEntries(Object.values(FRAMES).filter((f) => f.id !== 'city').map((f) => [f.id, [f.x - 14, f.y, f.x + f.w + 14, f.y + f.h + 14]]));

export function mountMap(container, ctx) {
  const vp = h('div', { class: 'map-vp', tabindex: '0', 'aria-label': 'The map of Cambridge. Drag or use the arrow keys to look around; Tab moves between places and landmarks.' });
  const world = h('div', { class: 'map-world', style: { width: MAP_W + 'px', height: MAP_H + 'px' } });
  world.innerHTML = `<img class="map-art" src="${MAP_IMG}" width="${MAP_W}" height="${MAP_H}" alt="" draggable="false" decoding="async">` + mapOverlaySvg();
  // the map's own names, with boxes along each (from tools/build_map.py): a name under a pin is hidden
  const names = [...world.querySelectorAll('.map-names text[data-i]')].map((el) => ({ el, b: LABELS[+el.dataset.i].b, under: false }));
  const pinLayer = h('div', { class: 'map-pins' });
  const card = h('div', { class: 'map-card', hidden: true, role: 'dialog', 'aria-label': 'Place' });
  const zoomIn = h('button', { class: 'map-zb', type: 'button', 'aria-label': 'Zoom in' }, '+');
  const zoomOut = h('button', { class: 'map-zb', type: 'button', 'aria-label': 'Zoom out' }, '−');
  const home = h('button', { class: 'map-zb', type: 'button', 'aria-label': 'Show the whole map', title: 'Show the whole map' }, '⤢');
  const zoomBox = h('div', { class: 'map-zoom' }, zoomIn, zoomOut, home);
  const credit = h('p', { class: 'map-credit' }, 'Map data © ', h('a', { href: 'https://www.openstreetmap.org/copyright', target: '_blank', rel: 'noopener' }, 'OpenStreetMap'), ' contributors');
  vp.append(world, pinLayer);
  container.append(vp, zoomBox, card, credit);

  let scale = 0.6, tx = 0, ty = 0, W = 0, Hh = 0, minScale = 0.3, wholeFit = 0.4;
  const MAX_SCALE = 1.6;
  const COMPACT = 0.44;   // zoomed out further than this, pins drop the guides' faces and their second line
  const PAD = 12;         // room left round the pins when the view is fitted to them, in pixels
  let compact = false, ext = { L: 0, R: 0, T: 0, B: 0 };
  const me = ctx.mapPos() || START;
  const token = h('div', { class: 'map-me', 'aria-hidden': 'true' });
  token.innerHTML = portraitSvg(ctx.player.look, { disc: true });
  pinLayer.append(token);
  // You stand beside the building you were last in (a fixed distance in pixels, whatever the zoom), or at the station.
  let tokenPos = { x: me.x, y: me.y }, beside = me.beside ? 1 : 0;
  const tokenAt = (s) => { const k = pinK(s); return [tokenPos.x * s - 62 * k * beside, tokenPos.y * s - 8 * k * beside]; };

  /* ---------- landmarks: printed on the map, so they scale with it ---------- */
  const landmarks = LANDMARKS.map((L) => {
    const el = world.querySelector(`.lm[data-lm="${L.id}"]`);
    const q = project(L.lon, L.lat);
    el.addEventListener('click', (e) => { e.stopPropagation(); if (!dragged()) selectLandmark(L); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectLandmark(L); } });
    return { L, el, x: q.x, y: q.y };
  });
  /** The world-unit boxes of each landmark's badge and name, measured once the font has loaded. */
  function landmarkBoxes() {
    return landmarks.map((m) => {
      const t = m.el.querySelector('.lm-name');
      let w = 0;
      try { w = t.getComputedTextLength(); } catch (e) { w = 0; }
      const side = m.L.labelSide || 'right';
      const name = side === 'left' ? [m.x - 32 - w, m.y - 10, m.x - 28, m.y + 10] : side === 'below' ? [m.x - w / 2 - 4, m.y + 28, m.x + w / 2 + 4, m.y + 48] : [m.x + 28, m.y - 10, m.x + 32 + w, m.y + 10];
      return { badge: [m.x - 25, m.y - 25, m.x + 25, m.y + 25], name };
    });
  }
  let lmBoxes = [];

  /* ---------- pins ---------- */
  const pins = [];
  function buildPins() {
    for (const p of pins) p.el.remove();
    pins.length = 0;
    for (const place of ctx.places()) {
      const st = ctx.placeStatus(place);
      const explore = !!place.explore;
      const discs = h('span', { class: 'pin-discs' }, ...place.guides.slice(0, 4).map((g) => h('img', { src: portraitFor(g, 160), alt: '', width: 44, height: 44, title: guideTitle(g) })));
      const label = h('span', { class: 'pin-label' }, h('b', null, place.name), st.short ? h('span', null, st.short) : null);
      const el = h('button', { type: 'button', class: 'pin' + (explore ? ' explore' : '') + (place.guides.length ? ' has-discs' : '') + (st.locked ? ' locked' : '') + (st.complete ? ' complete' : '') + (place.event ? ' event' : '') + (place.capstone ? ' capstone' : ''),
        'aria-label': `${place.name}, ${place.area}. ${st.label}` },
        h('span', { class: 'pin-art', html: ICON[place.art] || ICON.lab }),
        place.guides.length ? discs : null,
        label,
        st.suggested ? h('span', { class: 'pin-star', title: 'Suggested for you' }, '★') : null,
        st.news ? h('span', { class: 'pin-new' }, st.news) : null);
      el.addEventListener('click', (e) => { e.stopPropagation(); select(place); });
      pinLayer.append(el);
      pins.push({ el, place, label, explore, discs: place.guides.length > 0, discEl: place.guides.length ? discs : null });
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
    lmBoxes = landmarkBoxes();
  }

  /* ---------- where the labels go ----------
     Pins keep their size as you zoom, so at some zooms a label would cover the next place. Each label goes below
     its building if there's room, otherwise beside or above it, wherever it covers least. Everything here is in
     screen pixels, measured from the map's top-left corner at scale s. Landmarks count as things not to cover. */
  const pinK = (s) => (s < COMPACT ? 0.8 : clamp(0.75 + s * 0.4, 0.85, 1.15));
  const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  // the size of a pin's building and the offsets of its label, in pin pixels (CSS uses the same numbers)
  const SHAPE = {
    story: { art: [-40, -62, 50, 6], artC: [-48, -70, 50, 6], side: 52, mid: -24, top: -72, below: 8 },
    explore: { art: [-28, -54, 28, 2], artC: [-28, -54, 28, 2], side: 34, mid: -26, top: -60, below: 6 }
  };
  let scaleNow = 1;
  function computeLayout(s) {
    scaleNow = s;
    const k = pinK(s), cpt = s < COMPACT;
    const box = (p, b) => [p.place.x * s + b[0] * k, p.place.y * s + b[1] * k, p.place.x * s + b[2] * k, p.place.y * s + b[3] * k];
    const [mx, my] = tokenAt(s);
    const obstacles = [{ p: null, r: [mx - 25, my - 48, mx + 25, my + 8] }];   // you
    for (const b of lmBoxes) { obstacles.push({ p: null, r: b.badge.map((v) => v * s) }); if (s >= 0.42) obstacles.push({ p: null, r: b.name.map((v) => v * s), soft: true }); }
    for (const r of INSET_TITLES) obstacles.push({ p: null, r: r.map((v) => v * s), soft: true, inside: true });
    for (const p of pins) {
      const sh = SHAPE[p.explore ? 'explore' : 'story'];
      obstacles.push({ p, r: box(p, cpt ? sh.artC : sh.art) });                  // the building and its count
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
      const sh = SHAPE[p.explore ? 'explore' : 'story'];
      const lw = cpt ? p.lwc : p.lw, lh = cpt ? p.lhc : p.lh, top = p.discs && !cpt ? -120 : sh.top, b0 = sh.below, sd = sh.side, mid = sh.mid;
      let best = null;
      const fr = FRAME_RECT[p.place.frame || 'city'];
      for (const [at, b] of [['below', [-lw / 2, b0, lw / 2, b0 + lh]], ['below-left', [30 - lw, b0, 30, b0 + lh]], ['below-right', [-30, b0, lw - 30, b0 + lh]],
        ['below-left2', [10 - lw, b0, 10, b0 + lh]], ['below-right2', [-10, b0, lw - 10, b0 + lh]],
        ['right', [sd, mid - lh / 2, sd + lw, mid + lh / 2]], ['left', [-sd - lw, mid - lh / 2, -sd, mid + lh / 2]], ['above', [-lw / 2, top - lh, lw / 2, top]],
        ['above-left', [30 - lw, top - lh, 30, top]], ['above-right', [-30, top - lh, lw - 30, top]]]) {
        const r = box(p, b);
        // how much of other places this label would cover; the first spot that covers nothing wins
        // Touching another label at all is worst, then covering a building, a face or you, then a landmark's name;
        // a label that hangs out of its inset's card counts against it a little.
        let n = 0;
        for (const o of obstacles) {
          if (o.p === p || !hit(r, o.r)) continue;
          const a = (Math.min(r[2], o.r[2]) - Math.max(r[0], o.r[0])) * (Math.min(r[3], o.r[3]) - Math.max(r[1], o.r[1]));
          n += o.label ? 5000 + 3 * a : o.soft ? 0.25 * a : 1500 + 2 * a;
        }
        if (fr) { const sc = scaleNow; const ins = [Math.max(r[0], fr[0] * sc), Math.max(r[1], fr[1] * sc), Math.min(r[2], fr[2] * sc), Math.min(r[3], fr[3] * sc)]; const inside = Math.max(0, ins[2] - ins[0]) * Math.max(0, ins[3] - ins[1]); n += ((r[2] - r[0]) * (r[3] - r[1]) - inside) * 0.1; }
        if (!best || n < best.n) best = { at, r, n };
        if (!n) break;
      }
      out.set(p, best);
      obstacles.push({ p, r: best.r, label: true });
      cost += best.n;
    }
    return { out, obstacles, cost };
  }
  function layout() {
    const { out, obstacles } = computeLayout(scale);
    for (const p of pins) { const at = out.get(p).at; p.label.className = 'pin-label' + (at === 'below' ? '' : ' at-' + at); }
    ext = extentsOf(obstacles, scale);
    hideCovered(obstacles, scale);
  }
  /** Hide the map's names that a pin, its faces, its label or you would cover at this scale, rather than leave
   *  part of a word showing from under them. */
  function hideCovered(obstacles, s) {
    const rs = obstacles.filter((o, i) => o.p || i === 0).map((o) => [o.r[0] / s, o.r[1] / s, o.r[2] / s, o.r[3] / s]);
    for (const n of names) {
      const under = n.b.some((b) => rs.some((r) => hit(b, r)));
      if (under !== n.under) { n.under = under; n.el.classList.toggle('under', under); }
    }
    // a landmark that a pin covers steps aside the same way, or just its name if only that is covered
    landmarks.forEach((m, i) => {
      const b = lmBoxes[i];
      if (!b) return;
      const badge = rs.some((r) => hit(b.badge, r)), name = badge || rs.some((r) => hit(b.name, r));
      m.el.classList.toggle('under', badge);
      m.el.classList.toggle('name-under', name);
    });
  }
  /** How far the pins reach past the edges of the map, so that panning can always bring them into view. */
  function extentsOf(obstacles, s) {
    let L = 0, R = 0, T = 0, B = 0;
    for (const o of obstacles) if (o.p || !(o.soft || o.inside)) { L = Math.max(L, -o.r[0]); R = Math.max(R, o.r[2] - MAP_W * s); T = Math.max(T, -o.r[1]); B = Math.max(B, o.r[3] - MAP_H * s); }
    return { L: L > 0 ? L + PAD : 0, R: R > 0 ? R + PAD : 0, T: T > 0 ? T + PAD : 0, B: B > 0 ? B + PAD : 0 };
  }
  /** The pixel rectangle that some places (with their labels and faces), and you, cover at scale s. */
  function coverOf(list, s, withYou = false) {
    const { obstacles } = computeLayout(s), set = new Set(list);
    const rs = obstacles.filter((o) => o.p && set.has(o.p.place)).map((o) => o.r);
    if (withYou) rs.push(obstacles[0].r);
    return [Math.min(...rs.map((r) => r[0])), Math.min(...rs.map((r) => r[1])), Math.max(...rs.map((r) => r[2])), Math.max(...rs.map((r) => r[3]))];
  }
  /** The largest scale at which these places, labels and all, fit in the view. */
  function fitScale(list, withYou) {
    const pts = list.map((p) => [p.x, p.y]).concat(withYou ? [[tokenPos.x, tokenPos.y]] : []);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const sx = Math.max(...xs) - Math.min(...xs), sy = Math.max(...ys) - Math.min(...ys);
    const fits = (s) => { const c = coverOf(list, s, withYou); return c[2] - c[0] <= W - 2 * PAD && c[3] - c[1] <= Hh - 2 * PAD; };
    let s = 0.6;
    for (let i = 0; i < 6; i++) {
      const c = coverOf(list, s, withYou), extraX = c[2] - c[0] - sx * s, extraY = c[3] - c[1] - sy * s;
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
    // smaller names show as you zoom in
    world.classList.toggle('z2', scale >= 0.42);
    world.classList.toggle('z3', scale >= 0.8);
    layout();
  }
  function measure() {
    const r = vp.getBoundingClientRect(); W = r.width; Hh = r.height;
    if (!W || !Hh) return;
    const cover = Math.max(W / MAP_W, Hh / MAP_H);
    // the whole map, and every label on it, in view
    wholeFit = 0.6;
    for (let i = 0; i < 5; i++) { const s = clamp(wholeFit, 0.1, cover); const e = extentsOf(computeLayout(s).obstacles, s); wholeFit = Math.min((W - e.L - e.R) / MAP_W, (Hh - e.T - e.B) / MAP_H); }
    wholeFit = Math.min(wholeFit, cover);
    // on a phone the whole map would be too small to use, so you can't zoom out quite that far
    minScale = W < 640 ? Math.min(cover, 0.3) : wholeFit;
    setScale(scale); clampPan(); apply();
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
  /** Fit the view to some places (and you, if asked), labels and all, but no closer than maxS. */
  function fitPlaces(list, maxS = 0.85, withYou = false) {
    if (!list.length) return;
    setScale(Math.min(maxS, list.length + (withYou ? 1 : 0) > 1 ? fitScale(list, withYou) : maxS));
    const c = coverOf(list, scale, withYou);
    tx = W / 2 - (c[0] + c[2]) / 2; ty = Hh / 2 - (c[1] + c[3]) / 2; clampPan(); apply();
  }
  /** Glide the view so that world point (x, y) is in the middle, at scale s (or jump, with reduced motion). */
  let flight = 0;
  function flyTo(x, y, s) {
    cancelAnimationFrame(flight);
    const s0 = scale, s1 = clamp(s, minScale, MAX_SCALE), c0 = { x: (W / 2 - tx) / scale, y: (Hh / 2 - ty) / scale };
    const t0 = performance.now(), dur = reducedMotion() ? 0 : 650;
    const step = (now) => {
      const t = dur ? Math.min(1, (now - t0) / dur) : 1, e = easeOut(t);
      setScale(s0 * Math.pow(s1 / s0, e));
      tx = W / 2 - (c0.x + (x - c0.x) * e) * scale; ty = Hh / 2 - (c0.y + (y - c0.y) * e) * scale; clampPan(); apply();
      if (t < 1) flight = requestAnimationFrame(step);
    };
    flight = requestAnimationFrame(step);
  }
  const placeOf = (id) => ctx.places().find((x) => x.id === id);
  const pinOf = (id) => { const p = pins.find((q) => q.place.id === id); return p ? p.el : null; };
  /** A place's pin, with its faces and label, is in full view (and big enough to see its faces). */
  function pinShown(id, clear) {
    const el = pinOf(id); if (!el || scale < COMPACT) return false;
    const v = vp.getBoundingClientRect(), a = area(clear);
    return [...el.children].every((c) => { const r = c.getBoundingClientRect(); return !r.width || (r.left >= v.left + a.l + 8 && r.right <= v.left + a.r - 8 && r.top >= v.top + a.t + 8 && r.bottom <= v.top + a.b - 8); });
  }
  /** The part of the view not covered by something laid over it (the tour's box): clear says how many pixels each
   *  side loses. */
  const area = (clear = {}) => ({ l: clear.left || 0, t: clear.top || 0, r: W - (clear.right || 0), b: Hh - (clear.bottom || 0) });
  /** Glide so that world point (x, y) shows in the middle of that part of the view, at scale s. */
  function flyInto(x, y, s, clear) {
    const a = area(clear), s1 = clamp(s, minScale, MAX_SCALE);
    flyTo(x + (W / 2 - (a.l + a.r) / 2) / s1, y + (Hh / 2 - (a.t + a.b) / 2) / s1, s1);
  }
  /** One of the map's boxes (the insets), with its title, in screen pixels. */
  function frameRect(id) {
    const f = FRAMES[id], v = vp.getBoundingClientRect();
    if (!f) return null;
    const x0 = f.x - 14, y0 = f.y - 66, x1 = f.x + f.w + 14, y1 = f.y + f.h + 14;
    return { left: v.left + tx + x0 * scale, top: v.top + ty + y0 * scale, width: (x1 - x0) * scale, height: (y1 - y0) * scale };
  }

  function zoomAt(f, cx = W / 2, cy = Hh / 2) {
    const mx = (cx - tx) / scale, my = (cy - ty) / scale;
    setScale(scale * f); tx = cx - mx * scale; ty = cy - my * scale; clampPan(); apply();
  }
  /** The places the map opens on: everywhere except the far ones and those at the edges, and you. */
  const openingPlaces = () => ctx.places().filter((p) => !p.far && p.opening !== false);
  // for tools/ and tests: the label layout as computed, to compare with what the browser drew
  vp.layoutForTests = () => { const { out } = computeLayout(scale); return pins.map((p) => ({ name: p.place.name, at: out.get(p).at, r: out.get(p).r.map((v, i) => Math.round(v + (i % 2 ? ty : tx))), n: Math.round(out.get(p).n) })); };
  vp.viewForTests = () => ({ scale, tx, ty, W, H: Hh, wholeFit, minScale });
  vp.scaleForTests = (s) => { setScale(s); clampPan(); apply(); return scale; };
  const ro = new ResizeObserver(() => measure());
  ro.observe(vp);

  /* ---------- dragging, wheel, pinch, keys ---------- */
  const ptrs = new Map(); let drag = null, moved = false, pinch = null, movedAt = 0;
  const dragged = () => performance.now() - movedAt < 250;
  vp.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.pin, .map-card')) return;
    cancelAnimationFrame(flight);
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = false;
    if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, tx, ty, id: e.pointerId, captured: false };
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: scale }; drag = null; vp.setPointerCapture(e.pointerId); }
  });
  vp.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], r = vp.getBoundingClientRect();
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt((pinch.s * d / pinch.d) / scale, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      moved = true; movedAt = performance.now(); return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) {
      moved = true; movedAt = performance.now();
      // capture only once it is a drag, so that a tap on a landmark still reaches it
      if (!drag.captured) { try { vp.setPointerCapture(drag.id); } catch (err) { /* the pointer may already be gone */ } drag.captured = true; }
    }
    if (moved) { tx = drag.tx + dx; ty = drag.ty + dy; clampPan(); apply(); }
  });
  const up = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) { drag = null; if (!moved && !e.target.closest('.pin, .map-card, .lm')) closeCard(); } };
  vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up);
  vp.addEventListener('wheel', (e) => { e.preventDefault(); cancelAnimationFrame(flight); const r = vp.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  vp.addEventListener('keydown', (e) => {
    const step = 80;
    if (e.target !== vp) return;
    if (e.key === 'ArrowLeft') { tx += step; } else if (e.key === 'ArrowRight') { tx -= step; } else if (e.key === 'ArrowUp') { ty += step; } else if (e.key === 'ArrowDown') { ty -= step; }
    else if (e.key === '+' || e.key === '=') { zoomAt(1.2); return; } else if (e.key === '-') { zoomAt(1 / 1.2); return; } else return;
    e.preventDefault(); clampPan(); apply();
  });
  // a landmark or pin that gets the keyboard's focus is brought into view
  vp.addEventListener('focusin', (e) => {
    const lm = e.target.closest && e.target.closest('.lm');
    if (!lm) return;
    const m = landmarks.find((x) => x.el === lm);
    const sx = tx + m.x * scale, sy = ty + m.y * scale;
    if (sx < 60 || sx > W - 60 || sy < 60 || sy > Hh - 60) { tx += W / 2 - sx; ty += Hh / 2 - sy; clampPan(); apply(); }
  });
  zoomIn.addEventListener('click', () => zoomAt(1.25));
  zoomOut.addEventListener('click', () => zoomAt(1 / 1.25));
  home.addEventListener('click', () => {
    if (W < 640) fitPlaces(ctx.places().filter((p) => !p.far), 0.85, true);
    else { setScale(wholeFit); clampPan(); apply(); }
  });

  /* ---------- the place card ---------- */
  const STEP_STATE = { done: 'done', ready: 'ready now', later: 'later in the case' };
  let selected = null;
  function clearSel() { for (const p of pins) p.el.classList.remove('sel'); for (const m of landmarks) m.el.classList.remove('sel'); }
  function select(place) {
    selected = place; sfx('click');
    clearSel();
    for (const p of pins) p.el.classList.toggle('sel', p.place === place);
    const st = ctx.placeStatus(place);
    card.innerHTML = '';
    card.setAttribute('aria-label', place.name);
    const people = h('ul', { class: 'card-people' }, ...place.guides.map((g) => {
      const gs = ctx.guideStatus(g);
      return h('li', null, h('img', { src: portraitFor(g, 160), alt: '', width: 52, height: 52 }), h('span', null, h('b', null, guideTitle(g)), h('span', { class: 'small muted' }, gs)));
    }));
    // during the tour, only the place it is going to can be entered (ctx.canEnter gives the reason for the others)
    const held = !st.locked && ctx.canEnter ? ctx.canEnter(place) : true;
    const go = h('button', { class: 'btn', type: 'button', disabled: st.locked || held !== true ? true : null }, st.locked ? 'Not open yet' : held !== true ? 'Not yet' : (st.here ? 'Go back in' : 'Go there'));
    go.addEventListener('click', () => travel(place));
    put(card, h('button', { class: 'modal-x', type: 'button', 'aria-label': 'Close', onclick: closeCard }, '×'),
      h('p', { class: 'eyebrow' }, place.area), h('h2', null, place.name), h('p', null, place.blurb),
      place.guides.length ? people : null,
      place.explore ? h('p', { class: 'note explore' }, 'A place to explore, with people to talk to, things to find out and activities to try.' +
        (st.caseSteps.length === 1 ? ' One of the cases comes here too.' : st.caseSteps.length > 1 ? ' Some of the cases come here too.' : '')) : null,
      st.caseSteps.length ? h('ul', { class: 'card-steps' }, ...st.caseSteps.map((c) => h('li', { class: c.state },
        h('i', { class: 'case-dot', style: `background:${c.colour}`, 'aria-hidden': 'true' }),
        h('span', null, h('b', null, c.title), h('span', { class: 'small muted' }, `${c.caseTitle} · ${STEP_STATE[c.state]}`))))) : null,
      st.locked ? h('p', { class: 'note' }, st.lockText) : null,
      held !== true ? h('p', { class: 'note tour-held' }, held) : null,
      st.visitNote ? h('p', { class: 'note' }, st.visitNote) : null,
      st.caseNote && !place.explore ? h('p', { class: 'note career' }, st.caseNote) : null,
      h('p', { class: 'card-go' }, go, h('span', { class: 'small muted' }, st.label)));
    card.hidden = false;
    go.focus({ preventScroll: true });
    if (ctx.onSelect) ctx.onSelect(place);
  }
  function selectLandmark(L) {
    selected = L; sfx('click');
    clearSel();
    const m = landmarks.find((x) => x.L === L);
    m.el.classList.add('sel');
    card.innerHTML = '';
    card.setAttribute('aria-label', L.name);
    const ok = h('button', { class: 'btn ghost', type: 'button', onclick: () => { closeCard(); m.el.focus({ preventScroll: true }); } }, 'Back to the map');
    put(card, h('button', { class: 'modal-x', type: 'button', 'aria-label': 'Close', onclick: closeCard }, '×'),
      h('p', { class: 'eyebrow' }, 'Landmark'), h('h2', null, L.name), ...L.lines.map((t) => h('p', null, t)), h('p', { class: 'card-go' }, ok));
    card.hidden = false;
    ok.focus({ preventScroll: true });
  }
  function closeCard() { const was = selected; card.hidden = true; selected = null; clearSel(); if (was && ctx.onSelect) ctx.onSelect(null); }
  card.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeCard(); vp.focus(); } });

  /* ---------- travelling ---------- */
  let travelling = false;
  function travel(place) {
    if (travelling) return;
    travelling = true; cancelAnimationFrame(flight); card.hidden = true; selected = null; clearSel(); sfx('bike');
    const from = { ...tokenPos }, to = { x: place.x, y: place.y }, b0 = beside;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const dur = reducedMotion() ? 1 : clamp(dist * 0.9, 500, 1600);
    const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - Math.min(180, dist * 0.25) };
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

  /* Open on every place that isn't far away, and on you, with every label in view. If that would make the map too
     small to read (a narrow window or a phone), open on the places in your part of the map, or on the three
     nearest to you. */
  function openingView() {
    const all = openingPlaces();
    if (W >= 900) { fitPlaces(all, 0.85, true); if (scale >= 0.4) return; }
    const mine = all.filter((p) => (p.frame || 'city') === (me.frame || 'city'));
    if (W >= 600) { fitPlaces(mine, 0.85, true); if (scale >= 0.3) return; }
    const d = (p) => Math.hypot(p.x - tokenPos.x, p.y - tokenPos.y);
    fitPlaces(mine.slice().sort((a, b) => d(a) - d(b)).slice(0, 3), 0.7, true);
  }
  measure();
  buildPins();
  openingView();
  // the landmarks' names are measured in the real font, which may still be loading
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { measurePins(); layout(); clampPan(); apply(); });
  if (ctx.focusPlace) { const p = ctx.places().find((x) => x.id === ctx.focusPlace); if (p) setTimeout(() => select(p), 300); }
  vp.focus({ preventScroll: true });

  return {
    refresh: buildPins,
    select: (id) => { const p = ctx.places().find((x) => x.id === id); if (p) { centreOn(p.x, p.y); select(p); } },
    landmark: (id) => { const L = landmarkById[id]; if (L) selectLandmark(L); },
    closeCard: () => { if (!card.hidden) closeCard(); },
    // for the tour: bring a place (big enough to see its faces) or one of the boxes into view, and find them on screen
    // clear: the pixels on each side covered by the tour's box, which the place or box should keep out of
    show: (id, { ifHidden = false, clear } = {}) => {
      const p = placeOf(id); if (!p || (ifHidden && pinShown(id, clear))) return;
      if (!card.hidden) closeCard();
      // big enough to show its faces, and a little above the middle, so that they are in view too
      const s1 = Math.max(scale, 0.62);
      flyInto(p.x, p.y - 35 / s1, s1, clear);
    },
    showFrame: (id, { clear } = {}) => {
      const f = FRAMES[id]; if (!f) return;
      if (!card.hidden) closeCard();
      const a = area(clear);
      flyInto(f.x + f.w / 2, f.y + (f.h - 66) / 2, Math.min((a.r - a.l - 40) / (f.w + 28), (a.b - a.t - 40) / (f.h + 80)), clear);
    },
    frameRect,
    pinEl: pinOf,
    destroy() { cancelAnimationFrame(flight); ro.disconnect(); container.innerHTML = ''; }
  };
}
