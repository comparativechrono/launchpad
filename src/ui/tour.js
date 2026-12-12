/* The tour, as the player sees it: the medical student's words in a box of their own, with her picture, a ring round
   whatever she is talking about (the rest of the screen dimmed a little), and Next, or Skip the tour. It listens for
   the player doing what she asks (choosing a place, going in, walking, talking, going back to the map), keeps clear
   of what it points at, steps aside while a conversation or another box is open, and saves where it has got to, so
   that it carries on after a reload. In a room she walks beside you (world/room.js, as a companion).
   What she says, and what each step points at: data/tour.js. */
import { h, reducedMotion } from '../core/util.js';
import { game } from '../core/state.js';
import { sfx } from '../core/audio.js';
import { modalOpen, toast } from './modal.js';
import { guidePic } from './portrait.js';
import { guideTitle } from '../data/guides.js';
import { ROOMS } from '../data/rooms.js';
import { placeById } from '../data/places.js';
import { furniture } from '../world/art.js';
import { TOUR, TOUR_GUIDE, TOUR_LINES, TOUR_PLACES } from '../data/tour.js';

const stepAt = Object.fromEntries(TOUR.map((st, i) => [st.id, i]));
const RESUME = new Set(TOUR.filter((st) => st.resume).map((st) => st.id));
/** Whether a saved game has a tour to offer or to carry on with (flags.tour). */
export const tourWaiting = (flag) => flag === 'offer' || RESUME.has(flag);

/** The union of an element's box and its children's boxes (pins and sprites hang their parts outside themselves). */
function rectOf(el) {
  if (!el || !el.isConnected) return null;
  let L = Infinity, T = Infinity, R = -Infinity, B = -Infinity;
  for (const e of [el, ...el.children]) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || e.hidden) continue;
    L = Math.min(L, r.left); T = Math.min(T, r.top); R = Math.max(R, r.right); B = Math.max(B, r.bottom);
  }
  return L < R ? { left: L, top: T, right: R, bottom: B } : null;
}

