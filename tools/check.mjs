// Checks the game's content for mistakes that would only show up in play: a task that asks a question the course
// doesn't have, a case step that doesn't exist, an object that offers a task in a room that isn't there, furniture
// with an unknown type, or a person standing inside a desk. Run it after changing anything in src/data:
//
//     node tools/check.mjs
//
// It prints what it finds and exits with an error if anything is wrong.
import { existsSync, readFileSync } from 'node:fs';
import { QUESTIONS, ETHICS, SPECS, CAREERS, LABS, LAB_STEPS } from '../src/data/course.js';
import { todoItem, stepConfig, stationConfig, labFiles as filesFirst } from '../src/data/labs.js';
import { build as buildPreload } from './build_preload.mjs';
import { parseAuto } from '../src/labs/conditions.js';
import { TASKS, taskById } from '../src/data/tasks/index.js';
import { CASES } from '../src/data/cases.js';
import { ROOMS, LIFTS } from '../src/data/rooms.js';
import { PLACES } from '../src/data/places.js';
import { GUIDE_HOME } from '../src/data/guides.js';
import { ACTIVITIES } from '../src/data/activities.js';
import { LANDMARKS } from '../src/data/landmarks.js';
import { FRAMES } from '../src/world/mapdata.js';
import { FURN, furniture, roomBackground, HAIR_STYLES } from '../src/world/art.js';
import { STEP_TYPES_LIST } from './step-types.mjs';
import { TOUR, TOUR_GUIDE, TOUR_PLACES } from '../src/data/tour.js';

const problems = [];
const bad = (m) => problems.push(m);
const served = (path) => existsSync(new URL('../' + path, import.meta.url));   // a file the game serves
const ids = new Set();
const objects = new Map();
for (const [rid, r] of Object.entries(ROOMS)) for (const o of r.objects || []) {
  if (objects.has(o.id)) bad(`object id ${o.id} is used twice`);
  objects.set(o.id, rid);
}

for (const t of TASKS) {
  if (ids.has(t.id)) bad(`task id ${t.id} is used twice`);
  ids.add(t.id);
  if (t.guide && !GUIDE_HOME[t.guide]) bad(`${t.id}: unknown guide ${t.guide}`);
  if (t.at && !objects.has(t.at)) bad(`${t.id}: no object ${t.at} in any room`);
  for (const n of t.needs || []) if (!taskById[n]) bad(`${t.id}: needs unknown task ${n}`);
  for (const [k] of t.spec || []) if (!SPECS[k]) bad(`${t.id}: unknown specification ${k}`);
  if (!t.steps || !t.steps.length) bad(`${t.id}: no steps`);
  for (const st of t.steps || []) {
    if (st.q && !QUESTIONS[st.q]) bad(`${t.id}: the course has no question ${st.q}`);
    if (!st.q && !STEP_TYPES_LIST.includes(st.type)) bad(`${t.id}: unknown step type ${st.type}`);
    if (st.type === 'ethics' && !ETHICS[st.module]) bad(`${t.id}: no ethics lab for ${st.module}`);
    if ((st.type === 'mcq' || st.type === 'multi') && !(st.options || []).some((o) => o.correct)) bad(`${t.id}: a ${st.type} step with no correct option`);
    if (st.type === 'gel' && !(st.ask.options || []).some((o) => o.correct)) bad(`${t.id}: gel question with no correct option`);
    if (st.type === 'tap' && (!st.targets || !st.targets.length)) bad(`${t.id}: tap step with no targets`);
    if (st.type === 'ethics' && st.check && !st.check.theories.includes(st.check.answer)) bad(`${t.id}: ethics check answer not among the theories offered`);
    if (st.type === 'info' && !st.html) bad(`${t.id}: an info step with nothing to say`);
    if (st.type === 'lab') checkLabStep(t.id, st);
  }
}

