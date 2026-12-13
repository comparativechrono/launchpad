/* The pop-up a lab opens in: the course's microscope, 3D viewer, organ bath or ECG, nearly the size of the screen.

   In a task, the pop-up has the task's list of what to do beside the lab. The course's steps tick themselves when the
   lab sees them done (data/labs.js, labs/conditions.js). Anything the lab can't see is ticked by hand, as in the
   course, and so is anything at all once the lab has been opened, for anyone who can't use it. Opened from a thing
   in a room, just to look, the pop-up has notes about what is on the slide instead.

   A task keeps its labs open while it runs (a lab session), so going back to the microscope between questions finds
   the slide where you left it. Everything is cleaned up when the task closes. */
import { h, rich } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { openModal, toast } from './modal.js';
import { mountLab } from '../labs/host.js';
import { meets } from '../labs/conditions.js';
import { labByKey, LAB_KINDS } from '../data/labs.js';

/** The labs a task has open: kept while the task runs, destroyed when it closes. */
export function createLabSession() {
  const open = new Map();
  return {
    get: (instance) => open.get(instance) || null,
    set: (instance, inst) => open.set(instance, inst),
    destroyAll() { for (const inst of open.values()) inst.destroy(); open.clear(); }
  };
}

const plain = (html) => String(html).replace(/<[^>]+>/g, '');

/**
 * A list of things to do in a lab, ticked by the lab's events or by hand.
 * items: from todoItem(); ticks: an object to keep the ticks in (id -> 1), saved with the game.
 * canTick(item): may this item be ticked by hand now?  onChange(): after any tick.
 */
export function createChecklist(items, ticks, { canTick = () => true, onChange = () => {} } = {}) {
  const watchers = new Set();
  const isDone = (it) => !!ticks[it.id];
  const required = items.filter((it) => it.required);
  const list = {
    items, isDone,
    required: required.length,
    count: () => required.filter(isDone).length,
    complete: () => required.every(isDone),
    set(it, on) {
      if (!!ticks[it.id] === on) return;
      if (on) ticks[it.id] = 1; else delete ticks[it.id];
      list.refresh();
      onChange();
    },
    /** An event from the lab: tick whatever it completes. Returns how many it ticked. */
    event(name, value) {
      let n = 0;
      for (const it of items) if (!isDone(it) && it.auto && meets(it.auto, name, value)) { list.set(it, true); n++; }
      return n;
    },
    refresh() { for (const f of watchers) f(); },
    watch(f) { watchers.add(f); return () => watchers.delete(f); },
    /** A view of the list, kept up to date until view.detach() is called. */
    view() {
      const ol = h('ol', { class: 'todo' });
      const rows = items.map((it) => {
        const tick = h('button', { class: 'todo-tick', type: 'button' });
        tick.addEventListener('click', () => { if (!tick.disabled) { sfx('click'); list.set(it, !isDone(it)); } });
        const text = rich('div', it.text.replace(/^(Optional|If you have time)\s*:\s*(\w?)/i, (m, a, c) => c.toUpperCase()), { class: 'todo-t' });
        if (it.optional) text.prepend(h('span', { class: 'todo-tag' }, 'If you have time'), ' ');
        else if (!it.auto) text.prepend(h('span', { class: 'todo-tag hand' }, 'Tick it yourself'), ' ');
        const li = h('li', { class: 'todo-i' + (it.auto ? ' auto' : ' hand') + (it.optional ? ' optional' : '') }, tick, text);
        ol.append(li);
        return { it, li, tick };
      });
      const paint = () => {
        for (const { it, li, tick } of rows) {
          const on = isDone(it);
          li.classList.toggle('done', on);
          tick.setAttribute('aria-pressed', String(on));
          tick.disabled = !on && !canTick(it);
          tick.setAttribute('aria-label', (on ? 'Done: ' : 'Not done yet: ') + plain(it.text));
          tick.title = on ? 'Done' : tick.disabled ? 'This ticks itself when you do it in the lab' : it.auto
            ? 'This ticks itself when you do it in the lab. If the lab isn\'t working for you, you can tick it yourself.' : 'Tick this when you\'ve done it';
        }
      };
      paint();
      ol.detach = list.watch(paint);
      return ol;
    }
  };
  return list;
}

