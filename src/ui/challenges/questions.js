/* Question steps. Most are the course's own questions, by their id (QUESTIONS in data/course.js), so that the game
   and the course ask exactly the same thing and give the same feedback. Marking follows the course: numbers are read
   from "1.2 × 10^9", "1,200,000", "1.2e9" or "3/4", and short answers are checked against the course's patterns. */
import { h, rich, put, shuffled } from '../../core/util.js';
import { QUESTIONS } from '../../data/course.js';
import { sfx } from '../../core/audio.js';

// The same reading of numbers as the course website's own marking (assets/js/course.js there; MIT licence,
// © 2026 University of Cambridge: see THIRD_PARTY.md).
export function parseNumber(s) {
  let t = String(s).trim().replace(/,/g, '').replace(/\s+/g, '').replace(/[−–]/g, '-');
  t = t.replace(/(?:×|x|\*)10\^?\(?(-?\d+)\)?/i, 'e$1').replace(/%$/, '');
  const frac = t.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (frac) return parseFloat(frac[1]) / parseFloat(frac[2]);
  return /^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(t) ? parseFloat(t) : NaN;
}

function verdictEl() { return h('p', { class: 'verdict', role: 'status', 'aria-live': 'polite' }); }
const say = (v, ok, msg) => { v.className = 'verdict ' + (ok ? 'ok' : 'no'); v.textContent = msg; };

function mcq(q, api) {
  const multi = q.type === 'multi';
  const opts = q.shuffle === false ? q.options : shuffled(q.options);
  let tries = 0, solved = false;
  const list = h('div', { class: 'opts-list', role: multi ? 'group' : 'radiogroup' });
  const why = h('div', { class: 'whys' });
  const v = verdictEl();
  const check = h('button', { class: 'btn small', type: 'button', disabled: true }, multi ? 'Check my choices' : 'Check');
  const chosen = new Set();
  opts.forEach((o, i) => {
    const b = h('button', { type: 'button', class: 'opt', role: multi ? 'checkbox' : 'radio', 'aria-checked': 'false' },
      h('span', { class: 'opt-k', 'aria-hidden': 'true' }, String.fromCharCode(65 + i)), rich('span', o.text, { class: 'opt-t' }));
    b.addEventListener('click', () => {
      if (solved) return;
      if (multi) { if (chosen.has(o)) chosen.delete(o); else chosen.add(o); }
      else { chosen.clear(); chosen.add(o); }
      for (const [j, x] of [...list.children].entries()) { x.setAttribute('aria-checked', String(chosen.has(opts[j]))); x.classList.remove('right', 'wrong'); }
      check.disabled = !chosen.size; sfx('click');
    });
    list.append(b);
  });
  check.addEventListener('click', () => {
    if (solved) return;
    tries++;
    const ok = multi ? opts.every((o) => chosen.has(o) === !!o.correct) : [...chosen][0].correct;
    why.innerHTML = '';
    for (const [j, b] of [...list.children].entries()) {
      const o = opts[j];
      if (chosen.has(o)) {
        b.classList.toggle('right', !!o.correct); b.classList.toggle('wrong', !o.correct);
        if (o.why) why.append(rich('p', `<b>${String.fromCharCode(65 + j)}.</b> ${o.why}`, { class: 'why ' + (o.correct ? 'good' : 'bad') }));
      }
    }
    if (ok) {
      solved = true; sfx('right');
      say(v, true, tries === 1 ? 'Right, first time.' : 'Right.');
      if (multi) for (const [j, b] of [...list.children].entries()) { const o = opts[j]; if (!chosen.has(o) && o.why) why.append(rich('p', `<b>${String.fromCharCode(65 + j)}.</b> ${o.why}`, { class: 'why' })); }
      if (q.model) why.append(rich('div', '<b>Worked answer.</b> ' + q.model, { class: 'note good' }));
      check.hidden = true;
      api.done(tries === 1);
    } else {
      sfx('wrong'); api.miss();
      say(v, false, multi ? 'Not quite: some of those are right and some aren\'t, or one is missing. Read why, then try again.' : 'Not that one. Read why, then try again.');
    }
  });
  api.el.append(rich('div', q.text, { class: 'q-text' }), list, h('div', { class: 'q-actions' }, check, v), why);
}

