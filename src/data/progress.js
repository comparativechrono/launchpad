/* What is open, what is done and what comes next. Pure logic over the saved game. */
import { game, LEVELS } from '../core/state.js';
import { TASKS, taskById, moduleTasksOfGuide } from './tasks/index.js';
import { CASES, caseById } from './cases.js';
import { PLACES } from './places.js';
import { ROOMS, LIFTS } from './rooms.js';
import { GUIDE_HOME, guideTitle } from './guides.js';

const done = (id) => game.isDone(id);

/** How many different guides you have finished at least one task with. */
export function guidesWorkedWith() {
  const s = new Set();
  for (const t of TASKS) if (t.guide && done(t.id) && t.case !== 'maya') s.add(t.guide);
  return s;
}
export const CAPSTONE_GUIDES = 8, CAPSTONE_LEVEL = 3;
export function capstoneOpen() {
  return guidesWorkedWith().size >= CAPSTONE_GUIDES || game.level >= CAPSTONE_LEVEL;
}

/** The next step of a case, or null when it is finished. */
export function caseNext(c) { return c.steps.map((id) => taskById[id]).find((t) => !done(t.id)) || null; }
export const caseDone = (c) => c.steps.every(done);
export const caseStarted = (c) => c.steps.some(done);

export function available(t) {
  if (!t || done(t.id)) return false;
  if (t.needs && !t.needs.every(done)) return false;
  if (t.case) {
    const c = caseById[t.case];
    if (c.final && !capstoneOpen()) return false;
    const i = c.steps.indexOf(t.id);
    if (i > 0 && !done(c.steps[i - 1])) return false;
  }
  return true;
}
/** Tasks a guide offers when you talk to them (not the ones on objects). */
export function guideOffers(guideId) { return TASKS.filter((t) => t.guide === guideId && !t.at && available(t)); }
export function objectOffers(objId) { return TASKS.filter((t) => t.at === objId && available(t)); }
/** Tasks of this guide that wait on objects in the room you are in. */
export function guideObjectHints(guideId, room) {
  const ids = new Set((room.objects || []).map((o) => o.id));
  return TASKS.filter((t) => t.guide === guideId && t.at && ids.has(t.at) && available(t)).map((t) => room.objects.find((o) => o.id === t.at));
}
/** Tasks of this guide that wait on things in other rooms, anywhere in the city: [{ task, object, room, place }]. */
export function guideAwayHints(guideId, roomId) {
  const out = [];
  for (const t of TASKS) {
    if (t.guide !== guideId || !t.at || !available(t)) continue;
    const rid = Object.keys(ROOMS).find((r) => (ROOMS[r].objects || []).some((o) => o.id === t.at));
    if (!rid || rid === roomId) continue;
    out.push({ task: t, object: ROOMS[rid].objects.find((o) => o.id === t.at), room: ROOMS[rid], place: PLACES.find((p) => p.id === ROOMS[rid].place) || null });
  }
  return out;
}
export function guideProgress(g) {
  const own = moduleTasksOfGuide(g);
  return { done: own.filter((t) => done(t.id)).length, total: own.length };
}
export const careerReady = (g) => { const p = guideProgress(g); return p.total > 0 && p.done === p.total; };

/** Every room of a place: the one you arrive in, and every room of the same place you can walk or ride the lift to. */
export function roomsOf(place) {
  const out = new Set([place.room]), todo = [place.room];
  while (todo.length) {
    for (const ex of ROOMS[todo.shift()].exits || []) {
      for (const to of ex.lift ? LIFTS[ex.lift].floors.map((f) => f.room) : [ex.to]) {
        if (to !== 'map' && ROOMS[to] && ROOMS[to].place === place.id && !out.has(to)) { out.add(to); todo.push(to); }
      }
    }
  }
  return [...out];
}
export function placeTasks(place) {
  const objs = new Set(roomsOf(place).flatMap((r) => (ROOMS[r].objects || []).map((o) => o.id)));
  const capOpen = capstoneOpen();
  return TASKS.filter((t) => (t.case !== 'maya' || capOpen) && ((t.at && objs.has(t.at)) || (!t.at && t.guide && place.guides.includes(t.guide) && GUIDE_HOME[t.guide].place === place.id)));
}

