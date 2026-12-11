/* The ethics step. Each module of the course has a dilemma with no single right answer: read it, say what you
   think, then look at it through the theories in the ethics toolkit (the same "lenses" as the course's ethics lab).
   The marked part is the last one: recognising which theory an argument uses. */
import { h, rich } from '../../core/util.js';
import { ETHICS } from '../../data/course.js';
import { sfx } from '../../core/audio.js';
import { mcqStep } from './questions.js';
import { game } from '../../core/state.js';

export const THEORY = {
  utilitarian: { name: 'Utilitarianism', who: 'Bentham and Mill', col: 'bio' },
  kant: { name: 'Kantian ethics', who: 'Kant', col: 'chem' },
  virtue: { name: 'Virtue ethics', who: 'Aristotle', col: 'cs' },
  principles: { name: 'The four principles', who: 'Beauchamp and Childress', col: 'disc' },
  naturallaw: { name: 'Natural law', who: 'Aquinas', col: 'maths' },
  situation: { name: 'Situation ethics', who: 'Fletcher', col: 'ethics' }
};

function ethics(step, api) {
  const lab = ETHICS[step.module];
  if (!lab) { api.el.append(h('p', null, 'Missing ethics lab ' + step.module)); api.done(true); return; }
  const el = api.el;
  const head = h('div', { class: 'eth-scenario' }, h('h3', null, lab.title), rich('div', lab.scenario), h('p', { class: 'eth-q' }, lab.question));
  const choose = h('div', { class: 'eth-choices', role: 'group', 'aria-label': 'What do you think?' });
  const lensBox = h('div', { class: 'eth-lenses', hidden: true });
  const after = h('div');
  el.append(head, h('p', { class: 'muted small' }, 'What do you think? There is no right answer to this part.'), choose, lensBox, after);
  const opened = new Set();
  for (const c of lab.choices) {
    const b = h('button', { type: 'button', class: 'btn ghost', 'aria-pressed': 'false' }, c);
    b.addEventListener('click', () => {
      for (const x of choose.children) x.setAttribute('aria-pressed', String(x === b));
      sfx('click');
      if (game.save) { game.save.flags['ethics:' + step.module] = c; game.persist(); }
      showLenses();
    });
    choose.append(b);
  }
  function showLenses() {
    if (!lensBox.hidden) return;
    lensBox.hidden = false;
    lensBox.append(h('p', null, h('b', null, 'Now look at it another way. '), 'Open at least two of these to see how each theory would think it through.'));
    const grid = h('div', { class: 'lens-grid' });
    for (const l of lab.lenses) {
      const th = THEORY[l.theory] || { name: l.theory, who: '' };
      const body = rich('div', l.text, { class: 'lens-text', hidden: true });
      const b = h('button', { type: 'button', class: 'lens-b ' + (th.col || ''), 'aria-expanded': 'false' }, h('b', null, th.name), h('span', null, th.who));
      b.addEventListener('click', () => {
        const open = body.hidden; body.hidden = !open; b.setAttribute('aria-expanded', String(open)); sfx('click');
        opened.add(l.theory); if (opened.size >= Math.min(2, lab.lenses.length)) showCheck();
      });
      grid.append(h('div', { class: 'lens' }, b, body));
    }
    lensBox.append(grid);
  }
  let checking = false;
  function showCheck() {
    if (checking) return; checking = true;
    const ck = step.check;
    if (!ck) { api.done(true); return; }
    const box = h('div', { class: 'eth-check' });
    after.append(box);
    const options = (ck.theories || Object.keys(THEORY).slice(0, 4)).map((k) => ({ text: THEORY[k].name, correct: k === ck.answer, why: ck.why && ck.why[k] }));
    mcqStep({ type: 'mcq', text: `<p class="eth-quote">“${ck.quote}”</p><p>Which way of thinking is this argument using?</p>`, options, shuffle: false }, Object.assign({}, api, { el: box }));
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

export const ETHICS_STEPS = { ethics };