/* A small picture of each kind of lab, for its buttons and its pop-up. */
const ICONS = {
  scope: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 28h18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M20 27c4-3 5-9 1-13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><rect x="9" y="3" width="6" height="13" rx="2" transform="rotate(-28 12 10)" fill="currentColor"/><path d="M10 20h10" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="15" cy="16" r="2.2" fill="currentColor"/></svg>',
  mol3d: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 9l9 5 7-6M17 14l-2 9 9 2M15 23l-8 2" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="8" cy="9" r="3.4" fill="#c8102e"/><circle cx="17" cy="14" r="3.4" fill="currentColor"/><circle cx="24" cy="8" r="2.8" fill="#1f5fd1"/><circle cx="15" cy="23" r="3" fill="#17803a"/><circle cx="24" cy="25" r="2.6" fill="#e08a00"/><circle cx="7" cy="25" r="2.4" fill="currentColor"/></svg>',
  organbath: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2v6" stroke="currentColor" stroke-width="2"/><rect x="9" y="8" width="14" height="21" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="11" y="15" width="10" height="12" rx="2" fill="#bfe3f7"/><path d="M16 8v8" stroke="currentColor" stroke-width="1.5"/><rect x="14.5" y="16" width="3" height="8" rx="1.5" fill="#d9707f"/></svg>',
  ecg: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="5" width="28" height="22" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M4 18h6l2-3 2 3h1l2-10 2 14 2-4h7" fill="none" stroke="#c8102e" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>'
};
export const labIcon = (kind) => rich('span', ICONS[kind] || ICONS.scope, { class: 'lab-ic' });

/* A loading bar over a lab while its files arrive (labs/host.js fetches them first, and says how much has come),
   then "Nearly ready" until the lab has something on screen. It waits a moment before it appears, so that a lab
   whose files are already here doesn't flash it. */