/** Which places are on the map: events and the final meeting appear only when a case needs them. */
export function visiblePlaces() {
  return PLACES.filter((p) => {
    if (p.event === 'courier') { const t = taskById['c1-labels']; return available(t) || done('c1-labels'); }
    if (p.capstone) return available(taskById['cap-mdt']) || done('cap-mdt');
    return true;
  });
}

export function placeStatus(place) {
  const tasks = placeTasks(place);
  const d = tasks.filter((t) => done(t.id)).length;
  const avail = tasks.filter(available).length;
  const suggested = place.guides.some((g) => (game.save.suggested || []).includes(g));
  const nextCases = CASES.filter((c) => { const n = caseNext(c); return n && available(n) && tasks.includes(n); });
  const st = {
    done: d, total: tasks.length, avail, suggested, complete: tasks.length > 0 && d === tasks.length,
    short: place.explore ? (avail ? 'To explore · a case step' : 'To explore') : tasks.length ? `${d} of ${tasks.length} tasks` : (place.id === 'fair' ? 'Routes into the work' : ''),
    label: place.explore ? (avail ? 'A place to explore, where one of your cases continues.' : 'A place to explore.') : tasks.length ? `${d} of ${tasks.length} tasks done here${avail ? `, ${avail} ready` : ''}.` : '',
    news: avail ? String(avail) : '',
    here: game.save.lastPlace === place.id,
    caseNote: nextCases.length ? 'Your cases continue here: ' + nextCases.map((c) => c.title).join(', ') + '.' : '',
    visitNote: visitNote(place, tasks),
    // a place to explore has no tasks of its own, but cases pass through it: each step here, and how far you are with it
    caseSteps: place.explore ? tasks.filter((t) => t.case).map((t) => {
      const c = CASES.find((k) => k.id === t.case);
      return { id: t.id, title: t.title, caseTitle: c ? c.title : '', colour: c ? c.colour : '', state: done(t.id) ? 'done' : available(t) ? 'ready' : 'later' };
    }) : []
  };
  return st;
}

/* Tasks left here by guides who work somewhere else: the microscopes and the organ bath in the Teaching Laboratory,
   say. "Also here, in the Teaching Laboratory: 6 tasks from the clinical lecturer, … and the PhD student." */
const andList = (xs) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]);
function visitNote(place, tasks) {
  if (place.explore) return '';
  const visiting = tasks.filter((t) => t.at && t.guide && !t.case && !place.guides.includes(t.guide) && available(t));
  if (!visiting.length) return '';
  const roomOf = (id) => Object.values(ROOMS).find((r) => (r.objects || []).some((o) => o.id === id));
  const rooms = [...new Set(visiting.map((t) => roomOf(t.at)).filter(Boolean).map((r) => r.name.replace(/^The /, 'the ')))];
  const who = [...new Set(visiting.map((t) => t.guide))].map((g) => 'the ' + guideTitle(g, true));
  return `Also here, in ${andList(rooms)}: ${visiting.length === 1 ? 'a task' : visiting.length + ' tasks'} from ${andList(who)}.`;
}

export function guideStatus(g) {
  const p = guideProgress(g);
  const offers = TASKS.filter((t) => t.guide === g && available(t)).length;
  if (!game.save.met[g]) return 'You haven\'t met yet';
  return `${p.done} of ${p.total} of their tasks done` + (offers ? ` · ${offers} ready` : '');
}

/** Where a task is done: the place with the object it is on, or its guide's place. */
export function placeOfTask(t) {
  if (!t) return null;
  if (t.at) return PLACES.find((p) => roomsOf(p).some((r) => (ROOMS[r].objects || []).some((o) => o.id === t.at))) || null;
  return t.guide ? PLACES.find((p) => p.id === GUIDE_HOME[t.guide].place) || null : null;
}

/** A sentence about where a case goes next. */
export function whereNext(t) {
  if (!t) return '';
  const home = placeOfTask(t);
  const who = t.guide ? 'the ' + guideTitle(t.guide, true) : '';
  return `${t.title}${who ? ', with ' + who : ''}${home ? ' (' + home.name + ')' : ''}`;
}

export function totals() {
  const all = TASKS.filter((t) => t.case !== 'maya' || capstoneOpen());
  return { done: TASKS.filter((t) => done(t.id)).length, total: TASKS.length, visible: all.length, level: LEVELS[game.level] };
}