/* ---------- the course's labs (data/labs.js) ---------- */
// The events each kind of lab sends, given its settings: so that a step can't wait for something its lab never does.
function sends(lab, cfg) {
  const ids = (list) => (list || []).map((x) => (typeof x === 'string' ? x : x.id || x.key));
  if (lab.kind === 'scope') {
    const slides = ids(cfg.slides), finds = ids(cfg.find), cats = ids(cfg.count);
    return (n) => {
      const p = n.split(':');
      if (p[0] !== 'scope') return false;
      if (p[1] === 'open') return p.length === 3 && slides.includes(p[2]);
      if (p[1] === 'mag' || p[1] === 'measure') return p.length === 2 || (p.length === 3 && slides.includes(p[2]));
      if (p[1] === 'eyepiece') return p.length === 2;
      if (p[1] === 'eye') return p.length === 4 && slides.includes(p[2]) && ['4', '10', '40'].includes(p[3]);
      if (p[1] === 'find') return p.length === 3 && finds.includes(p[2]);
      if (p[1] === 'count') return cats.length > 0 && slides.includes(p[2]) && (p.length === 3 || (p.length === 4 && cats.includes(p[3])));
      return false;
    };
  }
  if (lab.kind === 'mol3d') { const ev = new Set(['mol:scene', ...(cfg.scenes || []).map((s) => s.event).filter(Boolean)]); return (n) => ev.has(n); }
  if (lab.kind === 'ecg') { const rec = ids(cfg.recordings).map((r) => r.replace(/^ecg-/, '')); return (n) => /^ecg:(open|calipers|rr):/.test(n) && rec.includes(n.split(':')[2]); }
  if (lab.kind === 'organbath') return (n) => /^bath:(control|atropine|papaverine):(acetylcholine|histamine)$/.test(n);
  return () => false;
}
// the files a lab opens, which tools/copy_labs.py should have copied into course/
function labFiles(where, lab, cfg) {
  const need = ['course/assets/js/labs/' + lab.kind + '.js'];
  if (lab.kind === 'scope') for (const id of (cfg.slides || []).map((x) => x.id || x)) need.push(...['slide.json', 'tiles.idx', 'tiles.pack'].map((f) => `course/assets/slides/${id}/${f}`));
  if (lab.kind === 'mol3d') for (const st of cfg.structures || []) need.push('course/assets/data/' + st.file);
  if (lab.kind === 'ecg') for (const id of (cfg.recordings || []).map((x) => x.id || x)) need.push(`course/assets/recordings/${id}.json`);
  for (const f of need) if (!served(f)) bad(`${where}: ${f} is missing (run tools/copy_labs.py)`);
  // and what labs/host.js fetches first, for the lab's loading bar
  for (const f of filesFirst(lab.kind, cfg)) if (!served('course/' + f)) bad(`${where}: the lab's loading bar waits for course/${f}, which isn't there`);
}
function checkLabStep(where, st) {
  const lab = LABS[st.lab];
  if (!lab) { bad(`${where}: no lab ${st.lab} in the course`); return; }
  if (st.slide && !(lab.config.slides || []).some((x) => (x.id || x) === st.slide)) bad(`${where}: the lab ${st.lab} has no slide ${st.slide}`);
  const cfg = stepConfig(st), can = sends(lab, cfg);
  if (!(st.todo || []).length) bad(`${where}: a lab step with nothing to do`);
  for (const t of st.todo || []) {
    if (typeof t === 'string' && !LAB_STEPS[t]) { bad(`${where}: the course has no step ${t}`); continue; }
    const it = todoItem(t);
    if (!it.text) bad(`${where}: a step in ${st.lab} with no words`);
    for (const c of parseAuto(it.auto)) {
      if (!c) bad(`${where}: can't read the condition "${it.auto}" of ${it.id}`);
      else if (!can(c.name)) bad(`${where}: ${it.id} waits for ${c.name}, which ${st.lab} never sends${st.slide ? ' with only ' + st.slide + ' on it' : ''}`);
    }
  }
  labFiles(where, lab, cfg);
}
for (const [rid, r] of Object.entries(ROOMS)) for (const o of r.objects || []) if (o.lab) {
  const lab = LABS[o.lab.key];
  if (!lab) { bad(`${rid}: ${o.id} opens a lab the course doesn't have, ${o.lab.key}`); continue; }
  if (lab.kind === 'scope' && o.lab.slide && !(lab.config.slides || []).some((x) => (x.id || x) === o.lab.slide)) bad(`${rid}: ${o.id} puts ${o.lab.slide} on a microscope that hasn't got it`);
  labFiles(`${rid}: ${o.id}`, lab, stationConfig(o.lab.key, o.lab.slide));
}
for (const k of ['common.js']) if (!served('course/assets/js/labs/' + k)) bad(`course/assets/js/labs/${k} is missing (run tools/copy_labs.py)`);
if (Object.values(LABS).some((l) => l.kind === 'mol3d') && !served('course/assets/vendor/ngl/ngl.js')) bad('NGL is missing from course/assets/vendor (run tools/copy_labs.py)');
if (Object.values(LABS).some((l) => l.kind === 'scope') && !served('course/assets/vendor/openseadragon/openseadragon.min.js')) bad('OpenSeadragon is missing from course/assets/vendor (run tools/copy_labs.py)');
// nothing a player reads in the game mentions the BMS workbench, where the course's slides and organ bath were first
// made: the course credits it, but in the game it would only confuse (tools/copy_labs.py changes the labs' own words)
{
  const said = (x, where) => {
    if (typeof x === 'string') { if (/workbench/i.test(x)) bad(`${where} mentions the BMS workbench: "${x.slice(0, 80)}…"`); }
    else if (Array.isArray(x)) x.forEach((y, i) => said(y, where));
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) said(v, where);
  };
  for (const t of TASKS) said(t, 'task ' + t.id);
  for (const a of ACTIVITIES) said(a, 'activity ' + a.id);
  for (const [rid, r] of Object.entries(ROOMS)) said(r, 'room ' + rid);
  said(TOUR, 'the tour');
  for (const p of PLACES) said(p, 'place ' + p.id);
}
// every step of the course that ticks itself must be readable, as the course reads it
for (const [id, st] of Object.entries(LAB_STEPS)) if (st.auto && parseAuto(st.auto).some((c) => !c)) bad(`the course's step ${id} has a condition that can't be read: ${st.auto}`);