function labCover(kind, the) {
  const fill = h('i'), pc = h('span', { class: 'lab-cover-pc' }), what = h('span', null, 'Loading ' + the);
  const el = h('div', { class: 'lab-cover', role: 'progressbar', 'aria-label': 'Loading ' + the, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0', hidden: true },
    h('div', { class: 'lab-cover-in' }, labIcon(kind), h('p', { class: 'lab-cover-t' }, what, pc), h('div', { class: 'lab-cover-bar' }, fill)));
  let n = 0, over = false;
  const appear = setTimeout(() => { if (!over) el.hidden = false; }, 180);
  return {
    el,
    set(p) {
      n = Math.max(n, Math.floor(p * 100));
      fill.style.width = n + '%'; pc.textContent = n + '%';
      el.setAttribute('aria-valuenow', String(n)); el.setAttribute('aria-valuetext', n + '% loaded');
    },
    almost() { if (over) return; fill.style.width = '100%'; pc.textContent = ''; what.textContent = 'Nearly ready…'; el.setAttribute('aria-valuetext', 'Nearly ready'); el.classList.add('almost'); },
    done() {
      if (over) return;
      over = true; clearTimeout(appear);
      if (el.hidden) { el.remove(); return; }
      el.classList.add('gone');
      setTimeout(() => el.remove(), 300);
    }
  };
}

/**
 * Open a lab in a pop-up. Returns { close, inst }.
 *   key        the lab (a key of LABS)          cfg       its settings        instance  where its state is kept
 *   eyebrow    the small line above the title   title     the lab's title
 *   checklist  the task's list of what to do (createChecklist), or nothing, just to look
 *   side       nodes for the side panel when there is no checklist (notes about a slide, say)
 *   session    a task's lab session, which keeps the lab open after the pop-up closes
 *   onClose(inst)
 */
export function openLabPopup({ key, cfg, instance, eyebrow, title, checklist, side, session, onClose }) {
  const lab = labByKey(key), kind = lab ? LAB_KINDS[lab.kind] : null;
  const labBox = h('div', { class: 'labpop-lab' });
  const head = h('header', { class: 'labpop-head' }, labIcon(lab && lab.kind),
    h('div', { class: 'labpop-titles' }, eyebrow ? h('p', { class: 'eyebrow' }, eyebrow) : null, h('h2', null, title || (kind ? kind.name : 'Lab'))));
  const narrow = window.matchMedia('(max-width: 760px)').matches;
  let sideBox = null, m = null, listView = null, unwatch = null;
  const count = h('span', { class: 'labpop-count' }), nextUp = h('span', { class: 'labpop-next' });
  const allDone = h('div', { class: 'labpop-done', hidden: true },
    h('p', null, h('b', null, 'All done. '), 'Look round for as long as you like, then go back to the task.'),
    h('button', { class: 'btn', type: 'button', onclick: () => { sfx('click'); m.close('done'); } }, 'Back to the task'));
  if (checklist) {
    listView = checklist.view();
    // on a phone the list starts folded, to leave the lab the room, with the next thing to do showing under its title
    const det = h('details', { class: 'labpop-todo' }, h('summary', null, h('span', { class: 'labpop-sum-t' }, 'What to do'), count, nextUp), listView);
    det.open = !narrow;
    sideBox = h('aside', { class: 'labpop-side' }, det, allDone);
  } else if (side && side.length) {
    const det = h('details', { class: 'labpop-todo' }, h('summary', null, h('span', { class: 'labpop-sum-t' }, 'About this')), h('div', { class: 'labpop-notes' }, ...side));
    det.open = !narrow;
    sideBox = h('aside', { class: 'labpop-side notes' }, det);
  }
  const wrap = h('div', { class: 'labpop' }, head, h('div', { class: 'labpop-main' + (sideBox ? '' : ' solo') }, sideBox, labBox));
  const paint = () => {
    if (!checklist) return;
    const n = checklist.count(), t = checklist.required;
    count.textContent = t ? `${n} of ${t} done` : '';
    const next = checklist.items.find((it) => !checklist.isDone(it) && !it.optional);
    nextUp.textContent = next ? 'Next: ' + plain(next.text).replace(/^(Optional|If you have time)\s*:\s*/i, '') : '';
    // (focus stays in the lab, where the player is working: the message saying it's all done is read out as well)
    allDone.hidden = !(t && checklist.complete());
  };
  const onEvent = (name, value) => {
    if (!checklist) return;
    if (checklist.event(name, value)) {
      sfx('right');
      toast(checklist.complete() ? 'All done' : `${checklist.count()} of ${checklist.required} done`, { kind: 'good', icon: '✓', ms: 2200 });
    }
  };
  let inst = null;
  m = openModal(wrap, {
    label: title || (kind ? kind.name : 'Lab'), cls: 'lab-modal',
    onClose: () => {
      if (listView) listView.detach();
      if (unwatch) unwatch();
      if (session) inst.hide(); else inst.destroy();
      if (onClose) onClose(inst);
    }
  });
  m.card.parentElement.classList.add('lab-shade');
  inst = session ? session.get(instance) : null;
  if (inst) inst.show(labBox, onEvent);
  else {
    inst = mountLab(key, { parent: labBox, cfg, instance, onEvent });
    if (session) session.set(instance, inst);
  }
  // until the lab has something to show, a bar over it while its files arrive (labCover)
  if (inst.loading()) {
    const cover = labCover(lab ? lab.kind : 'scope', kind ? kind.the : 'the lab');
    labBox.append(cover.el);
    cover.set(inst.progress());
    inst.watchProgress(cover.set);
    inst.ready.then(cover.almost);
    inst.drawn.then(cover.done, cover.done);
  }
  if (checklist) unwatch = checklist.watch(paint);
  paint();
  return { close: (w) => m.close(w), inst, card: m.card };
}
