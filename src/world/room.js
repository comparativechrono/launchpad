/* A place you can walk about in: the room engine.
   The room's floor, walls and wall decorations are one SVG image; every piece of furniture, every wall that you can
   walk behind and every person is a sprite of its own, placed with a CSS transform and stacked by where it stands
   (a sprite further down the screen is in front). The camera follows the player.
   Controls: arrow keys or WASD to walk, a click or tap on the floor to walk there (the route is found with A*),
   a click or tap on a person or thing to go and talk to it, E or Enter to talk to whatever is next to you, and Tab to
   move between the people and things in the room. */
import { h, clamp, dist, reducedMotion } from '../core/util.js';
import { furniture, wallSprite, roomBackground, extraSvg } from './art.js';
import { fullSvg } from '../avatar/avatar.js';
import { GUIDE_LOOKS, EXTRA_PALETTE } from '../avatar/npcs.js';
import { sfx } from '../core/audio.js';
import { modalOpen } from '../ui/modal.js';

/** A binary heap of [priority, x, y], lowest priority first: the open set of the route search. */
class Heap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  push(p, x, y) {
    const a = this.a; a.push([p, x, y]);
    let i = a.length - 1;
    while (i > 0) { const j = (i - 1) >> 1; if (a[j][0] <= a[i][0]) break; [a[i], a[j]] = [a[j], a[i]]; i = j; }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last; let i = 0;
      for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (r < a.length && a[r][0] < a[m][0]) m = r; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; }
    }
    return top;
  }
}

const SPR_W = 64, SPR_H = 96;          // a person, in world units
const R_PLAYER = 13, CELL = 16, SPEED = 230; // speed in world units per second
const TALK_RANGE = 78, LOOK_RANGE = 70;
// what the prompt says by a door: "Into the glasshouses" as it is, "The lift" as "Go to the lift"
const exitPrompt = (l = 'the door') => /^(Into|Out|Back|Across|Up|Down|Through|Onto|Over)\b/.test(l) ? l : 'Go to ' + l.replace(/^To /, '').replace(/^The /, 'the ');