// activities in the places to explore: the same checks as tasks, and never on an object that offers a task
for (const a of ACTIVITIES) {
  if (ids.has(a.id)) bad(`activity id ${a.id} is used twice`);
  ids.add(a.id);
  if (!objects.has(a.at)) bad(`${a.id}: no object ${a.at} in any room`);
  if (TASKS.some((t) => t.at === a.at)) bad(`${a.id}: object ${a.at} already offers a task`);
  for (const [k] of a.spec || []) if (!SPECS[k]) bad(`${a.id}: unknown specification ${k}`);
  for (const st of a.steps || []) {
    if (!STEP_TYPES_LIST.includes(st.type)) bad(`${a.id}: unknown step type ${st.type}`);
    if ((st.type === 'mcq' || st.type === 'multi') && !(st.options || []).some((o) => o.correct)) bad(`${a.id}: a ${st.type} step with no correct option`);
  }
}
// places and landmarks must sit inside a frame of the map
const inFrame = (lon, lat, f) => f && lon >= f.west && lon <= f.east && lat <= f.north && lat >= f.south;
for (const p of PLACES) if (!inFrame(p.lon, p.lat, FRAMES[p.frame || 'city'])) bad(`place ${p.id} is outside its frame of the map`);
for (const l of LANDMARKS) if (!inFrame(l.lon, l.lat, FRAMES.city)) bad(`landmark ${l.id} is outside the city map`);
// every room of a place: the one you arrive in, and the rooms you can walk or ride the lift to
const roomsOf = (p) => {
  const out = new Set([p.room]), todo = [p.room];
  while (todo.length) for (const e of (ROOMS[todo.shift()] || {}).exits || []) for (const to of e.lift ? (LIFTS[e.lift] ? LIFTS[e.lift].floors.map((f) => f.room) : []) : [e.to]) {
    if (ROOMS[to] && ROOMS[to].place === p.id && !out.has(to)) { out.add(to); todo.push(to); }
  }
  return [...out];
};
// a place to explore has no tasks of its own, only steps of the cases that pass through it
for (const p of PLACES) if (ROOMS[p.room] && p.explore) for (const t of TASKS) {
  if (t.at && !t.case && roomsOf(p).some((rid) => (ROOMS[rid].objects || []).some((o) => o.id === t.at))) bad(`place ${p.id} is for exploring but has the task ${t.id}`);
}
// every room belongs to a place, and can be reached from it
const reached = new Set(PLACES.filter((p) => ROOMS[p.room]).flatMap(roomsOf));
for (const [rid, r] of Object.entries(ROOMS)) {
  if (!PLACES.some((p) => p.id === r.place)) bad(`${rid}: no place ${r.place}`);
  else if (!reached.has(rid)) bad(`${rid}: can't be reached from its place, ${r.place}`);
}

