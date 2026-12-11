/* The Cases tab: each story, its steps, and where to go next. */
import { h } from '../../core/util.js';
import { game } from '../../core/state.js';
import { CASES } from '../../data/cases.js';
import { taskById } from '../../data/tasks/index.js';
import { portraitFor, guideTitle } from '../../data/guides.js';

export function render(stage, { enterPlaceById, P }) {
  const wrap = h('div', { class: 'panel-wrap' });
  wrap.append(h('h1', null, 'Cases'), h('p', { class: 'lede-s' }, 'Each case follows a family or a patient across Cambridge, so you see how the jobs fit together. Finish one for a bonus.'));
  for (const c of CASES) {
    const locked = c.final && !P.capstoneOpen();
    const doneAll = P.caseDone(c);
    const next = P.caseNext(c);
    const card = h('section', { class: 'case-card' + (doneAll ? ' done' : '') + (locked ? ' locked' : ''), style: { '--case': c.colour } });
    card.append(h('header', null, h('h2', null, c.title), h('span', { class: 'bp-pill' }, doneAll ? 'Closed' : `+${c.bonus} bp bonus`)), h('p', null, c.blurb));
    if (locked) {
      const n = P.guidesWorkedWith().size;
      card.append(h('p', { class: 'note' }, `Opens when you have worked with ${P.CAPSTONE_GUIDES} of the twelve guides (you have worked with ${n}), or when your genome reaches the level of Gene.`));
    }
    const ol = h('ol', { class: 'case-steps' });
    c.steps.forEach((id) => {
      const t = taskById[id];
      const isDone = !!game.save.done[id], isNext = !locked && next && next.id === id;
      const home = P.placeOfTask(t);
      const li = h('li', { class: isDone ? 'done' : isNext ? 'next' : '' },
        t.guide ? h('img', { src: portraitFor(t.guide, 160), alt: '', width: 40, height: 40 }) : null,
        h('span', null, h('b', null, t.title), h('span', { class: 'small muted' }, (t.guide ? 'with the ' + guideTitle(t.guide, true) : '') + (home ? ' · ' + home.name : ''))));
      if (isNext) {
        if (home && P.available(t)) li.append(h('button', { class: 'btn small', type: 'button', onclick: () => enterPlaceById(home.id) }, 'Go there'));
      }
      ol.append(li);
    });
    card.append(ol);
    wrap.append(card);
  }
  stage.append(wrap);
}
