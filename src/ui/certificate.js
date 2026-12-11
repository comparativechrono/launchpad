/* The certificate, in the style of the course's certificate, to print or save as a PDF. */
import { h, fmt, wordmark } from '../core/util.js';
import { game, LEVELS } from '../core/state.js';
import { CAREERS } from '../data/course.js';
import { CASES } from '../data/cases.js';
import { openModal } from './modal.js';
import { portraitSvg } from '../avatar/avatar.js';
import { guideProgress } from '../data/progress.js';

export function openCertificate() {
  const s = game.save;
  const met = CAREERS.filter((c) => guideProgress(c.id).done > 0);
  const closed = CASES.filter((c) => c.steps.every((id) => s.done[id]));
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const cert = h('div', { class: 'cert' },
    h('div', { class: 'cert-top' }, wordmark('Cambridge'), h('span', { class: 'cert-av', html: portraitSvg(s.player.look, { disc: true }) })),
    h('p', { class: 'cert-kicker' }, 'This is to certify that'),
    h('p', { class: 'cert-who' }, s.player.name),
    h('p', null, `spent a Launchpad week in Cambridge, worked alongside ${met.length} of the twelve guides, closed ${closed.length} of ${CASES.length} cases, and grew a genome of ${fmt(s.bp)} base pairs, reaching the level of ${LEVELS[game.level].name}.`),
    h('ul', { class: 'cert-list' }, ...CAREERS.map((c) => h('li', { class: guideProgress(c.id).done ? '' : 'not' }, c.title))),
    h('p', { class: 'cert-date' }, date),
    h('p', { class: 'small muted' }, 'Launchpad: Cambridge is a game that goes with Launchpad for Next Generation Medicine, nextgenmed.university. It is not a qualification.'));
  const body = h('div', null, cert, h('p', { class: 'row no-print' }, h('button', { class: 'btn', type: 'button', onclick: () => window.print() }, 'Print or save as PDF')));
  openModal(body, { label: 'Certificate', wide: true, cls: 'cert-modal' });
}