for (const c of CASES) for (const s of c.steps) {
  if (!taskById[s]) bad(`case ${c.id}: no task ${s}`);
  else if (taskById[s].case !== c.id) bad(`case ${c.id}: task ${s} doesn't say it belongs to the case`);
}
for (const p of PLACES) if (!ROOMS[p.room]) bad(`place ${p.id}: no room ${p.room}`);
for (const [g, home] of Object.entries(GUIDE_HOME)) {
  if (!ROOMS[home.room]) bad(`guide ${g}: no room ${home.room}`);
  else if (!(ROOMS[home.room].people || []).some((x) => x.guide === g)) bad(`guide ${g} isn't in their room ${home.room}`);
}
for (const c of CAREERS) if (!GUIDE_HOME[c.id]) bad(`career ${c.id} has no place in the game`);

// furniture types, exits, and people standing in furniture or in the water. A room that changes once a case step is
// done (cleared) is checked both ways.
function layout(r) {
  const blocks = [], water = [], decks = [];
  for (const it of r.furniture || []) {
    if (!FURN[it.t]) continue;
    const f = furniture(it);
    if (it.deck) { decks.push({ x: it.x + 4, y: it.y + 2, w: f.w - 8, h: f.d - 2 }); continue; }   // a punt you can walk on
    if (f.solid !== false && !f.flat) blocks.push({ x: it.x + (f.foot ? f.foot.x : 0), y: it.y, w: f.foot ? f.foot.w : f.w, h: f.d, t: it.t });
  }
  for (const w of r.walls || []) blocks.push({ x: w.x, y: w.y, w: w.w, h: w.h, t: 'wall' });
  for (const b of r.blocks || []) blocks.push({ ...b, t: 'block' });
  for (const z of r.zones || []) {
    if (z.kind === 'water' && !z.wade) water.push(z);
    else if (z.kind === 'bridge' || z.kind === 'boardwalk' || z.deck) decks.push(z);
    else if (z.solid) blocks.push({ x: z.x, y: z.y, w: z.w, h: z.h, t: z.kind || 'zone' });
  }
  for (const d of r.decks || []) decks.push(d);
  const inBlock = (x, y) => blocks.find((b) => x + 10 > b.x && x - 10 < b.x + b.w && y + 5 > b.y && y - 5 < b.y + b.h);
  const onDeck = (x, y) => decks.some((d) => x >= d.x && x <= d.x + d.w && y >= d.y && y <= d.y + d.h);
  const wet = (x, y) => water.some((z) => x + 6 > z.x && x - 6 < z.x + z.w && y + 3 > z.y && y - 3 < z.y + z.h) && !onDeck(x, y);
  const outside = (x, y) => x < 0 || y < (r.wallH ?? 150) + 8 || x > r.w || y > r.h;
  return { inBlock, wet, outside, free: (x, y) => !inBlock(x, y) && !wet(x, y) && !outside(x, y) };
}
const SIDES = ['back', 'left', 'right'];
for (const [rid, r0] of Object.entries(ROOMS)) {
  for (const it of r0.furniture || []) if (!FURN[it.t]) bad(`${rid}: unknown furniture ${it.t}`);
  for (const z of r0.zones || []) if (z.kind === 'path' && !(z.points && z.points.length > 1)) bad(`${rid}: a path with fewer than two points`);
  for (const e of r0.exits || []) {
    if (e.side && !SIDES.includes(e.side)) bad(`${rid}: an exit on an unknown side, ${e.side}`);
    if (e.lift) {
      const L = LIFTS[e.lift];
      if (!L) bad(`${rid}: an exit into an unknown lift ${e.lift}`);
      else if (!L.floors.some((f) => f.room === rid)) bad(`${rid}: the lift ${e.lift} doesn't stop here`);
      if (e.side !== 'back') bad(`${rid}: the lift should be a door in the back wall`);
      continue;
    }
    if (e.to !== 'map' && !ROOMS[e.to]) { bad(`${rid}: exit to unknown room ${e.to}`); continue; }
    if ((e.side === 'left' || e.side === 'right') && !(e.y > (r0.wallH ?? 150) && e.h > 40 && e.y + e.h / 2 <= r0.h)) bad(`${rid}: the ${e.side} exit needs a y and a height inside the room`);
    if (!e.side && !(e.x > 0 && e.x < r0.w && e.w > 40)) bad(`${rid}: an exit in the near wall needs an x and a width`);
    if (e.spawnAt && e.to !== 'map' && !layout(ROOMS[e.to]).free(...e.spawnAt)) bad(`${rid}: the exit to ${e.to} puts you at ${e.spawnAt}, which isn't free there`);
  }
  for (const [tag, r] of [['', r0], ...(r0.cleared ? [[' (cleared)', Object.assign({}, r0, r0.cleared)]] : [])]) {
    const { inBlock, wet, outside } = layout(r);
    for (const it of r.furniture || []) {
      if (!FURN[it.t]) continue;
      const f = furniture(it);
      if (it.x < 0 || it.x + f.w > r.w || it.y + f.d > r.h) bad(`${rid}${tag}: ${it.t} at ${it.x},${it.y} sticks out of the room`);
    }
    for (const p of r.people || []) if (p.hairStyle && !HAIR_STYLES.includes(p.hairStyle)) bad(`${rid}${tag}: ${p.label} has an unknown hair style, ${p.hairStyle}`);
    for (const p of r.people || []) for (const [x, y] of p.path) {
      const b = inBlock(x, y), who = p.guide || p.label;
      // people marked aboard are meant to be in something: a punt on the river
      if (b && !(p.aboard && b.t === p.aboard)) bad(`${rid}${tag}: ${who} stands at ${x},${y}, inside a ${b.t}`);
      if (p.aboard && (!b || b.t !== p.aboard)) bad(`${rid}${tag}: ${who} should be aboard a ${p.aboard} at ${x},${y}`);
      if (!p.aboard && wet(x, y)) bad(`${rid}${tag}: ${who} stands in the water at ${x},${y}`);
      if (y < (r.wallH ?? 150) + 8) bad(`${rid}${tag}: ${who} stands in the back wall at ${x},${y}`);
      if (outside(x, y)) bad(`${rid}${tag}: ${who} stands outside the room at ${x},${y}`);
    }
    for (const o of r.objects || []) if (o.x < 0 || o.x > r.w || o.y < 0 || o.y > r.h) bad(`${rid}${tag}: the object ${o.id} is outside the room`);
    if (r !== r0) for (const o of r.objects || []) if (!(r0.objects || []).some((q) => q.id === o.id)) bad(`${rid}${tag}: the object ${o.id} is only there once the room has changed`);
    const sp = r.spawn; if (sp && (inBlock(sp[0], sp[1]) || wet(sp[0], sp[1]))) bad(`${rid}${tag}: the spawn point isn't free`);
  }
}
// lifts: every floor is a room with the lift in it, and you step out of the lift onto clear floor
for (const [id, L] of Object.entries(LIFTS)) {
  if (!L.floors || L.floors.length < 2) bad(`lift ${id}: fewer than two floors`);
  const levels = new Set();
  for (const f of L.floors || []) {
    if (levels.has(f.level)) bad(`lift ${id}: level ${f.level} twice`);
    levels.add(f.level);
    const r = ROOMS[f.room];
    if (!r) { bad(`lift ${id}: no room ${f.room}`); continue; }
    if (!(r.exits || []).some((e) => e.lift === id)) bad(`lift ${id}: ${f.room} has no way into the lift`);
    if (!(r.wallItems || []).some((w) => w.t === 'lift' && String(w.level) === String(f.level))) bad(`lift ${id}: ${f.room} has no lift doors showing level ${f.level}`);
    if (!f.spawnAt || !layout(r).free(...f.spawnAt)) bad(`lift ${id}: the doors open at ${f.spawnAt} in ${f.room}, which isn't free`);
  }
}