function typed(q, api) {
  const num = q.type === 'num';
  let tries = 0, solved = false;
  const inp = h('input', { type: 'text', inputmode: num ? 'decimal' : 'text', 'aria-label': 'Your answer', placeholder: q.placeholder || (num ? 'A number' : 'Your answer'), autocomplete: 'off', spellcheck: 'false' });
  const v = verdictEl();
  const hint = q.hint ? rich('div', '<b>Hint.</b> ' + q.hint, { class: 'note', hidden: true }) : null;
  const model = q.model ? rich('div', '<b>Worked answer.</b> ' + q.model, { class: 'note good', hidden: true }) : null;
  const go = h('button', { class: 'btn small', type: 'button' }, 'Check');
  const hintBtn = hint ? h('button', { class: 'btn ghost small', type: 'button', onclick: () => { hint.hidden = !hint.hidden; } }, 'Hint') : null;
  const showBtn = model ? h('button', { class: 'btn ghost small', type: 'button', hidden: true, onclick: () => { model.hidden = false; showBtn.hidden = true; if (!solved) { solved = true; api.done(false); } } }, 'Show me the answer') : null;
  const check = (val) => {
    if (num) {
      const x = parseNumber(val), a = parseFloat(q.answer);
      if (!Number.isFinite(x)) return null;
      const tol = q.tolpct ? Math.abs(a) * parseFloat(q.tolpct) / 100 : parseFloat(q.tol || '0');
      return Math.abs(x - a) <= tol + 1e-12;
    }
    const s = String(val).trim().replace(/\s+/g, ' ');
    return q.accept.split('||').some((re) => new RegExp(re, 'i').test(s));
  };
  const submit = () => {
    if (solved) return;
    if (!inp.value.trim()) { say(v, false, 'Have a go first.'); return; }
    const ok = check(inp.value);
    if (ok === null) { say(v, false, 'That doesn\'t look like a number. You can write 7.5e8 or 7.5×10^8.'); return; }
    tries++;
    if (ok) {
      solved = true; sfx('right'); inp.disabled = true;
      say(v, true, tries === 1 ? 'Correct, first time.' : 'Correct.');
      if (model) model.hidden = false; go.hidden = true; if (showBtn) showBtn.hidden = true;
      api.done(tries === 1);
    } else {
      sfx('wrong'); api.miss();
      say(v, false, tries >= 2 ? 'Not quite. Try the hint, or see the worked answer.' : 'Not quite. Try again.');
      if (tries >= 2 && showBtn) showBtn.hidden = false;
      if (tries >= 1 && hint) hint.hidden = false;
    }
  };
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
  go.addEventListener('click', submit);
  put(api.el, rich('div', q.text, { class: 'q-text' }), h('div', { class: 'q-input' }, inp, q.unit ? h('span', { class: 'unit' }, q.unit) : null),
    h('div', { class: 'q-actions' }, go, hintBtn, showBtn, v), hint, model);
  setTimeout(() => inp.focus(), 60);
}

/** A question from the course by id, with optional changes (for example a game-specific lead-in). */
function fromCourse(step, api) {
  const base = QUESTIONS[step.q];
  if (!base) { api.el.append(h('p', null, 'Missing question ' + step.q)); api.done(true); return; }
  const q = Object.assign({}, base, step.text ? { text: step.text } : {}, step.lead ? { text: `<span class="lead">${step.lead}</span> ` + base.text } : {});
  if (q.type === 'mcq' || q.type === 'multi') mcq(q, api);
  else if (q.type === 'num' || q.type === 'short') typed(q, api);
  else { info({ html: q.text + (q.model ? '<div class="note good"><b>One good answer.</b> ' + q.model + '</div>' : '') }, api); }
}

function info(step, api) {
  api.el.append(rich('div', step.html, { class: 'info' }));
  api.done(true);
}

