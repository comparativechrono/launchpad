/* A step done in one of the course's labs: the microscope, the 3D viewer, the organ bath or the ECG.

   { type: 'lab', lab: 'm08:liver', text: '<p>…</p>', todo: ['m8-liv-pt', 'm8-liv-cv'], slide?, title?, instance?, cfg? }
   slide puts one slide only on the microscope; title names the lab in its pop-up.

   The step shows what to do and a button that opens the lab in a pop-up (ui/labpop.js). Each thing to do is one of
   the course's steps, and ticks itself when the lab sees it done, as in the course. The step is finished when
   everything the lab can tick is ticked; the rest is for the player to tick, or not. If the lab can't run here (no
   WebGL, say), everything can be ticked by hand, or the player can carry on without it. Ticks are kept with the
   saved game, so a task left half way through doesn't send you back to count the cells again. */
import { h, rich } from '../../core/util.js';
import { game } from '../../core/state.js';
import { sfx } from '../../core/audio.js';
import { labByKey, LAB_KINDS, todoItem, stepConfig, stepInstance } from '../../data/labs.js';
import { createChecklist, openLabPopup, labIcon } from '../labpop.js';

/** Where a task's ticks are kept. */
export function tickStore(task) {
  const s = game.save;
  if (!s) return {};
  const all = s.labTicks || (s.labTicks = {});
  return all[task.id] || (all[task.id] = {});
}

/* Each lab step of a task, while the task is open: its checklist, and how to open its lab again. */
const live = new WeakMap();

/** Open the lab of a lab step (from the step, or from a later step of the same task). */
function openFor(st, ctx, state) {
  const lab = labByKey(st.lab);
  state.opened = true;
  state.list.refresh();
  openLabPopup({
    key: st.lab, cfg: stepConfig(st), instance: stepInstance(st),
    eyebrow: ctx.task ? ctx.task.title : null, title: st.title || (lab.config && lab.config.title) || lab.title,
    checklist: state.list, session: ctx.session,
    onClose: (inst) => { state.failed = state.failed || inst.failed(); state.list.refresh(); state.update(); }
  });
}

export const LAB_STEP = {
  lab(st, ctx) {
    const { el, done, task } = ctx;
    const lab = labByKey(st.lab), kind = lab ? LAB_KINDS[lab.kind] : null;
    if (!lab) { el.append(h('p', { class: 'note bad' }, 'This lab is missing: ' + st.lab)); done(true); return; }
    const items = (st.todo || []).map(todoItem);
    const state = { opened: false, failed: false, finished: false, update: () => {} };
    state.list = createChecklist(items, task ? tickStore(task) : {}, {
      canTick: (it) => !it.auto || state.opened || state.failed,
      onChange: () => { game.persist(); state.update(); }
    });
    const openBtn = h('button', { class: 'btn lab-open', type: 'button' }, labIcon(lab.kind), h('span', null, st.button || kind.open));
    openBtn.addEventListener('click', () => { sfx('open'); openFor(st, ctx, state); });
    const status = h('p', { class: 'lab-status', role: 'status' });
    const skip = h('p', { class: 'note lab-skip', hidden: true }, 'This lab can\'t run here, so you can tick the steps yourself, or carry on without it. ',
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => finish() }, 'Carry on without it'));
    const view = state.list.view();
    el.append(h('div', { class: 'lab-step' },
      st.text ? rich('div', st.text, { class: 'lab-step-text' }) : null,
      h('div', { class: 'lab-launch' }, openBtn),
      h('h3', { class: 'todo-h' }, 'What to do', state.list.required ? h('span', { class: 'muted small' }, ' · the steps tick themselves as you do them') : null),
      view, status, skip));
    function finish(quiet) {
      if (state.finished) return;
      state.finished = true;
      if (!quiet) sfx('right');
      done(true);
      update();
    }
    function update(quiet) {
      const n = state.list.count(), t = state.list.required;
      const ready = t ? state.list.complete() : state.opened;
      status.className = 'lab-status' + (ready ? ' ok' : '');
      status.textContent = ready ? '✓ All done.' : state.finished ? 'Carrying on without the lab.' : t ? `${n} of ${t} done.` : `Open ${kind.the} to go on.`;
      skip.hidden = !(state.failed && !ready && !state.finished);
      if (ready && !state.finished) finish(quiet);
    }
    state.update = () => update();
    live.set(st, state);
    // for tools/selftest.js, which plays the step by sending the events the lab would send
    el.labTest = { emit: (name, value) => state.list.event(name, value) };
    update(true);   // done already, on a second go at the task: no fanfare
  }
};

/** For a step after a lab step in the same task: a button back to that lab. */
export function backToLab(task, i, ctx) {
  for (let j = i - 1; j >= 0; j--) {
    const st = task.steps[j];
    if (st.type !== 'lab') continue;
    const state = live.get(st), lab = labByKey(st.lab);
    if (!state || !lab) return null;
    const b = h('button', { class: 'btn ghost small lab-again', type: 'button' }, labIcon(lab.kind), h('span', null, LAB_KINDS[lab.kind].again));
    b.addEventListener('click', () => { sfx('open'); openFor(st, ctx, state); });
    return b;
  }
  return null;
}
