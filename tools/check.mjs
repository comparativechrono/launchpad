// Checks the game's content for mistakes that would only show up in play: a task that asks a question the course
// doesn't have, a case step that doesn't exist, an object that offers a task in a room that isn't there, furniture
// with an unknown type, or a person standing inside a desk. Run it after changing anything in src/data:
//
//     node tools/check.mjs
//
// It prints what it finds and exits with an error if anything is wrong.
import { QUESTIONS, ETHICS, SPECS, CAREERS } from '../src/data/course.js';
import { TASKS, taskById } from '../src/data/tasks/index.js';
import { CASES } from '../src/data/cases.js';
import { ROOMS } from '../src/data/rooms.js';
import { PLACES } from '../src/data/places.js';
import { GUIDE_HOME } from '../src/data/guides.js';
import { ACTIVITIES } from '../src/data/activities.js';
import { LANDMARKS } from '../src/data/landmarks.js';
import { FRAMES } from '../src/world/mapdata.js';
import { FURN, furniture, roomBackground } from '../src/world/art.js';
import { STEP_TYPES_LIST } from './step-types.mjs';

const problems = [];
const bad = (m) => problems.push(m);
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
  }
}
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
for (const p of PLACES) if (p.explore && TASKS.some((t) => t.at && (ROOMS[p.room].objects || []).some((o) => o.id === t.at))) bad(`place ${p.id} is for exploring but has a task`);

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

// furniture types, exits, and people standing in furniture
for (const [rid, r] of Object.entries(ROOMS)) {
  const blocks = [];
  for (const it of r.furniture || []) {
    if (!FURN[it.t]) { bad(`${rid}: unknown furniture ${it.t}`); continue; }
    const f = furniture(it);
    if (f.solid !== false && !f.flat) blocks.push({ x: it.x + (f.foot ? f.foot.x : 0), y: it.y, w: f.foot ? f.foot.w : f.w, h: f.d, t: it.t });
    if (it.x < 0 || it.x + f.w > r.w || it.y + f.d > r.h) bad(`${rid}: ${it.t} at ${it.x},${it.y} sticks out of the room`);
  }
  for (const w of r.walls || []) blocks.push({ x: w.x, y: w.y, w: w.w, h: w.h, t: 'wall' });
  for (const e of r.exits || []) if (e.to !== 'map' && !ROOMS[e.to]) bad(`${rid}: exit to unknown room ${e.to}`);
  const inBlock = (x, y) => blocks.find((b) => x + 10 > b.x && x - 10 < b.x + b.w && y + 5 > b.y && y - 5 < b.y + b.h);
  for (const p of r.people || []) for (const [x, y] of p.path) {
    const b = inBlock(x, y);
    // people marked aboard are meant to be in something: a punt on the river
    if (b && !(p.aboard && b.t === p.aboard)) bad(`${rid}: ${p.guide || p.label} stands at ${x},${y}, inside a ${b.t}`);
    if (p.aboard && (!b || b.t !== p.aboard)) bad(`${rid}: ${p.guide || p.label} should be aboard a ${p.aboard} at ${x},${y}`);
    if (y < (r.wallH ?? 150) + 8) bad(`${rid}: ${p.guide || p.label} stands in the back wall at ${x},${y}`);
  }
  const sp = r.spawn; if (sp && inBlock(sp[0], sp[1])) bad(`${rid}: the spawn point is inside furniture`);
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

const total = TASKS.reduce((a, t) => a + t.bp, 0) + CASES.reduce((a, c) => a + c.bonus, 0);
console.log(`${TASKS.length} tasks (${TASKS.filter((t) => !t.case || t.case !== 'maya').length} outside the final case), ${CASES.length} cases, ${Object.keys(ROOMS).length} rooms, ${PLACES.length} places.`);
console.log(`About ${total.toLocaleString('en-GB')} bp to earn, before bonuses for first-time answers and favourite subjects.`);
console.log(`Questions from the course used: ${new Set(TASKS.flatMap((t) => t.steps.filter((s) => s.q).map((s) => s.q))).size} of ${Object.keys(QUESTIONS).length}.`);
if (problems.length) { console.log('\nProblems:\n  ' + problems.join('\n  ')); process.exit(1); }
console.log('No problems found.');
