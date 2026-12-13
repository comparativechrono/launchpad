/* The course's labs in the game: the microscope, the 3D viewer, the organ bath and the ECG.

   Their settings (LABS) and the steps the course asks for in each chapter (LAB_STEPS, with the events that tick
   them) come from the course itself, in data/course.js, and the labs' scripts and files are copied from it into
   course/ (tools/copy_labs.py), so a lab in the game is the lab in the course.

   A task uses a lab with a step of type 'lab' (ui/challenges/lab.js):
     { type: 'lab', lab: 'm08:liver', text: '<p>…</p>', todo: ['m8-liv-pt', 'm8-liv-cv'] }
   where lab is a key of LABS (the module, and the lab's name in that module's page) and each item of todo is the id
   of one of the course's steps (data-task), or { text, auto } for one written for the game.

   A thing in a room can open a lab too, just to look: lab: { key, slide, label } on the object. On a microscope,
   slide puts that one slide on the stage (each microscope in the Teaching Laboratory has its own). */
import { LABS, LAB_STEPS } from './course.js';

export const LAB_KINDS = {
  scope: { name: 'The microscope', the: 'the microscope', open: 'Look down the microscope', again: 'Back to the microscope', done: 'Back to the task' },
  mol3d: { name: 'The 3D viewer', the: 'the 3D viewer', open: 'Open the 3D viewer', again: 'Back to the 3D viewer', done: 'Back to the task' },
  organbath: { name: 'The organ bath', the: 'the organ bath', open: 'Go to the organ bath', again: 'Back to the organ bath', done: 'Back to the task' },
  ecg: { name: 'The ECG', the: 'the ECG', open: 'Open the ECG', again: 'Back to the ECG', done: 'Back to the task' }
};

export const labByKey = (key) => LABS[key] || null;
export const kindOf = (key) => (LABS[key] ? LAB_KINDS[LABS[key].kind] : null);

/** One thing to do in a lab: { id, text, auto, optional, required }. An id on its own is one of the course's steps;
    { id, text } words it differently for the game, keeping the course's condition for ticking it. */
export function todoItem(t) {
  const it = typeof t === 'string' ? Object.assign({ id: t }, LAB_STEPS[t] || {}) : Object.assign({ id: t.id || t.text }, (t.id && LAB_STEPS[t.id]) || {}, t);
  it.optional = !!it.optional;
  it.required = !!it.auto && !it.optional;
  return it;
}

/** The settings of a lab, copied so that the game can change them without changing the course's. */
const copy = (x) => JSON.parse(JSON.stringify(x));
export function labConfig(key) { return copy(LABS[key].config || {}); }

/** The settings and saved state a lab step uses: on one slide only, if it names one. */
export const stepConfig = (st) => st.cfg || (st.slide ? stationConfig(st.lab, st.slide) : labConfig(st.lab));
export const stepInstance = (st) => st.instance || st.lab + (st.slide ? ':' + st.slide : '');

/** A microscope with only one slide on it, for looking round on your own: its labels, and the course's structures to
   find on that slide. */
export function stationConfig(key, slide, title) {
  const cfg = labConfig(key);
  if (LABS[key].kind === 'scope' && slide) {
    const id = (s) => (typeof s === 'string' ? s : s.id);
    cfg.slides = (cfg.slides || []).filter((s) => id(s) === slide);
    if (cfg.find) cfg.find = cfg.find.filter((f) => !f.slide || f.slide === slide);
    const st = (cfg.starts && cfg.starts[slide]) || (cfg.start && (!cfg.start.slide || cfg.start.slide === slide) ? cfg.start : null);
    cfg.start = Object.assign({ obj: 4 }, st || {}, { slide });
    delete cfg.starts;
    cfg.labels = true;
  }
  if (title) cfg.title = title;
  return cfg;
}

/** The files of the course a lab needs before it can show anything, as paths in course/: its scripts, the library
    it draws with, and what it opens first (the slide's description and index, the structure, the ECG), which is the
    one it was showing last time (saved: the lab's saved state) or else the first. Whatever else it has, it fetches
    when it is asked for, and the microscope fetches only the tiles in view, as you look. */
export function labFiles(kind, cfg, saved = () => null, sizes = {}) {
  const ids = (list) => (list || []).map((x) => (typeof x === 'string' ? x : x.id));
  const first = (list, last) => (list.includes(last) ? last : list[0]);
  const out = ['assets/js/labs/common.js', 'assets/js/labs/' + kind + '.js'];
  if (kind === 'mol3d') {
    const sc = cfg.scenes && cfg.scenes[0], st = (cfg.structures || []).filter((x) => !sc || x.key === sc.structure);
    out.push('assets/vendor/ngl/ngl.js', ...st.map((x) => 'assets/data/' + x.file));
  }
  if (kind === 'scope') {
    const id = first(ids(cfg.slides), saved('slide') || (cfg.start && cfg.start.slide));
    out.push('assets/vendor/openseadragon/openseadragon.min.js');
    if (id) out.push(`assets/slides/${id}/slide.json`, `assets/slides/${id}/tiles.idx`);
  }
  if (kind === 'ecg') {
    const id = first(ids(cfg.recordings), saved('rec'));
    const mine = Object.keys(sizes).filter((p) => p.startsWith(`assets/recordings/${id}.`));
    if (id) out.push(...(mine.length ? mine : [`assets/recordings/${id}.json`]));
  }
  return out;
}
