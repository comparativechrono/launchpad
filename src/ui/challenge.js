/* A task: the brief, one or more steps (questions from the course, or a hands-on step such as building a strand of
   DNA or reading a gel), and the sign-off. Each task shows which subjects it uses and which A-level specification
   points it covers, as every chapter of the course does. */
import { h, rich, fmt } from '../core/util.js';
import { game } from '../core/state.js';
import { SUBJECTS, SPECS } from '../data/course.js';
import { openModal } from './modal.js';
import { sfx } from '../core/audio.js';
import { STEP_TYPES } from './challenges/index.js';
import { guideTitle } from '../data/guides.js';
import { guidePic } from './portrait.js';
import { createLabSession } from './labpop.js';
import { backToLab } from './challenges/lab.js';

export const FIRST_TRY_BONUS = 20;
export function rewardFor(task) {
  const fav = game.save && game.save.player ? game.save.player.fav : null;
  const boost = fav && task.strands && task.strands.includes(fav);
  return { bp: Math.round(task.bp * (boost ? 1.2 : 1)), boost };
}
export const chips = (strands) => h('ul', { class: 'chips' }, ...(strands || []).map((s) => h('li', { class: 'chip ' + s }, SUBJECTS[s].name)));
export function specList(spec) {
  return h('ul', { class: 'spec-list' }, ...(spec || []).map(([k, ref, what]) => {
    const sp = SPECS[k];
    return h('li', null, h('b', null, `${sp.board} ${sp.subject}`), ' ', h('span', { class: 'mono' }, ref), what ? h('span', { class: 'muted' }, ' · ' + what) : null);
  }));
}

/** Open a task. Resolves with { done: bool, bp } when the dialog closes. */
export function runTask(task, { onDone } = {}) {
  return new Promise((resolve) => {
    // an activity (in a place to explore) is played the same way, but earns nothing and is never recorded
    const act = !!task.activity;
    const { bp, boost } = act ? { bp: 0, boost: false } : rewardFor(task);
    const already = !act && game.isDone(task.id);
    const head = h('header', { class: 'task-head' },
      h('p', { class: 'eyebrow' }, task.kicker || (task.guide ? 'With the ' + guideTitle(task.guide, true) : 'Task')),
      h('h2', null, task.title),
      h('div', { class: 'task-meta' }, chips(task.strands), act ? h('span', { class: 'bp-pill activity' }, 'Just for interest: no base pairs')
        : h('span', { class: 'bp-pill' + (boost ? ' boost' : '') }, `+${fmt(bp)} bp`, boost ? h('span', { class: 'small' }, ' favourite subject') : null)));
    const body = h('div', { class: 'task-body' });
    const foot = h('footer', { class: 'task-foot' });
    const wrap = h('div', { class: 'task' }, head, body, foot);
    let firstTry = true, finished = false, stepIndex = -1;
    // the labs this task opens stay open, off screen, until the task closes (ui/labpop.js)
    const labs = createLabSession();
    const m = openModal(wrap, { label: task.title, wide: true, cls: 'task-modal', onClose: () => { labs.destroyAll(); resolve({ done: finished, bp }); } });

    function brief() {
      body.innerHTML = ''; foot.innerHTML = '';
      const who = task.guide ? guidePic(task.guide, 480, { class: 'task-who', width: 96, height: 96 }) : null;
      body.append(h('div', { class: 'task-brief' }, who, h('div', null, ...[].concat(task.brief || []).map((p) => rich('p', p)))));
      if (task.spec && task.spec.length) body.append(h('details', { class: 'task-spec' }, h('summary', null, 'Where this is in your A levels'), specList(task.spec)));
      if (already) body.append(h('p', { class: 'note good' }, 'You have already done this task. You can do it again for practice, but it won\'t earn base pairs twice.'));
      foot.append(h('button', { class: 'btn', type: 'button', autofocus: true, onclick: () => { sfx('click'); step(0); } }, task.startLabel || 'Start'));
    }
    function step(i) {
      stepIndex = i;
      const st = task.steps[i];
      body.innerHTML = ''; foot.innerHTML = '';
      const type = st.q ? 'q' : st.type;
      const ctx = { task, session: labs };
      // after a step in a lab, the questions that follow can send you back to it, as the course's labs sit beside them
      const again = type !== 'lab' ? backToLab(task, i, ctx) : null;
      if (task.steps.length > 1 || again) body.append(h('div', { class: 'step-top' }, task.steps.length > 1 ? h('p', { class: 'step-n' }, `Step ${i + 1} of ${task.steps.length}`) : h('span'), again));
      const box = h('div', { class: 'step' }); body.append(box);
      const render = STEP_TYPES[type];
      if (!render) { box.append(h('p', null, 'Missing step type: ' + type)); return; }
      const nextBtn = h('button', { class: 'btn', type: 'button', hidden: true }, i < task.steps.length - 1 ? 'Next step' : 'Finish');
      nextBtn.addEventListener('click', () => { sfx('click'); if (i < task.steps.length - 1) step(i + 1); else finish(); });
      foot.append(nextBtn);
      render(st, Object.assign(ctx, {
        el: box,
        done(first) { if (!first) firstTry = false; nextBtn.hidden = false; nextBtn.focus({ preventScroll: true }); },
        miss() { firstTry = false; }
      }));
      body.scrollTop = 0; m.card.scrollTop = 0;
    }
    function finish() {
      body.innerHTML = ''; foot.innerHTML = '';
      let res = null;
      if (act) {
        finished = true; sfx('right');
        body.append(h('div', { class: 'task-done' }, h('h3', null, 'Well done'), task.after ? rich('p', task.after) : null,
          h('p', { class: 'muted small' }, 'Activities don\'t count towards your genome. Try them again whenever you like.')));
      } else if (!already) {
        const total = bp + (firstTry ? FIRST_TRY_BONUS : 0);
        res = game.complete(task, total, firstTry);
        finished = true;
        sfx('bp');
        body.append(h('div', { class: 'task-done' },
          h('div', { class: 'done-burst', 'aria-hidden': 'true' }, '+' + fmt(total)),
          h('h3', null, 'Task done'),
          h('p', null, `Your genome grows by ${fmt(bp)} base pairs` + (firstTry ? `, and ${FIRST_TRY_BONUS} more for getting every step right first time.` : '.')),
          task.after ? h('div', { class: 'task-after' }, task.guide ? guidePic(task.guide, 480, { width: 64, height: 64 }) : null, rich('p', task.after)) : null,
          res && res.levelUp ? h('p', { class: 'note career' }, h('b', null, 'You are now a ' + res.levelUp.name + '. '), res.levelUp.fact) : null));
      } else {
        body.append(h('div', { class: 'task-done' }, h('h3', null, 'Practice done'), task.after ? rich('p', task.after) : null));
      }
      foot.append(h('button', { class: 'btn', type: 'button', autofocus: true, onclick: () => m.close('done') }, 'Carry on'));
      foot.querySelector('button').focus();
      if (onDone && res) onDone(res);
    }
    if (task.noBrief) step(0); else brief();
    void stepIndex;
  });
}