// can you walk to everything? The same grid as the game (src/world/room.js): cells of 16, the player's radius 13. From
// every way into a room you must be able to reach every object, everyone with something to say, and every way out.
const R_PLAYER = 13, CELL = 16, TALK_RANGE = 78, LOOK_RANGE = 70;
function walkGrid(r) {
  const side = r.outdoor ? 6 : 22, top = (r.wallH ?? 150) + 8, bottom = r.h - 22;
  const blocks = [], water = [], decks = [];
  for (const it of r.furniture || []) {
    if (!FURN[it.t]) continue;
    const f = furniture(it);
    if (it.deck) { decks.push({ x: it.x + 4, y: it.y + 2, w: f.w - 8, h: f.d - 2 }); continue; }
    if (f.solid !== false && !f.flat) { const fx = f.foot ? f.foot.x : (it.inset || 4), fw = f.foot ? f.foot.w : f.w - 2 * (it.inset || 4); blocks.push({ x: it.x + fx, y: it.y + 4, w: fw, h: f.d + (it.extraDepth || 0) - 2 }); }
  }
  for (const w of r.walls || []) blocks.push(w);
  for (const b of r.blocks || []) blocks.push(b);
  for (const z of r.zones || []) { if (z.kind === 'water' && !z.wade) water.push(z); else if (z.kind === 'bridge' || z.kind === 'boardwalk' || z.deck) decks.push(z); else if (z.solid) blocks.push(z); }
  for (const d of r.decks || []) decks.push(d);
  const onDeck = (x, y) => decks.some((d) => x >= d.x && x <= d.x + d.w && y >= d.y && y <= d.y + d.h);
  const inWater = (x, y, rr) => water.some((z) => x + rr * 0.4 > z.x && x - rr * 0.4 < z.x + z.w && y + 3 > z.y && y - 3 < z.y + z.h);
  const sideExits = (r.exits || []).filter((e) => e.side === 'left' || e.side === 'right');
  const solidAt = (x, y, rr = R_PLAYER) => {
    if (x < side + rr || x > r.w - side - rr || y < top + rr * 0.4 || y > bottom - 2) {
      const inExit = (r.exits || []).some((e) => !e.side && y > bottom - 30 && Math.abs(x - e.x) < e.w / 2 - 6);
      const inSide = sideExits.some((e) => Math.abs(y - e.y) < e.h / 2 - 6 && (e.side === 'left' ? x < side + rr + 30 : x > r.w - side - rr - 30));
      const okY = y >= top + rr * 0.4 && y <= bottom - 2;
      if (!(inExit && y <= r.h + 10 && x >= side + rr && x <= r.w - side - rr) && !(inSide && okY && x >= 2 && x <= r.w - 2)) return true;
    }
    for (const b of blocks) if (x + rr > b.x && x - rr < b.x + b.w && y + rr * 0.5 > b.y && y - rr * 0.5 < b.y + b.h) return true;
    return water.length > 0 && inWater(x, y, rr) && !onDeck(x, y);
  };
  const GW = Math.ceil(r.w / CELL), GH = Math.ceil(r.h / CELL), grid = new Uint8Array(GW * GH);
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) grid[gy * GW + gx] = solidAt(gx * CELL + CELL / 2, gy * CELL + CELL / 2) ? 1 : 0;
  const free = (gx, gy) => gx >= 0 && gy >= 0 && gx < GW && gy < GH && !grid[gy * GW + gx];
  const nearestFree = (x, y) => {
    const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL);
    if (free(gx, gy)) return [gx, gy];
    for (let rad = 1; rad < 30; rad++) for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === rad && free(gx + dx, gy + dy)) return [gx + dx, gy + dy];
    return null;
  };
  // every cell you can walk to from the cells given
  const flood = (starts) => {
    const seen = new Uint8Array(GW * GH), todo = [];
    for (const s of starts) if (s && !seen[s[1] * GW + s[0]]) { seen[s[1] * GW + s[0]] = 1; todo.push(s); }
    while (todo.length) {
      const [x, y] = todo.pop();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!free(nx, ny) || (dx && dy && (!free(x + dx, y) || !free(x, y + dy))) || seen[ny * GW + nx]) continue;
        seen[ny * GW + nx] = 1; todo.push([nx, ny]);
      }
    }
    const cells = [];
    for (let i = 0; i < seen.length; i++) if (seen[i]) cells.push([(i % GW) * CELL + CELL / 2, Math.floor(i / GW) * CELL + CELL / 2]);
    return { has: (gx, gy) => !!seen[gy * GW + gx], cells };
  };
  return { solidAt, nearestFree, flood, cellOf: (x, y) => [Math.floor(x / CELL), Math.floor(y / CELL)] };
}
const entries = {};   // every way into each room: its spawn point, the exits that lead to it, and the lift
for (const [rid, r] of Object.entries(ROOMS)) {
  (entries[rid] = entries[rid] || []).push(r.spawn || [r.w / 2, r.h - 60]);
  for (const e of r.exits || []) if (e.to && e.to !== 'map' && ROOMS[e.to] && e.spawnAt) (entries[e.to] = entries[e.to] || []).push(e.spawnAt);
}
for (const L of Object.values(LIFTS)) for (const f of L.floors) if (f.spawnAt) (entries[f.room] = entries[f.room] || []).push(f.spawnAt);
for (const [rid, r0] of Object.entries(ROOMS)) {
  for (const [tag, r] of [['', r0], ...(r0.cleared ? [[' (cleared)', Object.assign({}, r0, r0.cleared)]] : [])]) {
    const G = walkGrid(r);
    for (const start of entries[rid] || []) {
      const s0 = G.solidAt(start[0], start[1]) ? G.nearestFree(start[0], start[1]) : G.cellOf(start[0], start[1]);
      if (!s0) { bad(`${rid}${tag}: nowhere to stand near ${start}`); continue; }
      const R = G.flood([s0]);
      const within = (x, y, d) => R.cells.some(([cx, cy]) => Math.hypot(cx - x, cy - y) < d);
      const from = `from ${start}`;
      for (const o of r.objects || []) if (!within(o.x, o.y + 30, LOOK_RANGE)) bad(`${rid}${tag}: can't get near ${o.label} (${o.id}) ${from}`);
      for (const p of r.people || []) if ((p.guide || p.lines) && !p.path.some(([x, y]) => within(x, y, TALK_RANGE))) bad(`${rid}${tag}: can't get near ${p.guide || p.label} ${from}`);
      for (const e of r.exits || []) {
        const ok = e.side === 'back' ? within(e.x, (r.wallH ?? 150) + 24, LOOK_RANGE)
          : e.side === 'left' || e.side === 'right' ? R.cells.some(([x, y]) => (e.side === 'left' ? x < 12 : x > r.w - 12) && Math.abs(y - e.y) < e.h / 2)
          : R.cells.some(([x, y]) => y > r.h - 26 && Math.abs(x - e.x) < e.w / 2);
        if (!ok) bad(`${rid}${tag}: can't reach the way out "${e.label}" ${from}`);
      }
    }
    // people who walk about must be able to walk between the points of their path
    for (const p of r.people || []) if (p.path.length > 1) {
      const c0 = G.solidAt(...p.path[0]) ? null : G.cellOf(...p.path[0]);
      if (!c0) { bad(`${rid}${tag}: ${p.guide || p.label} starts somewhere they can't walk from`); continue; }
      const R = G.flood([c0]);
      for (const [x, y] of p.path.slice(1)) { const c = G.solidAt(x, y) ? G.nearestFree(x, y) : G.cellOf(x, y); if (!c || !R.has(...c)) bad(`${rid}${tag}: ${p.guide || p.label} can't walk to ${x},${y}`); }
    }
  }
}

