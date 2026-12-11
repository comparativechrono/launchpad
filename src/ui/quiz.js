/* "Not sure where to start?" The five questions from the careers page of the website (assets/js/careers.js),
   which suggest three guides to visit first. Their places are starred on the map. */
import { h, lower } from '../core/util.js';
import { game } from '../core/state.js';
import { CAREERS } from '../data/course.js';
import { sfx } from '../core/audio.js';
import { avatarUrl } from './title.js';

export const QUIZ = [
  { q: 'Which of these would you rather spend a morning doing?', a: [
    ['Talking with people and explaining things', { 'genetic-counsellor': 3, 'science-communicator': 3, 'medical-student': 2, 'consultant-geneticist': 2 }],
    ['Making something work at a bench', { 'laboratory-technician': 3, 'phd-student': 2, 'drug-discovery-scientist': 2, 'laboratory-manager': 1 }],
    ['Writing code to answer a question', { bioinformatician: 3, biocurator: 2, 'clinical-scientist': 1 }],
    ['Working out why the numbers do not add up', { 'clinical-scientist': 3, bioinformatician: 2, biocurator: 2, 'drug-discovery-scientist': 1 }]] },
  { q: 'Which subject do you enjoy most?', a: [
    ['Biology', { 'medical-student': 2, 'laboratory-technician': 2, 'clinical-scientist': 2, 'consultant-geneticist': 2, 'phd-student': 1 }],
    ['Chemistry', { 'drug-discovery-scientist': 3, 'clinical-lecturer': 1, 'laboratory-technician': 1 }],
    ['Computer science', { bioinformatician: 3, biocurator: 3 }],
    ['Maths', { bioinformatician: 2, 'clinical-scientist': 2, 'genetic-counsellor': 1, 'science-communicator': 1 }]] },
  { q: 'How close to patients would you like to be?', a: [
    ['In the room with them', { 'medical-student': 3, 'genetic-counsellor': 3, 'consultant-geneticist': 3, 'clinical-lecturer': 2 }],
    ['Behind the scenes, but working on their samples', { 'laboratory-technician': 3, 'clinical-scientist': 3, 'laboratory-manager': 2 }],
    ['Working on things that will help patients in years to come', { 'phd-student': 3, 'drug-discovery-scientist': 3, biocurator: 2, 'clinical-lecturer': 2 }],
    ['Helping everyone understand it', { 'science-communicator': 3, 'genetic-counsellor': 1 }]] },
  { q: 'What sort of plan appeals to you?', a: [
    ['Start earning and training at the same time', { 'laboratory-technician': 3, 'laboratory-manager': 1, 'science-communicator': 1 }],
    ['A degree, then a paid NHS training scheme', { 'clinical-scientist': 3, bioinformatician: 2, 'genetic-counsellor': 2 }],
    ['A long training with a lot of responsibility at the end', { 'medical-student': 3, 'consultant-geneticist': 3, 'clinical-lecturer': 3 }],
    ['A degree, then research, and see where the questions lead', { 'phd-student': 3, 'drug-discovery-scientist': 2, biocurator: 2 }]] },
  { q: 'Finish the sentence: the best thing about science is…', a: [
    ['…the moment something finally works', { 'phd-student': 3, 'laboratory-technician': 2, 'drug-discovery-scientist': 2 }],
    ['…that it helps real people, today', { 'medical-student': 2, 'clinical-scientist': 2, 'genetic-counsellor': 2, 'consultant-geneticist': 2 }],
    ['…puzzles, patterns and tidy answers', { bioinformatician: 3, biocurator: 3, 'clinical-scientist': 1 }],
    ['…that there is always more to find out, and to tell people about', { 'science-communicator': 3, 'clinical-lecturer': 2, 'phd-student': 1 }]] }
];
const byId = Object.fromEntries(CAREERS.map((c) => [c.id, c]));

/** The quiz as a self-contained element; calls done(ids) with the three suggestions. */
export function quizWidget(done) {
  let step = 0; const score = {};
  const body = h('div', { class: 'quiz', 'aria-live': 'polite' });
  function ask() {
    body.innerHTML = '';
    if (step >= QUIZ.length) return result();
    const q = QUIZ[step];
    body.append(h('p', { class: 'quiz-n' }, `Question ${step + 1} of ${QUIZ.length}`), h('h2', null, q.q),
      h('div', { class: 'quiz-opts' }, ...q.a.map(([text, pts]) => h('button', { class: 'btn ghost quiz-b', type: 'button', onclick: () => {
        for (const k in pts) score[k] = (score[k] || 0) + pts[k]; step++; sfx('click'); ask();
      } }, text))));
    const b = body.querySelector('button'); if (b) b.focus();
  }
  function result() {
    const best = Object.entries(score).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => id);
    done(best, body);
  }
  ask();
  return body;
}

export function resultCards(ids) {
  return h('ul', { class: 'quiz-res' }, ...ids.map((id) => {
    const c = byId[id];
    return h('li', null, h('img', { src: avatarUrl(id, 160), alt: '', width: 80, height: 80 }), h('div', null, h('b', null, c.title), h('span', null, c.line)));
  }));
}

export function mount(root, { show }) {
  const name = game.save.player.name;
  const wrap = h('div', { class: 'quiz-wrap' });
  const skip = h('button', { class: 'linkish', type: 'button', onclick: () => { game.save.suggested = []; game.persist(); show('game', { intro: true }); } }, 'Skip this and go to the map');
  wrap.append(h('p', { class: 'eyebrow' }, `Welcome, ${name}`), h('h1', null, 'Where would you like to start?'),
    h('p', { class: 'muted' }, 'Answer five quick questions and we\'ll suggest three people to visit first. There are no right or wrong answers, and you can visit anyone, in any order.'),
    quizWidget((ids, body) => {
      game.save.suggested = ids; game.persist(); sfx('career');
      body.append(h('h2', null, 'Three to visit first'), resultCards(ids),
        h('p', { class: 'muted small' }, 'This is just to get you started. Nobody has to decide now, and most people in these jobs didn\'t plan them at your age. Their places have a star on the map.'),
        h('p', null, h('button', { class: 'btn big', type: 'button', onclick: () => show('game', { intro: true }) }, 'To the map')));
      skip.remove();
    }), h('p', null, skip));
  root.append(wrap);
  return {};
}
export { lower };
