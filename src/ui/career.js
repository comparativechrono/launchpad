/* A guide's career file, as on the careers page of the website: what they do, a day, and how you get there. */
import { h } from '../core/util.js';
import { careerById, portraitFor, moduleOf } from '../data/guides.js';
import { chips } from './challenge.js';
import { openModal } from './modal.js';

export function careerCard(id, { locked = false } = {}) {
  const c = careerById[id];
  const m = moduleOf(id);
  if (locked) return h('div', { class: 'career-card locked' }, h('img', { src: portraitFor(id, 480), alt: '', width: 160, height: 160 }), h('h2', null, c.title), h('p', null, c.line), h('p', { class: 'note' }, 'Finish all of their tasks to unlock their career file.'));
  return h('article', { class: 'career-card' },
    h('div', { class: 'career-top' }, h('img', { src: portraitFor(id, 480), alt: '', width: 160, height: 160 }),
      h('div', null, h('p', { class: 'eyebrow' }, 'Career file'), h('h2', null, c.title), h('p', { class: 'lede' }, c.line), chips(c.subjects))),
    h('p', null, c.about),
    h('h3', null, 'A day might include'), h('ul', null, ...c.day.map((d) => h('li', null, d))),
    h('h3', null, 'How you get there'), h('ol', { class: 'route' }, ...c.route.map((r) => h('li', null, r))),
    h('p', { class: 'career-links' }, ...c.links.map(([t, u]) => h('a', { href: u, rel: 'noopener', target: '_blank' }, t)),
      m ? h('a', { href: `https://nextgenmed.university/launchpad/${m.slug}.html`, rel: 'noopener', target: '_blank', class: 'go' }, `Module ${m.n} of the course: ${m.title}`) : null));
}

export function openCareer(id, { justUnlocked = false } = {}) {
  const card = careerCard(id);
  if (justUnlocked) card.prepend(h('p', { class: 'note good' }, 'You\'ve finished every task with this guide, so their career file is now in your notebook.'));
  openModal(card, { label: 'Career file', wide: true });
}