// words on the walls must not be hidden behind furniture standing against the wall
for (const [rid, r] of Object.entries(ROOMS)) {
  const texts = [...roomBackground(r).matchAll(/<text[^>]*data-box="([-\d. ]+)"[^>]*>([^<]*)<\/text>/g)].map((m) => ({ box: m[1].split(' ').map(Number), t: m[2] }));
  for (const it of r.furniture || []) {
    if (!FURN[it.t]) continue;
    const f = furniture(it);
    if (f.flat) continue;
    const top = it.y - f.H;   // the top of whatever stands there, as it is drawn
    for (const { box: [x0, , x1, y1], t } of texts) {
      if (y1 > top + 2 && it.y < y1 + f.d + f.H && x1 > it.x + 2 && x0 < it.x + f.w - 2 && y1 <= (r.wallH ?? 150)) bad(`${rid}: "${t}" on the wall is hidden behind a ${it.t}`);
    }
  }
}

// the tour (data/tour.js): every place, room, person, door and thing it points at is in the game
{
  const placeIds = new Set(PLACES.map((p) => p.id)), stepIds = new Set(TOUR.map((st) => st.id));
  const placeOk = (id, where) => { if (!placeIds.has(id)) bad(`tour ${where}: no place ${id}`); };
  if (!GUIDE_HOME[TOUR_GUIDE]) bad(`tour: no guide ${TOUR_GUIDE}`);
  for (const id of Object.keys(TOUR_PLACES)) placeOk(id, 'names');
  TOUR.forEach((st, i) => {
    const at = st.id, t = st.target || {}, R = ROOMS[st.at];
    if (st.at !== 'map' && st.at !== 'room' && !R) bad(`tour ${at}: no room ${st.at}`);
    if (!st.say) bad(`tour ${at}: says nothing`);
    if (!st.next && !st.done && !st.until) bad(`tour ${at}: nothing moves it on`);
    for (const id of [t.pin, st.lock, st.move && st.move.place, st.until && st.until.select, st.until && st.until.enter, t.card].filter(Boolean)) placeOk(id, at);
    for (const f of [t.frame, st.move && st.move.frame].filter(Boolean)) if (!FRAMES[f] || f === 'city') bad(`tour ${at}: no box ${f} on the map`);
    if (st.back && !stepIds.has(st.back)) bad(`tour ${at}: goes back to unknown step ${st.back}`);
    // going into a place moves the tour on to its first step in that place's room
    if (st.until && st.until.enter) {
      const next = TOUR[i + 1], room = PLACES.find((p) => p.id === st.until.enter).room;
      if (!next || next.at !== room) bad(`tour ${at}: ${st.until.enter} opens on ${room}, but the next step is in ${next && next.at}`);
    }
    if (t.person === 'nearest' && R && !(R.people || []).some((p) => !p.guide && p.lines)) bad(`tour ${at}: nobody in ${st.at} has anything to say`);
    if (t.person && t.person !== 'nearest' && R && !(R.people || []).some((p) => p.label === t.person && p.lines)) bad(`tour ${at}: nobody called ${t.person} with something to say in ${st.at}`);
    if (t.exit && R) {
      const e = (R.exits || []).find((x) => x.side === 'back' && x.label === t.exit);
      if (!e) bad(`tour ${at}: no door "${t.exit}" in ${st.at}`);
      else if (!(R.wallItems || []).some((w) => (w.t === 'door' || w.t === 'lift') && e.x >= w.x && e.x <= w.x + (w.w || 90))) bad(`tour ${at}: no door drawn on the wall at "${t.exit}"`);
    }
    if (t.thing && R) {
      const o = (R.objects || []).find((x) => x.id === t.thing);
      if (!o) bad(`tour ${at}: no thing ${t.thing} in ${st.at}`);
      else if (!(R.furniture || []).some((f) => FURN[f.t] && o.x >= f.x && o.x <= f.x + furniture(f).w && Math.abs(o.y - f.y) < 90)) bad(`tour ${at}: nothing drawn under ${t.thing}`);
    }
  });
  if (!TOUR.some((st) => st.resume) || !TOUR[0].resume) bad('tour: it must be able to start again from its first step');
}