export function createTour(api) {
  const pic = guidePic(TOUR_GUIDE, 160, { width: 64, height: 64 });
  const text = h('p', { class: 'tour-text', 'aria-live': 'polite' });
  const note = h('p', { class: 'tour-note muted small', hidden: true });
  const bar = h('i');
  const skipBtn = h('button', { class: 'linkish tour-skip', type: 'button' }, 'Skip the tour');
  const nextBtn = h('button', { class: 'btn small tour-next', type: 'button' });
  const box = h('section', { class: 'tour', hidden: true, 'aria-label': 'The tour', 'data-at': 'bottom' },
    h('span', { class: 'tour-progress', 'aria-hidden': 'true' }, bar),
    h('div', { class: 'tour-face' }, pic),
    h('div', { class: 'tour-body' },
      h('p', { class: 'tour-name' }, h('b', null, guideTitle(TOUR_GUIDE)), h('span', null, 'Showing you round')),
      text, note,
      h('div', { class: 'tour-foot' }, skipBtn, nextBtn)));
  const ring = h('div', { class: 'tour-ring', hidden: true, 'aria-hidden': 'true' });
  // after the bar along the top, so that Tab reaches her words before the map or the room
  api.hud.after(box);
  api.root.append(ring);

  let mode = null;        // null (not running), 'offer', 'resume', 'run', or 'detour' (somewhere the tour isn't going)
  let i = 0;              // the step showing, while running
  let resumeAt = null;    // the step to carry on from, when asked after a reload
  let pending = null;     // 'talk' or 'look', once the player has started the conversation a step asked for
  let walkFrom = null;    // where the player stood when asked to walk
  let wasTalking = false, raf = 0, ringAt = null, lastFrame = 0, flipSince = 0, fresh = true;
  let who = null;         // for a step that points at whoever is nearest: who that is
  let holdUntil = 0;      // while the map glides to what she points at, her box stays where it is
  const step = () => (mode === 'run' ? TOUR[i] : null);

  /* ---------- what she says ---------- */
  function words(line) {
    const s = game.save, coarse = matchMedia('(pointer: coarse)').matches;
    return line.replace(/\{name\}/g, s.player.name)
      .replace(/\{Tap\}/g, coarse ? 'Tap' : 'Click').replace(/\{tap\}/g, coarse ? 'tap' : 'click')
      .replace('{walk}', coarse ? 'To walk, tap where you want to go.' : 'To walk, click where you want to go, or use the arrow keys.')
      .replace('{where}', s.lastPlace ? 'beside the last place you went' : 'at the station')
      .replace('{starred}', (s.suggested || []).length ? ': the places with a star were suggested by your quiz' : '');
  }
  function label(btn, words, arrow) { btn.textContent = words; if (arrow) btn.append(h('span', { 'aria-hidden': 'true' }, ' ›')); }
  function render() {
    const st = step();
    box.dataset.step = st ? st.id : mode;   // for tests
    note.hidden = true; nextBtn.hidden = false;
    if (mode === 'offer') {
      text.textContent = words(TOUR_LINES.offer); label(nextBtn, 'Show me round');
      note.textContent = TOUR_LINES.offerNote; note.hidden = false; bar.style.width = '0%';
    } else if (mode === 'resume') {
      text.textContent = words(TOUR_LINES.resume); label(nextBtn, 'Carry on');
      bar.style.width = (100 * stepAt[resumeAt] / TOUR.length) + '%';
    } else if (mode === 'detour') {
      text.textContent = TOUR_LINES.detour; nextBtn.hidden = true;
    } else if (st) {
      text.textContent = words(st.say);
      if (st.done) label(nextBtn, st.done); else if (st.next) label(nextBtn, 'Next', true); else nextBtn.hidden = true;
      bar.style.width = (100 * (i + 1) / TOUR.length) + '%';
    }
  }

  /** Her box shows unless a conversation or another box is open, or the player is in the notebook (and so on). */
  function isAway() { const v = api.view(); return modalOpen() || api.talking() || (v !== 'map' && v !== 'room'); }
  function syncShown() { const away = !mode || isAway(); if (box.hidden !== away) box.hidden = away; return away; }

  /** Where her box can go: along the foot or the top of the screen, or, on a short wide screen (a phone on its side),
   *  down one side, where it covers less. */
  const shortWide = () => innerHeight < 520 && innerWidth >= 560 && innerWidth > innerHeight * 1.3;
  const spotsNow = () => (shortWide() ? ['right', 'left'] : ['bottom', 'top']);
  /** The pixels of the map that her box covers, for the map to keep a place or box out of. */
  function clearOf() {
    const b = box.getBoundingClientRect(), at = box.dataset.at;
    return at === 'right' ? { right: b.width + 24 } : at === 'left' ? { left: b.width + 24 } : at === 'top' ? { top: b.height + 24 } : { bottom: b.height + 24 };
  }

  /* ---------- moving through the steps ---------- */
  function goTo(k) {
    mode = 'run'; i = Math.max(0, Math.min(TOUR.length - 1, k));
    enter();
  }
  const advance = () => goTo(i + 1);
  /** The first step at or after k for which test(step) is true. */
  const findFrom = (k, test) => { while (k < TOUR.length - 1 && !test(TOUR[k])) k++; return k; };
  function enter() {
    const st = step(); if (!st) return;
    pending = null; walkFrom = null; fresh = true; who = null;
    if (st.resume) game.flag('tour', st.id);
    const m = api.map(), r = api.room();
    if (r && r.alsoShow) r.alsoShow(null);
    render();
    if (st.at === 'map' && m && api.view() === 'map') {
      // the map brings the place or box into the part of the screen her box leaves clear (her box goes to its
      // usual end first, and stays there)
      if (st.move) {
        // on a phone on its side her box goes down the side away from where the place is drawn: the boxes for the
        // Biomedical Campus and the rest are down the right of the map, as far right as it goes
        const inBox = st.move.frame || (placeById[st.move.place] && placeById[st.move.place].frame);
        syncShown(); box.dataset.at = shortWide() ? (inBox ? 'left' : 'right') : 'bottom';
        holdUntil = performance.now() + 900;
      }
      if (st.move && st.move.place) m.show(st.move.place, { ifHidden: !!st.move.ifHidden, clear: clearOf() });
      else if (st.move && st.move.frame) m.showFrame(st.move.frame, { clear: clearOf() });
      else if (!(st.target && st.target.card)) m.closeCard();
    }
    place(syncShown() ? null : targetRect());   // straight away, not at the next frame (which may be a while coming)
    focusFor(st);
    loop();
  }
  function focusFor(st) {
    setTimeout(() => {
      if (box.hidden && mode) return;
      let el = null;
      // a step that asks the player to do something with a thing has that thing in the keyboard's focus (Tab reaches
      // Next, if the step has one); otherwise Next has it
      const acts = st && st.until && st.target && !st.target.map && st.target.ui !== 'hud';
      if (!acts) el = nextBtn.hidden ? null : nextBtn;
      else {
        const t = st.target;
        if (t.pin && api.map()) el = api.map().pinEl(t.pin);
        else if (t.ui === 'back') el = api.root.querySelector('.room-back');
        else if (t.person || t.exit || t.thing) { const sp = roomTarget(t); el = sp && sp.querySelector('.spr-btn'); }
      }
      if (el && el.isConnected) el.focus({ preventScroll: true });
    }, 0);
  }

  /* ---------- starting, stopping ---------- */
  function show() { document.body.classList.add('in-tour'); render(); syncShown(); focusFor(null); loop(); }
  function offer() { mode = 'offer'; game.flag('tour', 'offer'); show(); }
  function resume(id) { if (!RESUME.has(id)) id = 'you'; mode = 'resume'; resumeAt = id; show(); }
  function begin(id) {
    document.body.classList.add('in-tour');
    const k = stepAt[id] ?? 0;
    mode = 'run'; i = k;
    if (TOUR[k].at === 'map' && api.view() !== 'map') api.toMap();   // which shows the step, once the map is there
    else enter();
  }
  function stop() {
    const r = api.room(); if (r && r.alsoShow) r.alsoShow(null);
    mode = null; box.hidden = true; ring.hidden = true;
    document.body.classList.remove('in-tour');
    cancelAnimationFrame(raf); raf = 0;
  }
  function skip() {
    const was = mode;
    stop();
    game.flag('tour', 'skipped');
    const r = api.room(); if (r && r.dismissCompanion) r.dismissCompanion();
    if (was === 'offer') api.welcome(); else toast(TOUR_LINES.skipped);
  }
  function finish() {
    stop();
    game.save.flags.intro = true; game.flag('tour', 'done');
    const r = api.room(); if (r && r.dismissCompanion) r.dismissCompanion();
  }
  nextBtn.addEventListener('click', () => {
    sfx('click');
    if (mode === 'offer') begin('you');
    else if (mode === 'resume') begin(resumeAt);
    else if (step() && step().done) finish();
    else if (step()) advance();
  });
  skipBtn.addEventListener('click', () => { sfx('close'); skip(); });

  /* ---------- what the player does ---------- */
  function onView(v, id) {
    if (mode === 'offer' || mode === 'resume') { render(); return; }
    if (!mode) return;
    if (mode === 'detour') { if (v === 'map') { mode = 'run'; enter(); } return; }
    const st = step();
    if (v === 'map') {
      // back on the map from a room: on to the next thing to do on the map
      if (st.at === 'map') enter(); else goTo(findFrom(i, (x) => x.at === 'map'));
    } else if (v === 'room') {
      const place = ROOMS[id] && ROOMS[id].place;
      if (st.at === 'map') {
        // going into the place the tour is heading for moves it on; after the last place, going anywhere is starting
        // to play; anywhere else is a detour, until the player comes back to the map
        if (st.lock && place === st.lock) goTo(findFrom(i, (x) => x.at !== 'map'));
        else if (i >= stepAt.hud) finish();
        else { mode = 'detour'; render(); focusFor(null); loop(); }
      } else if (st.at !== 'room' && st.at !== id) {
        // another room (up in the lift, say): on to the step that takes you back to the map
        goTo(findFrom(i, (x) => x.at === 'room'));
      } else enter();
    }
    // the cases, the notebook or the A levels: the tour waits for the map or a room, out of sight
    syncShown();
  }
  function onSelect(place) {
    const st = step(); if (!st) return;
    if (st.until && st.until.select) { if (place && place.id === st.until.select) advance(); return; }
    // the card the step points at was closed, or another place's card opened: back to choosing the place
    if (st.target && st.target.card && (!place || place.id !== st.target.card)) goTo(stepAt[st.back]);
  }
  function noteTalk(kind) {
    if (mode !== 'run') return;
    // the step that asks for this, now or a little further on in this room, is the one it counts for
    for (let k = i; k < TOUR.length && TOUR[k].at === TOUR[i].at; k++) {
      if (TOUR[k].until && TOUR[k].until[kind]) { if (k !== i) goTo(k); pending = kind; return; }
    }
  }
  function canEnter(place) {
    const st = step();
    if (!st || !st.lock || place.id === st.lock) return true;
    return TOUR_LINES.lock.replace('{place}', TOUR_PLACES[st.lock] || 'the next place');
  }

  /* ---------- what she points at ---------- */
  /** The whole of a door or a thing as it is drawn, in room units: a door's sign and button sit at the foot of the
   *  door on the wall, and a thing's at the foot of the board or bench it is on, so the ring takes in the drawing too. */
  const drawn = new Map();
  function drawnBox(t, rid) {
    const key = rid + '|' + (t.exit || t.thing);
    if (drawn.has(key)) return drawn.get(key);
    const R = ROOMS[rid] || {}, wallH = R.wallH ?? 150;
    let box = null;
    if (t.exit) {
      const e = (R.exits || []).find((x) => x.side === 'back' && x.label === t.exit);
      const it = e && (R.wallItems || []).find((w) => (w.t === 'door' || w.t === 'lift') && e.x >= w.x && e.x <= w.x + (w.w || 90));
      if (it && it.t === 'lift') box = [it.x - 12, wallH - Math.min(140, wallH - 48) - 40, it.x + (it.w || 110) + 38, wallH + 26];
      else if (it) box = [it.x - 10, wallH - 138, it.x + (it.w || 90) + 10, wallH + 26];
    } else if (t.thing) {
      const o = (R.objects || []).find((x) => x.id === t.thing);
      const it = o && (R.furniture || []).find((f) => { const F = furniture(f); return o.x >= f.x && o.x <= f.x + F.w && Math.abs(o.y - f.y) < 90; });
      if (it) { const F = furniture(it); box = [it.x, it.y - F.H - F.A, it.x + F.w, it.y + F.d]; }
    }
    drawn.set(key, box);
    return box;
  }
  function roomTarget(t) {
    const find = (aria) => [...api.root.querySelectorAll('.room-vp .spr-btn')].find((b) => b.getAttribute('aria-label') === aria);
    let b = null;
    if (t.person === 'nearest') {
      // chosen once, when the step starts: the nearest person (not a guide) with something to say
      const room = api.room();
      if (!who && room && room.talkable) {
        const me = room.player(), list = room.talkable().filter((p) => !p.guide);
        list.sort((a, c) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(c.x - me.x, c.y - me.y));
        who = list[0] ? list[0].label : null;
      }
      if (who) b = find(who + '. Press Enter to go and talk.');
    } else if (t.person) b = find(t.person + '. Press Enter to go and talk.');
    else if (t.exit) b = find(t.exit + '. Press Enter to go through.');
    else if (t.thing) { const o = ((ROOMS[api.roomId()] || {}).objects || []).find((x) => x.id === t.thing); b = o && find(o.label + '. Press Enter to look.'); }
    return b ? b.closest('.spr') : null;
  }
  function targetRect() {
    const v = api.view();
    if (mode === 'detour') return v === 'room' ? rectOf(api.root.querySelector('.room-back')) : null;
    const st = step(), t = st && st.target;
    if (!t) return null;
    if (t.ui === 'hud') return rectOf(api.hud);
    if (v === 'map' && st.at === 'map') {
      const m = api.map(); if (!m) return null;
      if (t.map === 'me') return rectOf(api.root.querySelector('.map-me'));
      if (t.map === 'zoom') return rectOf(api.root.querySelector('.map-zoom'));
      if (t.pin) return rectOf(m.pinEl(t.pin));
      if (t.frame) { const r = m.frameRect(t.frame); return r && { left: r.left, top: r.top, right: r.left + r.width, bottom: r.top + r.height }; }
      if (t.card) {
        const c = api.root.querySelector('.map-card'), go = c && !c.hidden ? c.querySelector('.card-go .btn') : null;
        if (!go) return null;
        // on a small screen the card scrolls, and its Go button can start out of sight: bring it into view
        const cr = c.getBoundingClientRect(), gr = go.getBoundingClientRect();
        if (gr.bottom > cr.bottom - 8) c.scrollTop += gr.bottom - cr.bottom + 16;
        return rectOf(go);
      }
    }
    if (v === 'room') {
      if (t.ui === 'back') return rectOf(api.root.querySelector('.room-back'));
      if (st.at !== api.roomId()) return null;
      const sp = roomTarget(t), r = rectOf(sp), w = drawnBox(t, api.roomId()), room = api.room();
      if (!room || !room.toScreen) return r;
      // the room keeps what she points at in view along with you (on a phone it could be off the edge)
      if (room.alsoShow) {
        const person = t.person && room.talkable ? room.talkable().find((p) => p.el === sp) : null;
        room.alsoShow(w ? [(w[0] + w[2]) / 2, (w[1] + w[3]) / 2] : person ? [person.x, person.y - 40] : null);
      }
      if (!w) return r;
      const a = room.toScreen(w[0], w[1]), b = room.toScreen(w[2], w[3]);
      return r ? { left: Math.min(r.left, a.x), top: Math.min(r.top, a.y), right: Math.max(r.right, b.x), bottom: Math.max(r.bottom, b.y) } : { left: a.x, top: a.y, right: b.x, bottom: b.y };
    }
    return null;
  }

  /* ---------- every frame, while the tour runs ---------- */
  function loop() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0;
    if (!mode) return;
    const v = api.view(), talking = api.talking();
    const away = syncShown();
    // the conversation a step asked for has finished
    if (wasTalking && !talking && pending) { pending = null; advance(); }
    wasTalking = talking;
    // a step that asks the player to walk a little
    const st = step();
    if (st && st.until && st.until.walk && v === 'room' && !away) {
      const r = api.room(), p = r && r.player();
      if (p) { if (!walkFrom) walkFrom = p; else if (Math.hypot(p.x - walkFrom.x, p.y - walkFrom.y) > st.until.walk) advance(); }
    }
    place(away ? null : targetRect());
    loop();
  }
  /** Ring round what she's talking about, and keep her box clear of it: at the foot of the screen or the top (on a
   *  phone held sideways, down the right or the left), whichever covers less. */
  function place(r) {
    const vw = innerWidth, vh = innerHeight;
    const on = r && r.right > 0 && r.bottom > 0 && r.left < vw && r.top < vh;
    ring.hidden = !on;
    if (!on) { ringAt = null; lastFrame = 0; }
    else {
      const pad = 7, round = step() && step().target && step().target.map === 'me';
      const want = [Math.max(2, r.left - pad), Math.max(2, r.top - pad), Math.min(vw - 2, r.right + pad), Math.min(vh - 2, r.bottom + pad)];
      // the ring glides to a new thing, and keeps up with one that moves (a pin as the map pans, someone walking),
      // at the same speed however fast the screen is drawn
      const now = performance.now(), k = 1 - Math.exp(-Math.min(200, now - (lastFrame || now)) / 70);
      lastFrame = now;
      ringAt = !ringAt || reducedMotion() ? want : ringAt.map((v, j) => (Math.abs(want[j] - v) < 0.5 ? want[j] : v + (want[j] - v) * k));
      const [L, T, R, B] = ringAt;
      ring.style.left = L + 'px'; ring.style.top = T + 'px'; ring.style.width = (R - L) + 'px'; ring.style.height = (B - T) + 'px';
      ring.classList.toggle('round', !!round);
      // an open card is there to be read: no dimming while there is one
      const cardOpen = api.view() === 'map' && !!api.root.querySelector('.map-card:not([hidden])');
      ring.classList.toggle('plain', cardOpen);
    }
    if (box.hidden) return;
    const b = box.getBoundingClientRect(), hudB = api.hud.getBoundingClientRect().bottom, v = api.view();
    // what the box keeps clear of: what she is pointing at above all (and the ring round it), then you (and her) in a
    // room, and on the map a place's card, which it moves beside if there is room
    const keep = on ? [[{ left: r.left - 12, top: r.top - 12, right: r.right + 12, bottom: r.bottom + 12 }, 10]] : [];
    if (v === 'room') for (const el of api.root.querySelectorAll('.room-vp .actor.player, .room-vp .actor.companion')) { const q = rectOf(el); if (q) keep.push([q, 1]); }
    const card = v === 'map' ? api.root.querySelector('.map-card') : null, st = step();
    const ownCard = !!(st && st.target && st.target.card);
    const cardR = card && !card.hidden && !ownCard ? card.getBoundingClientRect() : null;
    // the card she is pointing into is there to be read, too: kept clear where there's room
    if (card && !card.hidden && ownCard) keep.push([card.getBoundingClientRect(), 1]);
    const [first, second] = spotsNow();
    if (box.dataset.at !== first && box.dataset.at !== second) box.dataset.at = first;
    // a card the player has opened themselves is what they are looking at: if her box can't go beside it, it keeps
    // clear of the card before anything else
    let x = Math.round((vw - b.width) / 2);
    if (first === 'bottom' && cardR && cardR.right + 16 > x) { if (cardR.right + 16 + b.width <= vw - 12) x = Math.round(cardR.right + 16); else keep.push([cardR, 20]); }
    else if (cardR) keep.push([cardR, 20]);
    const left = first === 'bottom' ? x + 'px' : '';
    if (box.style.left !== left) box.style.left = left;
    // which end (or side): it stays put unless the other covers less, straight away for a new step, or after a
    // moment when something has moved (you walking about), so that it doesn't flit to and fro
    const spot = {
      bottom: [x, vh - 12 - b.height, x + b.width, vh - 12], top: [x, hudB + 10, x + b.width, hudB + 10 + b.height],
      right: [vw - 12 - b.width, hudB + 10, vw - 12, hudB + 10 + b.height], left: [12, hudB + 10, 12 + b.width, hudB + 10 + b.height]
    };
    // covering what she points at, by however little, is worse than covering anything else
    const cover = (at) => { const [L, T, R, B] = spot[at]; return keep.reduce((sum, [q, wt]) => { const a = Math.max(0, Math.min(q.bottom, B) - Math.max(q.top, T)) * Math.max(0, Math.min(q.right, R) - Math.max(q.left, L)); return sum + (a && wt > 1 ? 1e7 + a * wt : a * wt); }, 0); };
    const now = box.dataset.at, other = now === first ? second : first, t = performance.now();
    if (t < holdUntil) { flipSince = 0; fresh = false; return; }
    if (cover(other) < cover(now)) {
      if (!flipSince) flipSince = t;
      if (fresh || t - flipSince > 350) { box.dataset.at = other; flipSince = 0; }
    } else flipSince = 0;
    fresh = false;
  }

  return {
    offer, resume, start: () => begin('you'),
    running: () => mode === 'run' || mode === 'detour',
    companion: () => mode === 'run' || mode === 'detour',
    onView, onSelect, canEnter,
    // (called just before the conversation opens: her box steps aside as soon as it has)
    onTalk: () => { noteTalk('talk'); queueMicrotask(syncShown); }, onLook: () => { noteTalk('look'); queueMicrotask(syncShown); },
    destroy() { stop(); box.remove(); ring.remove(); }
  };
}
