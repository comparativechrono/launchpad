/* The A levels tab: the specification points the course covers, from the course's data, ticked off as you do the
   tasks that cover them. Like the teachers' matrix on the website, but for you. */
import { h } from '../../core/util.js';
import { game } from '../../core/state.js';
import { SPECS, SUBJECTS } from '../../data/course.js';
import { TASKS } from '../../data/tasks/index.js';

export function render(stage) {
  const s = game.save;
  // every spec point any task covers, with the tasks that cover it
  const points = new Map();
  for (const t of TASKS) for (const [k, ref, what] of t.spec || []) {
    const key = k + '|' + ref;
    if (!points.has(key)) points.set(key, { k, ref, what, tasks: [] });
    points.get(key).tasks.push(t);
  }
  const wrap = h('div', { class: 'panel-wrap' });
  wrap.append(h('h1', null, 'Your A levels'), h('p', { class: 'lede-s' }, 'Every task in the game covers points from the A-level specifications, the same ones the course is matched to. Choose your subjects to see how much of each you have covered.'));
  const pick = h('div', { class: 'seg spec-pick', role: 'group', 'aria-label': 'Show subject' });
  const out = h('div');
  const groups = Object.entries(SPECS);
  let filter = 'all';
  for (const [k, label] of [['all', 'Everything'], ...Object.entries(SUBJECTS).map(([k2, v]) => [k2, v.name])]) {
    const b = h('button', { type: 'button', class: 'seg-b', 'aria-pressed': String(k === filter) }, label);
    b.addEventListener('click', () => { filter = k; for (const x of pick.children) x.setAttribute('aria-pressed', String(x === b)); draw(); });
    pick.append(b);
  }
  function draw() {
    out.innerHTML = '';
    for (const [key, sp] of groups) {
      if (filter !== 'all' && sp.strand !== filter) continue;
      const mine = [...points.values()].filter((p) => p.k === key);
      if (!mine.length) continue;
      const got = mine.filter((p) => p.tasks.some((t) => s.done[t.id])).length;
      const sec = h('section', { class: 'spec-sec ' + sp.strand },
        h('header', null, h('h2', null, `${sp.board} ${sp.subject}`, h('span', { class: 'small muted' }, ` ${sp.code}`)), h('span', { class: 'spec-count' }, `${got} of ${mine.length}`)),
        h('span', { class: 'bar' }, h('i', { style: { width: (100 * got / mine.length) + '%' } })));
      const ul = h('ul', { class: 'spec-points' });
      for (const p of mine.sort((a, b) => a.ref.localeCompare(b.ref, undefined, { numeric: true }))) {
        const ok = p.tasks.some((t) => s.done[t.id]);
        ul.append(h('li', { class: ok ? 'ok' : '' }, h('span', { class: 'tick', 'aria-label': ok ? 'covered' : 'not yet' }, ok ? '✓' : '·'), h('span', { class: 'mono' }, p.ref), ' ', h('span', null, p.what || ''),
          h('span', { class: 'small muted' }, ' · ' + p.tasks.map((t) => t.title).join('; '))));
      }
      sec.append(ul); out.append(sec);
    }
  }
  wrap.append(pick, out);
  draw();
  stage.append(wrap);
}