/* ---------- the loading bar's list of files (src/preload.json, made by tools/build_preload.mjs) ---------- */
{
  const stale = () => bad('src/preload.json is out of date: run node tools/build_preload.mjs');
  let have = null;
  try { have = JSON.parse(readFileSync(new URL('../src/preload.json', import.meta.url), 'utf8')); } catch (e) { bad('src/preload.json is missing or broken: run node tools/build_preload.mjs'); }
  if (have) {
    const want = buildPreload();
    // the same files with the same sizes; the sizes over the network are estimates, and may differ a little with the
    // version of zlib that made them
    const close = (a, b) => Math.abs(a - b) <= Math.max(256, 0.03 * b);
    const same = (a, b) => !!a && !!b && a.length === b.length && a.every((x, i) => x[0] === b[i][0] && x[1] === b[i][1] && close(x[2], b[i][2]));
    const sameCourse = (a, b) => !!a && !!b && Object.keys(a).length === Object.keys(b).length && Object.entries(b).every(([k, v]) => a[k] && a[k][0] === v[0] && close(a[k][1], v[1]));
    if (JSON.stringify(have.screens) !== JSON.stringify(want.screens) || Object.keys(want.groups).some((g) => !same(have.groups && have.groups[g], want.groups[g]))
      || !sameCourse(have.course, want.course)) stale();
  }
}