/** Put things in order: drag them, or use the arrow buttons (which also work from the keyboard). */
function order(step, api) {
  let items = shuffled(step.items.map((t, i) => ({ t, i })));
  while (items.every((x, k) => x.i === k) && items.length > 1) items = shuffled(items);
  let tries = 0, solved = false, dragging = null;
  const list = h('ol', { class: 'order-list' });
  const v = verdictEl();
  const exp = step.explain ? rich('div', step.explain, { class: 'note good', hidden: true }) : null;
  function draw() {
    list.innerHTML = '';
    items.forEach((it, k) => {
      const up = h('button', { type: 'button', class: 'mv', 'aria-label': 'Move up', disabled: k === 0 || solved ? true : null, onclick: () => { [items[k - 1], items[k]] = [items[k], items[k - 1]]; sfx('click'); draw(); list.children[k - 1].querySelector('.mv').focus(); } }, '↑');
      const down = h('button', { type: 'button', class: 'mv', 'aria-label': 'Move down', disabled: k === items.length - 1 || solved ? true : null, onclick: () => { [items[k + 1], items[k]] = [items[k], items[k + 1]]; sfx('click'); draw(); const b = list.children[k + 1].querySelectorAll('.mv')[1]; if (b) b.focus(); } }, '↓');
      const li = h('li', { class: 'order-item', draggable: solved ? null : 'true' }, h('span', { class: 'grip', 'aria-hidden': 'true' }, '⋮⋮'), rich('span', it.t, { class: 'order-t' }), h('span', { class: 'mvs' }, up, down));
      li.addEventListener('dragstart', (e) => { dragging = k; li.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(k)); });
      li.addEventListener('dragend', () => li.classList.remove('drag'));
      li.addEventListener('dragover', (e) => { e.preventDefault(); });
      li.addEventListener('drop', (e) => { e.preventDefault(); if (dragging === null || dragging === k) return; const [m] = items.splice(dragging, 1); items.splice(k, 0, m); dragging = null; sfx('click'); draw(); });
      list.append(li);
    });
  }
  const go = h('button', { class: 'btn small', type: 'button', onclick: () => {
    if (solved) return; tries++;
    const ok = items.every((x, k) => x.i === k);
    [...list.children].forEach((li, k) => { li.classList.toggle('right', items[k].i === k); li.classList.toggle('wrong', items[k].i !== k); });
    if (ok) { solved = true; sfx('right'); say(v, true, tries === 1 ? 'Right order, first time.' : 'That\'s the right order.'); go.hidden = true; if (exp) exp.hidden = false; draw(); [...list.children].forEach((li) => li.classList.add('right')); api.done(tries === 1); }
    else { sfx('wrong'); api.miss(); const n = items.filter((x, k) => x.i === k).length; say(v, false, `${n} of ${items.length} are in the right place. The green ones are right; move the others.`); }
  } }, 'Check the order');
  put(api.el, rich('div', step.text, { class: 'q-text' }), h('p', { class: 'muted small' }, 'Drag the cards, or use the arrows.'), list, h('div', { class: 'q-actions' }, go, v), exp);
  draw();
}

/** Sort things into groups: choose a group for each card. */
function sort(step, api) {
  const items = shuffled(step.items);
  const pick = new Map(), rows = new Map();
  let tries = 0, solved = false;
  const v = verdictEl();
  const exp = step.explain ? rich('div', step.explain, { class: 'note good', hidden: true }) : null;
  const table = h('div', { class: 'sort-list' });
  items.forEach((it) => {
    const row = h('div', { class: 'sort-row' }, rich('span', it.text, { class: 'sort-t' }));
    const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Group for: ' + it.text.replace(/<[^>]*>/g, '') });
    step.bins.forEach((b) => {
      const btn = h('button', { type: 'button', class: 'seg-b', role: 'radio', 'aria-checked': 'false' }, b);
      btn.addEventListener('click', () => { if (solved) return; pick.set(it, b); for (const x of seg.children) x.setAttribute('aria-checked', String(x === btn)); row.classList.remove('right', 'wrong'); sfx('click'); });
      seg.append(btn);
    });
    row.append(seg); table.append(row); rows.set(it, row);
  });
  const go = h('button', { class: 'btn small', type: 'button', onclick: () => {
    if (solved) return;
    if (pick.size < items.length) { say(v, false, 'Choose a group for every card first.'); return; }
    tries++;
    let right = 0;
    for (const it of items) { const ok = pick.get(it) === it.bin, row = rows.get(it); if (ok) right++; row.classList.toggle('right', ok); row.classList.toggle('wrong', !ok); }
    if (right === items.length) { solved = true; sfx('right'); say(v, true, tries === 1 ? 'All sorted, first time.' : 'All sorted.'); go.hidden = true; if (exp) exp.hidden = false; for (const it of items) if (it.why) rows.get(it).append(rich('p', it.why, { class: 'why' })); api.done(tries === 1); }
    else { sfx('wrong'); api.miss(); say(v, false, `${right} of ${items.length} right. The ones marked in red are in the wrong group.`); }
  } }, 'Check');
  put(api.el, rich('div', step.text, { class: 'q-text' }), table, h('div', { class: 'q-actions' }, go, v), exp);
}

function custom(step, api) {
  if (step.type === 'mcq' || step.type === 'multi') mcq(step, api); else typed(step, api);
}

export const QUESTION_STEPS = { q: fromCourse, mcq: custom, multi: custom, num: custom, short: custom, info, order, sort };
export { mcq as mcqStep, typed as typedStep };
