/* The Notebook tab: you, the career files you have unlocked, the words you have met, and your saved game. */
import { h, fmt } from '../../core/util.js';
import { game, LEVELS, storageWorks } from '../../core/state.js';
import { CAREERS, DEFS, QUESTIONS } from '../../data/course.js';
import { TASKS } from '../../data/tasks/index.js';
import { portraitSvg } from '../../avatar/avatar.js';
import { portraitFor } from '../../data/guides.js';
import { guideProgress, totals } from '../../data/progress.js';
import { openCareer, careerCard } from '../career.js';
import { openModal, toast, confirmBox } from '../modal.js';
import { openCertificate } from '../certificate.js';

function wordsMet() {
  // a word counts as met once a task you have done uses it in a question, a brief or an answer
  const text = TASKS.filter((t) => game.save.done[t.id]).map((t) => [].concat(t.brief || [], t.after || '', ...(t.steps || []).map((st) => {
    const q = st.q ? QUESTIONS[st.q] : st;
    return [q.text || '', q.model || '', ...(q.options || []).map((o) => o.text + ' ' + (o.why || ''))];
  })).join(' ')).join(' ').toLowerCase();
  return Object.keys(DEFS).filter((term) => text.includes(term.toLowerCase().replace(/ \(.*\)$/, '').replace(/,.*$/, '')));
}

export function render(stage, { show }) {
  const s = game.save;
  const t = totals();
  const L = game.level;
  const wrap = h('div', { class: 'panel-wrap' });
  wrap.append(h('h1', null, 'Notebook'));
  // you
  wrap.append(h('section', { class: 'me-card' },
    h('span', { class: 'me-av', html: portraitSvg(s.player.look, { disc: true }) }),
    h('div', null, h('h2', null, s.player.name), h('p', { class: 'muted' }, `${LEVELS[L].name} · ${fmt(s.bp)} bp · ${t.done} of ${t.total} tasks done`),
      h('p', { class: 'small' }, LEVELS[L].fact),
      h('p', { class: 'row' }, h('button', { class: 'btn small ghost', type: 'button', onclick: () => show('builder', { edit: true }) }, 'Change how you look'),
        s.done['cap-mdt'] ? h('button', { class: 'btn small', type: 'button', onclick: () => openCertificate() }, 'Your certificate') : null))));
  // careers
  const unlocked = CAREERS.filter((c) => s.careers[c.id]).length;
  const grid = h('ul', { class: 'career-grid' });
  for (const c of CAREERS) {
    const p = guideProgress(c.id), on = !!s.careers[c.id];
    const b = h('button', { type: 'button', class: 'cg' + (on ? ' on' : '') },
      h('img', { src: portraitFor(c.id, 160), alt: '', width: 72, height: 72 }), h('b', null, c.title), h('span', { class: 'small muted' }, on ? 'Career file unlocked' : `${p.done} of ${p.total} tasks`));
    b.addEventListener('click', () => { if (on) openCareer(c.id); else openModal(careerCard(c.id, { locked: true }), { label: c.title }); });
    grid.append(h('li', null, b));
  }
  wrap.append(h('section', null, h('h2', null, `Career files: ${unlocked} of 12`), h('p', { class: 'muted' }, 'Finish all of a guide\'s tasks and their career file is yours: what they do, a typical day, and every route into the job.'), grid));
  // words
  const met = wordsMet();
  const words = h('dl', { class: 'glossary' }, ...met.flatMap((term) => [h('dt', null, term), h('dd', null, DEFS[term])]));
  wrap.append(h('section', null, h('h2', null, `Words you\'ve met: ${met.length}`), met.length ? words : h('p', { class: 'muted' }, 'The words from the course\'s glossary appear here as you meet them in tasks.')));
  // the save
  const fileIn = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  fileIn.addEventListener('change', () => {
    const f = fileIn.files && fileIn.files[0]; fileIn.value = ''; if (!f) return;
    const r = new FileReader();
    r.onload = () => { try { if (game.load(JSON.parse(String(r.result)))) { toast('Save loaded.'); show('game', { view: 'notebook' }); } else toast('That file isn\'t a Launchpad: Cambridge save.', { kind: 'bad' }); } catch (e) { toast('That file couldn\'t be read.', { kind: 'bad' }); } };
    r.readAsText(f);
  });
  const download = () => {
    const a = h('a', { href: URL.createObjectURL(game.exportBlob()), download: `launchpad-cambridge-${s.player.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.json` });
    document.body.append(a); a.click(); a.remove(); toast('Downloaded. Load it on any computer to carry on.');
  };
  wrap.append(h('section', null, h('h2', null, 'Your saved game'),
    h('p', { class: 'muted' }, storageWorks ? 'Your progress is saved in this browser automatically. To carry on somewhere else, download your save and load it there.' : 'This browser isn\'t keeping saved games. Download your save before you close it.'),
    h('p', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: download }, 'Download your save'),
      h('button', { class: 'btn small ghost', type: 'button', onclick: () => fileIn.click() }, 'Load a save'), fileIn,
      h('button', { class: 'btn small ghost', type: 'button', onclick: async () => { if (await confirmBox('Erase your progress in this browser and start again? This can\'t be undone, unless you have downloaded your save.', { yes: 'Erase and start again', danger: true })) { game.erase(); show('title'); } } }, 'Start again'))));
  stage.append(wrap);
}