export function mountRoom(container, room, ctx) {
  const vp = h('div', { class: 'room-vp', tabindex: '-1' });
  const world = h('div', { class: 'room-world', style: { width: room.w + 'px', height: room.h + 'px' } });
  world.innerHTML = roomBackground(room);
  vp.append(world);
  const prompt = h('button', { class: 'room-prompt', type: 'button', hidden: true });
  const hint = h('p', { class: 'room-hint', 'aria-hidden': 'true' });
  container.append(vp, prompt, hint);

  /* ---------- sprites ---------- */
  const sprites = [];
  const blocks = [];   // collision rectangles {x, y, w, h}
  function addSprite(el, x, y, z) { el.style.transform = `translate3d(${x}px, ${y}px, 0)`; el.style.zIndex = String(Math.round(z)); world.append(el); sprites.push(el); return el; }
  const decks = [];     // places you can stand over water: punts, boardwalks, bridges {x, y, w, h}
  for (const it of room.furniture || []) {
    const f = furniture(it);
    const el = h('div', { class: 'spr furn' + (it.flip ? ' flip' : '') + (it.cls ? ' ' + it.cls : ''), 'aria-hidden': 'true' });
    el.innerHTML = `<svg viewBox="0 ${-f.A} ${f.w} ${f.d + f.H + f.A}" width="${f.w}" height="${f.d + f.H + f.A}">${f.svg}</svg>`;
    // a deck is drawn just under anyone standing on it, and over the decks further up the screen
    addSprite(el, it.x, it.y - f.H - f.A, it.deck ? it.y : f.flat ? 1 : it.y + f.d);
    if (it.deck) { decks.push({ x: it.x + 4, y: it.y + 2, w: f.w - 8, h: f.d - 2 }); continue; }
    if (f.solid !== false && !f.flat) {
      const fx = f.foot ? f.foot.x : (it.inset || 4), fw = f.foot ? f.foot.w : f.w - 2 * (it.inset || 4);   // foot: only part of it is in the way
      blocks.push({ x: it.x + fx, y: it.y + 4, w: fw, h: f.d + (it.extraDepth || 0) - 2 });
    }
  }
  for (const wl of room.walls || []) {
    const f = wallSprite(wl, room);
    const el = h('div', { class: 'spr wall', 'aria-hidden': 'true' });
    el.innerHTML = `<svg viewBox="0 ${-f.A} ${f.w} ${f.d + f.H + f.A}" width="${f.w}" height="${f.d + f.H + f.A}">${f.svg}</svg>`;
    addSprite(el, wl.x, wl.y - f.H - f.A, wl.y + wl.h);
    blocks.push({ x: wl.x, y: wl.y, w: wl.w, h: wl.h });
  }

  for (const b of room.blocks || []) blocks.push(b);   // places you can't walk that have nothing drawn on them: a cricket square
  // painted areas can be in the way too: a flower bed, a pond. Water can be crossed only on a deck: a punt, a
  // bridge or a boardwalk.
  const water = [];
  for (const z of room.zones || []) {
    if (z.kind === 'water' && !z.wade) water.push(z);
    else if (z.kind === 'bridge' || z.kind === 'boardwalk' || z.deck) decks.push(z);
    else if (z.solid) blocks.push({ x: z.x, y: z.y, w: z.w, h: z.h });
  }
  for (const d of room.decks || []) decks.push(d);
  const onDeck = (x, y) => decks.some((d) => x >= d.x && x <= d.x + d.w && y >= d.y && y <= d.y + d.h);
  const inWater = (x, y, r) => water.some((z) => x + r * 0.4 > z.x && x - r * 0.4 < z.x + z.w && y + 3 > z.y && y - 3 < z.y + z.h);

  /* ---------- the walkable area and routes ---------- */
  const side = room.outdoor ? 6 : 22, top = (room.wallH ?? 150) + 8, bottom = room.h - 22;
  const sideExits = (room.exits || []).filter((e) => e.side === 'left' || e.side === 'right');
  const solidAt = (x, y, r = R_PLAYER) => {
    if (x < side + r || x > room.w - side - r || y < top + r * 0.4 || y > bottom - 2) {
      const inExit = (room.exits || []).some((e) => !e.side && y > bottom - 30 && Math.abs(x - e.x) < e.w / 2 - 6);
      const inSide = sideExits.some((e) => Math.abs(y - e.y) < e.h / 2 - 6 && (e.side === 'left' ? x < side + r + 30 : x > room.w - side - r - 30));
      const okY = y >= top + r * 0.4 && y <= bottom - 2;
      if (!(inExit && y <= room.h + 10 && x >= side + r && x <= room.w - side - r) && !(inSide && okY && x >= 2 && x <= room.w - 2)) return true;
    }
    for (const b of blocks) if (x + r > b.x && x - r < b.x + b.w && y + r * 0.5 > b.y && y - r * 0.5 < b.y + b.h) return true;
    if (water.length && inWater(x, y, r) && !onDeck(x, y)) return true;
    return false;
  };
  const GW = Math.ceil(room.w / CELL), GH = Math.ceil(room.h / CELL);
  const grid = new Uint8Array(GW * GH);
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) grid[gy * GW + gx] = solidAt(gx * CELL + CELL / 2, gy * CELL + CELL / 2) ? 1 : 0;
  const free = (gx, gy) => gx >= 0 && gy >= 0 && gx < GW && gy < GH && !grid[gy * GW + gx];
  function nearestFree(x, y) {
    let gx = Math.floor(x / CELL), gy = Math.floor(y / CELL);
    if (free(gx, gy)) return [gx, gy];
    for (let rad = 1; rad < 30; rad++) for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== rad) continue;
      if (free(gx + dx, gy + dy)) return [gx + dx, gy + dy];
    }
    return null;
  }
  function lineFree(ax, ay, bx, by) {
    const n = Math.ceil(dist(ax, ay, bx, by) / (CELL / 2));
    for (let i = 1; i <= n; i++) { const t = i / n; if (solidAt(ax + (bx - ax) * t, ay + (by - ay) * t)) return false; }
    return true;
  }
  function route(ax, ay, bx, by) {
    const s = nearestFree(ax, ay), g = nearestFree(bx, by);
    if (!s || !g) return null;
    const key = (x, y) => y * GW + x;
    const open = new Heap(), came = new Map(), cost = new Map([[key(s[0], s[1]), 0]]), closed = new Set();
    open.push(0, s[0], s[1]);
    const H = (x, y) => Math.hypot(x - g[0], y - g[1]);
    let found = false, guard = 0;
    while (open.size && guard++ < 60000) {
      const [, x, y] = open.pop();
      const kk = key(x, y);
      if (closed.has(kk)) continue;
      closed.add(kk);
      if (x === g[0] && y === g[1]) { found = true; break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!free(nx, ny) || (dx && dy && (!free(x + dx, y) || !free(x, y + dy)))) continue;
        const c = cost.get(key(x, y)) + (dx && dy ? 1.414 : 1), k = key(nx, ny);
        if (!cost.has(k) || c < cost.get(k)) { cost.set(k, c); came.set(k, [x, y]); open.push(c + H(nx, ny), nx, ny); }
      }
    }
    if (!found) return null;
    const pts = []; let cur = g;
    while (cur) { pts.push([cur[0] * CELL + CELL / 2, cur[1] * CELL + CELL / 2]); cur = came.get(key(cur[0], cur[1])); }
    pts.reverse(); pts[pts.length - 1] = solidAt(bx, by) ? pts[pts.length - 1] : [bx, by];
    // string-pulling: keep only the corners we need
    const out = [[ax, ay]];
    let i = 0;
    while (i < pts.length - 1) {
      let j = pts.length - 1;
      while (j > i + 1 && !lineFree(out[out.length - 1][0], out[out.length - 1][1], pts[j][0], pts[j][1])) j--;
      out.push(pts[j]); i = j;
    }
    return out.slice(1);
  }

  /* ---------- people ---------- */
  const actors = [];
  const label = (txt) => h('span', { class: 'tag' }, txt);
  function makeActor(def, isPlayer) {
    let svg, name, aria;
    if (isPlayer) { svg = fullSvg(ctx.player.look, { label: 'You' }); name = ctx.player.name; }
    else if (def.guide) { svg = fullSvg(GUIDE_LOOKS[def.guide], { gloves: !!def.gloves }); name = ctx.guideTitle(def.guide); aria = def.companion ? null : `${name}. Press Enter to go and talk.`; }
    else { const col = EXTRA_PALETTE[(def.colour ?? actors.length) % EXTRA_PALETTE.length]; svg = extraSvg(col, !!def.coat, def.hair || '#44546f', def.seed || actors.length + 3, def.hairStyle); name = def.label || ''; aria = def.lines ? `${name}. Press Enter to go and talk.` : null; }
    const el = h('div', { class: 'spr actor' + (isPlayer ? ' player' : '') + (def && def.guide ? ' guide' : '') + (def && !def.guide && !isPlayer ? ' extra' : '') + (def && def.companion ? ' companion' : '') });
    el.innerHTML = '<div class="shadow"></div><div class="body">' + svg + '</div>';
    const bubble = h('span', { class: 'bubble', hidden: true, 'aria-hidden': 'true' });
    el.append(bubble);
    if (name && !isPlayer) el.append(label(name));
    let btn = null;
    if (aria) {
      btn = h('button', { class: 'spr-btn', type: 'button', 'aria-label': aria });
      el.append(btn);
    }
    const start = isPlayer ? (room.spawnAt || room.spawn || [room.w / 2, room.h - 60]) : def.path[0];
    const a = { el, def, isPlayer, x: start[0], y: start[1], tx: null, path: [], wi: 0, wait: (def && def.pauseFirst) || 600 + Math.random() * 1600, facing: 1, moving: false, btn, bubble, blinkAt: performance.now() + 1500 + Math.random() * 3000 };
    if (isPlayer) { const f = nearestFree(a.x, a.y); if (f && solidAt(a.x, a.y)) { a.x = f[0] * CELL + CELL / 2; a.y = f[1] * CELL + CELL / 2; } }
    world.append(el); actors.push(a);
    if (btn) btn.addEventListener('click', (e) => { e.stopPropagation(); goTalk(a); });
    return a;
  }
  for (const p of room.people || []) makeActor(p, false);
  const me = makeActor(null, true);
  // someone walking round with you (the medical student, on the tour) starts at your side
  let companion = null;
  if (ctx.companion) {
    const spot = [[-58, 6], [58, 6], [0, 46], [-46, -30], [46, -30], [-90, 0], [90, 0]].map(([dx, dy]) => [me.x + dx, me.y + dy]).find(([x, y]) => !solidAt(x, y)) || [me.x, me.y];
    companion = makeActor({ guide: ctx.companion, companion: true, path: [spot] }, false);
    companion.facing = me.x < companion.x ? -1 : 1;
  }

  const objects = (room.objects || []).map((o) => {
    const el = h('div', { class: 'spr obj' });
    const btn = h('button', { class: 'spr-btn obj-btn', type: 'button', 'aria-label': o.label + '. Press Enter to look.' });
    const bubble = h('span', { class: 'bubble', hidden: true, 'aria-hidden': 'true' });
    el.append(bubble, h('span', { class: 'tag' }, o.label), btn);
    el.style.transform = `translate3d(${o.x}px, ${o.y}px, 0)`;
    el.style.zIndex = '9000';
    world.append(el);
    const t = { kind: 'object', o, el, x: o.x, y: o.y, bubble, btn };
    btn.addEventListener('click', (e) => { e.stopPropagation(); goTo(t); });
    return t;
  });
  for (const e of sideExits) {   // an opening in a side wall, with a sign, so you can see where it leads
    const el = h('div', { class: 'spr side-exit ' + e.side, 'aria-hidden': 'true' }, h('span', { class: 'tag' }, (e.side === 'left' ? '← ' : '') + (e.label || 'Way out') + (e.side === 'right' ? ' →' : '')));
    el.style.transform = `translate3d(${e.side === 'left' ? 8 : room.w - 8}px, ${e.y - 40}px, 0)`; el.style.zIndex = '8999';
    world.append(el);
  }
  const backDoors = (room.exits || []).filter((e) => e.side === 'back').map((e) => {
    const el = h('div', { class: 'spr obj door' });
    const btn = h('button', { class: 'spr-btn obj-btn', type: 'button', 'aria-label': (e.label || 'Door') + '. Press Enter to go through.' });
    el.append(h('span', { class: 'tag' }, e.label || 'Door'), btn);
    const y = (room.wallH ?? 150) + 6;
    el.style.transform = `translate3d(${e.x}px, ${y}px, 0)`; el.style.zIndex = '9000';
    world.append(el);
    const t = { kind: 'exit', e, el, x: e.x, y: y + 18, btn };
    btn.addEventListener('click', (ev) => { ev.stopPropagation(); goTo(t); });
    return t;
  });

  /* ---------- input ---------- */
  const keys = {};
  let pendingTarget = null, alive = true, paused = false, last = 0, stepAcc = 0;
  const typing = (e) => { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); };
  const onKey = (e) => {
    if (typing(e) || modalOpen() || ctx.busy()) return;
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
      if (e.target.closest && e.target.closest('.hud, .dlg, .room-bar')) return;
      keys[k] = true; e.preventDefault(); me.path = []; pendingTarget = null;
    }
    if ((k === 'e' || (k === 'enter' && (e.target === document.body || e.target === vp))) && near) { e.preventDefault(); interact(near); }
  };
  const onUp = (e) => { keys[e.key.toLowerCase()] = false; };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onUp);
  const blur = () => { for (const k in keys) keys[k] = false; };
  window.addEventListener('blur', blur);

  vp.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.spr-btn') || ctx.busy() || modalOpen()) return;
    const p = toWorld(e.clientX, e.clientY);
    walkTo(p.x, p.y, null);
    showClick(p.x, p.y);
  });
  function showClick(x, y) {
    const m = h('div', { class: 'click-mark' });
    m.style.transform = `translate3d(${x}px, ${y}px, 0)`; world.append(m);
    setTimeout(() => m.remove(), 500);
  }
  function walkTo(x, y, target) {
    const path = route(me.x, me.y, x, y);
    if (!path) return false;
    me.path = path; pendingTarget = target; return true;
  }
  function standPoint(t) {
    // a free spot next to the person or thing, on the side nearest the player
    const tx = t.x, ty = t.y + (t.kind === 'object' ? 34 : 10);
    const cands = [[0, 44], [-52, 14], [52, 14], [0, 60], [-48, 40], [48, 40], [-70, 0], [70, 0], [0, -40]]
      .map(([dx, dy]) => [tx + dx, ty + dy]).filter(([x, y]) => !solidAt(x, y))
      .sort((a, b) => dist(a[0], a[1], me.x, me.y) - dist(b[0], b[1], me.x, me.y));
    return cands[0] || [tx, ty + 40];
  }
  function goTo(t) {
    if (ctx.busy() || modalOpen()) return;
    const d = dist(me.x, me.y, t.x, t.y + (t.kind === 'object' ? 30 : 0));
    if (d < (t.kind === 'object' || t.kind === 'exit' ? LOOK_RANGE + 10 : TALK_RANGE)) { interact(t); return; }
    const [x, y] = standPoint(t);
    if (!walkTo(x, y, t)) interact(t);
  }
  function goTalk(a) { goTo({ kind: a.def.guide ? 'guide' : 'extra', a, x: a.x, y: a.y }); }

  function interact(t) {
    pendingTarget = null; me.path = [];
    blur();
    if (t.kind === 'guide' || t.kind === 'extra') {
      const a = t.a || t;
      a.talking = true; a.path = []; a.moving = false;
      a.facing = me.x < a.x ? -1 : 1; me.facing = a.x < me.x ? -1 : 1;
      sfx('open');
      ctx.onTalk(a.def, () => { a.talking = false; a.wait = 1500; });
    } else if (t.kind === 'object') { sfx('open'); ctx.onObject(t.o); }
    else if (t.kind === 'exit') { sfx('door'); ctx.onExit(t.e); }
  }

  /* ---------- camera ---------- */
  let scale = 1, camX = me.x, camY = me.y, W = 0, Hh = 0;
  function measure() {
    const r = vp.getBoundingClientRect(); W = r.width; Hh = r.height;
    scale = W < 640 ? clamp(Math.min(W / 560, Hh / 520), 0.55, 1) : clamp(Math.min(W / 1040, Hh / 700), 0.6, 1.3);
    if (room.zoom) scale *= room.zoom;
  }
  const ro = new ResizeObserver(measure); ro.observe(vp); measure();
  function toWorld(cx, cy) {
    const r = vp.getBoundingClientRect();
    const ox = W / 2 - camX * scale, oy = Hh / 2 - camY * scale;
    return { x: (cx - r.left - ox) / scale, y: (cy - r.top - oy) / scale };
  }
  let alsoShow = null;   // a point the tour is pointing at, kept in view along with you
  function placeCamera(dt, snap) {
    const viewW = W / scale, viewH = Hh / scale;
    let tx = me.x, ty = me.y - 110; // keep more of the room above you in view: that's where the walls and benches are
    if (alsoShow) { tx = (me.x + alsoShow[0]) / 2; ty = (me.y + alsoShow[1]) / 2 - 40; }
    tx = room.w <= viewW ? room.w / 2 : clamp(tx, viewW / 2, room.w - viewW / 2);
    ty = room.h <= viewH ? room.h / 2 : clamp(ty, viewH / 2, room.h - viewH / 2);
    const k = snap || reducedMotion() ? 1 : 1 - Math.pow(0.0015, dt);
    camX += (tx - camX) * k; camY += (ty - camY) * k;
    world.style.transform = `translate3d(${(W / 2 - camX * scale).toFixed(2)}px, ${(Hh / 2 - camY * scale).toFixed(2)}px, 0) scale(${scale})`;
  }

  /* ---------- the loop ---------- */
  let near = null;
  function moveActor(a, dx, dy, dt, speed) {
    const len = Math.hypot(dx, dy); if (!len) return false;
    const step = speed * dt, nx = a.x + (dx / len) * step, ny = a.y + (dy / len) * step;
    let moved = false;
    const stuck = solidAt(a.x, a.y);
    if (stuck || !solidAt(nx, a.y)) { a.x = nx; moved = true; }
    if (stuck || !solidAt(a.x, ny)) { a.y = ny; moved = true; }
    if (Math.abs(dx) > 0.2) a.facing = dx > 0 ? 1 : -1;
    return moved;
  }
  function followPath(a, dt, speed) {
    if (!a.path.length) return false;
    const [px, py] = a.path[0];
    const d = dist(a.x, a.y, px, py);
    if (d < 4) { a.path.shift(); return a.path.length > 0; }
    const step = speed * dt;
    if (step >= d) { a.facing = px > a.x ? 1 : (px < a.x ? -1 : a.facing); a.x = px; a.y = py; a.path.shift(); return true; }
    const dx = (px - a.x) / d, dy = (py - a.y) / d;
    a.x += dx * step; a.y += dy * step;
    if (Math.abs(dx) > 0.2) a.facing = dx > 0 ? 1 : -1;
    return true;
  }
  /** A companion keeps a step behind you: she heads for a spot beside you whenever you get more than a few steps
   *  away, finding her own way round the furniture, and stops when she is close. */
  function follow(a, dt) {
    const d = dist(a.x, a.y, me.x, me.y);
    if (d < 64 && !me.moving) { a.path = []; a.facing = me.x < a.x ? -1 : 1; return; }
    const gx = me.x - (me.facing || 1) * 50, gy = me.y + 4;
    if (d > 74 && (!a.path.length || dist(a.goal[0], a.goal[1], gx, gy) > 36)) {
      a.goal = [gx, gy];
      a.path = route(a.x, a.y, gx, gy) || [];
      if (!a.path.length && d > 420) { const f = nearestFree(gx, gy); if (f) { a.x = f[0] * CELL + CELL / 2; a.y = f[1] * CELL + CELL / 2; } }
    }
    if (a.path.length) a.moving = followPath(a, dt, d > 160 ? SPEED * 1.15 : SPEED * 0.92);
    if (dist(a.x, a.y, me.x, me.y) < 56) a.path = [];
  }
  function draw(a, now) {
    a.el.style.transform = `translate3d(${(a.x - SPR_W / 2).toFixed(1)}px, ${(a.y - SPR_H).toFixed(1)}px, 0)`;
    a.el.style.zIndex = String(Math.round(a.y) + (a.def && a.def.aboard ? 60 : 1));   // someone in a punt is drawn in front of it
    a.el.classList.toggle('walking', a.moving && !reducedMotion());
    a.el.classList.toggle('left', a.facing < 0);
    if (now > a.blinkAt) { a.el.classList.add('blink'); if (now > a.blinkAt + 140) { a.el.classList.remove('blink'); a.blinkAt = now + 2500 + Math.random() * 3500; } }
  }
  function updateIndicators() {
    for (const a of actors) {
      if (a.isPlayer || a.def.companion) continue;
      const s = ctx.indicator(a.def.guide ? { kind: 'guide', id: a.def.guide } : { kind: 'extra', def: a.def });
      a.bubble.hidden = !s; a.bubble.textContent = s || ''; a.bubble.className = 'bubble ' + (s === '!' ? 'new' : s === '✓' ? 'done' : 'chat');
    }
    for (const t of objects) {
      const s = ctx.indicator({ kind: 'object', o: t.o });
      t.bubble.hidden = !s; t.bubble.textContent = s || ''; t.bubble.className = 'bubble ' + (s === '!' ? 'new' : 'look');
    }
  }
  updateIndicators();

  function frame(now) {
    if (!alive) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
    paused = modalOpen() || ctx.busy();
    // the player
    me.moving = false;
    if (!paused) {
      let dx = 0, dy = 0;
      if (keys.arrowleft || keys.a) dx -= 1; if (keys.arrowright || keys.d) dx += 1;
      if (keys.arrowup || keys.w) dy -= 1; if (keys.arrowdown || keys.s) dy += 1;
      if (dx || dy) me.moving = moveActor(me, dx, dy, dt, SPEED);
      else if (me.path.length) {
        me.moving = followPath(me, dt, SPEED);
        if (!me.path.length && pendingTarget) { const t = pendingTarget; pendingTarget = null; interact(t); }
      }
      if (me.moving) { stepAcc += dt; if (stepAcc > 0.3) { stepAcc = 0; sfx('step'); } }
      // leaving by a door in the near wall
      for (const e of room.exits || []) if (!e.side && me.y > room.h - 26 && Math.abs(me.x - e.x) < e.w / 2) { sfx('door'); ctx.onExit(e); return; }
      for (const e of sideExits) if (Math.abs(me.y - e.y) < e.h / 2 && (e.side === 'left' ? me.x < 12 : me.x > room.w - 12)) { sfx('door'); ctx.onExit(e); return; }
    }
    // everyone else
    for (const a of actors) {
      if (a.isPlayer) continue;
      a.moving = false;
      if (a.talking || paused) { if (a.talking) a.facing = me.x < a.x ? -1 : 1; continue; }
      if (a.def.companion) { follow(a, dt); continue; }
      if (a.def.path.length < 2) continue;
      if (a.wait > 0) { a.wait -= dt * 1000; continue; }
      if (!a.path.length) {
        a.wi = (a.wi + 1) % a.def.path.length;
        const [tx, ty] = a.def.path[a.wi];
        a.path = route(a.x, a.y, tx, ty) || [];
        if (!a.path.length) { a.wait = 1500; continue; }
      }
      a.moving = followPath(a, dt, a.def.speed || 90);
      if (!a.path.length) { const p = a.def.pause || [1800, 4200]; a.wait = p[0] + Math.random() * (p[1] - p[0]); }
    }
    for (const a of actors) draw(a, now);
    // who or what is close enough to talk to?
    let best = null, bd = 1e9;
    for (const a of actors) {
      if (a.isPlayer || a.def.companion || (!a.def.guide && !a.def.lines)) continue;
      const d = dist(a.x, a.y, me.x, me.y); if (d < TALK_RANGE && d < bd) { bd = d; best = { kind: a.def.guide ? 'guide' : 'extra', a, x: a.x, y: a.y }; }
    }
    for (const t of objects) { const d = dist(t.x, t.y + 30, me.x, me.y); if (d < LOOK_RANGE && d < bd) { bd = d; best = t; } }
    for (const t of backDoors) { const d = dist(t.x, t.y, me.x, me.y); if (d < LOOK_RANGE && d < bd) { bd = d; best = t; } }
    if ((best && best.a) !== (near && near.a) || (best && best.o) !== (near && near.o) || (best && best.e) !== (near && near.e)) {
      near = best;
      for (const a of actors) a.el.classList.toggle('near', !!(near && near.a === a));
      for (const t of objects) t.el.classList.toggle('near', near === t);
      for (const t of backDoors) t.el.classList.toggle('near', near === t);
      if (near && !paused) {
        const what = near.kind === 'object' ? 'Look at the ' + near.o.label.charAt(0).toLowerCase() + near.o.label.slice(1)
          : near.kind === 'exit' ? exitPrompt(near.e.label)
            : 'Talk to ' + (near.a.def.guide ? 'the ' + ctx.guideTitle(near.a.def.guide, true) : (near.a.def.label || 'them'));
        prompt.innerHTML = ''; prompt.append(h('kbd', null, 'E'), ' ' + what); prompt.hidden = false;
      } else prompt.hidden = true;
    }
    if (paused) prompt.hidden = true; else if (near) prompt.hidden = false;
    placeCamera(dt, false);
    requestAnimationFrame(frame);
  }
  prompt.addEventListener('click', () => { if (near) interact(near); });
  placeCamera(0, true);
  hint.textContent = 'Walk with the arrow keys, or click or tap where you want to go.';
  if (ctx.showHint) setTimeout(() => { hint.classList.add('show'); setTimeout(() => hint.classList.remove('show'), 5000); }, 400);
  requestAnimationFrame(frame);
  vp.focus({ preventScroll: true });

  return {
    refresh: updateIndicators,
    focus: () => vp.focus({ preventScroll: true }),
    player: () => ({ x: me.x, y: me.y }),
    /** Keep a point in view as well as you (the tour, pointing at something), or stop: null. */
    alsoShow: (pt) => { alsoShow = pt; },
    /** The people you can talk to (not the companion), with where they are. */
    talkable: () => actors.filter((a) => !a.isPlayer && !a.def.companion && a.btn).map((a) => ({ label: a.def.label || ctx.guideTitle(a.def.guide), x: a.x, y: a.y, el: a.el, guide: a.def.guide || null })),
    /** Where a point of the room is on the screen, in pixels (for the tour's ring). */
    toScreen: (x, y) => { const r = vp.getBoundingClientRect(); return { x: r.left + W / 2 - camX * scale + x * scale, y: r.top + Hh / 2 - camY * scale + y * scale }; },
    /** The companion goes (when the tour is skipped). */
    dismissCompanion: () => { if (!companion) return; companion.el.remove(); actors.splice(actors.indexOf(companion), 1); companion = null; },
    destroy() {
      alive = false; ro.disconnect();
      window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onUp); window.removeEventListener('blur', blur);
      container.innerHTML = '';
    }
  };
}