const total = TASKS.reduce((a, t) => a + t.bp, 0) + CASES.reduce((a, c) => a + c.bonus, 0);
console.log(`${TASKS.length} tasks (${TASKS.filter((t) => !t.case || t.case !== 'maya').length} outside the final case), ${CASES.length} cases, ${Object.keys(ROOMS).length} rooms, ${PLACES.length} places.`);
console.log(`About ${total.toLocaleString('en-GB')} bp to earn, before bonuses for first-time answers and favourite subjects.`);
console.log(`Questions from the course used: ${new Set(TASKS.flatMap((t) => t.steps.filter((s) => s.q).map((s) => s.q))).size} of ${Object.keys(QUESTIONS).length}.`);
{
  const used = new Set(TASKS.flatMap((t) => t.steps.filter((s) => s.type === 'lab').map((s) => s.lab)));
  const opened = new Set(Object.values(ROOMS).flatMap((r) => (r.objects || []).filter((o) => o.lab).map((o) => o.lab.key)));
  const unused = Object.keys(LABS).filter((k) => !used.has(k) && !opened.has(k));
  console.log(`The course's labs: ${used.size} of ${Object.keys(LABS).length} used in tasks, ${opened.size} opened from things in rooms${unused.length ? '; not used: ' + unused.join(', ') : ''}.`);
}
if (problems.length) { console.log('\nProblems:\n  ' + problems.join('\n  ')); process.exit(1); }
console.log('No problems found.');
