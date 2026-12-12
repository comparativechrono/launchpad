/* The self-test: opens every task in turn and plays it, choosing the right answer at every step, then reports any
   step that could not be finished. It checks the content (a right answer that the marking turns down, a missing
   question) and the step widgets together. Your saved game is not touched: saving is switched off while it runs. */
import { TASKS } from '../src/data/tasks/index.js';
import { ACTIVITIES } from '../src/data/activities.js';
import { QUESTIONS } from '../src/data/course.js';
import { game } from '../src/core/state.js';
import { runTask } from '../src/ui/challenge.js';
import { CODE } from '../src/ui/challenges/molecular.js';
import { checkDrawings } from './drawings.js';
import { createDialogue } from '../src/ui/dialogue.js';
import { todoItem } from '../src/data/labs.js';
import { exampleEvent } from '../src/labs/conditions.js';

const q = new URLSearchParams(location.search);
const only = q.get('only') || '';
const slow = q.has('slow');
const log = document.getElementById('log');
const say = (s, bad) => { const line = document.createElement('div'); line.textContent = s; if (bad) line.className = 'bad'; log.append(line); log.scrollTop = log.scrollHeight; };
const wait = (ms) => new Promise((r) => setTimeout(r, slow ? ms * 6 : ms));
const textOf = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.trim().replace(/\s+/g, ' '); };
const norm = (s) => s.trim().replace(/\s+/g, ' ');

// Answers for the few short-answer questions (their marking is a pattern, so the test can't work one out).
const SHORT = { 'm1-sperm': '23', 'm4-rc': 'CAGATGCACCAT', 'm11-regex': 'NGG' };

game.persist = () => true;   // never write to the browser's storage while testing
game.save = game.newGame();
game.save.player = { name: 'Test', fav: 'bio', look: {} };
game.save.flags.intro = true;

function click(el) { if (!el) throw new Error('nothing to click'); el.click(); }
const visible = (el) => el && !el.hidden && el.offsetParent !== null;

async function solveChoice(box, options) {
  const want = options.filter((o) => o.correct).map((o) => textOf(o.text));
  for (const b of box.querySelectorAll('.opt')) if (want.includes(norm(b.querySelector('.opt-t').textContent))) click(b);
  await wait(10);
  click([...box.querySelectorAll('button.btn')].find((b) => /^Check/.test(b.textContent) && !b.hidden));
}
async function solveTyped(box, qq, id) {
  const inp = box.querySelector('input');
  const val = qq.type === 'num' ? String(qq.answer) : SHORT[id];
  if (val === undefined) throw new Error('no test answer for short question ' + id);
  inp.value = val;
  click([...box.querySelectorAll('button')].find((b) => b.textContent === 'Check'));
}

const SOLVERS = {
  async q(box, st) {
    const qq = QUESTIONS[st.q];
    if (qq.type === 'mcq' || qq.type === 'multi') return solveChoice(box, qq.options);
    if (qq.type === 'num' || qq.type === 'short') return solveTyped(box, qq, st.q);
    // a written question: nothing to mark
  },
  mcq: (box, st) => solveChoice(box, st.options),
  multi: (box, st) => solveChoice(box, st.options),
  num: (box, st) => solveTyped(box, st, st.id),
  short: (box, st) => solveTyped(box, st, st.id),
  info() {},
  async order(box, st) {
    const want = st.items.map(textOf);
    for (let k = 0; k < want.length; k++) {
      for (let guard = 0; guard < 50; guard++) {
        const now = [...box.querySelectorAll('.order-item .order-t')].map((e) => norm(e.textContent));
        const p = now.indexOf(want[k]);
        if (p < 0) throw new Error('order item not found: ' + want[k]);
        if (p === k) break;
        click(box.querySelectorAll('.order-item')[p].querySelector('.mv'));
        await wait(5);
      }
    }
    click([...box.querySelectorAll('button')].find((b) => b.textContent === 'Check the order'));
  },
  async sort(box, st) {
    for (const row of box.querySelectorAll('.sort-row')) {
      const t = norm(row.querySelector('.sort-t').textContent);
      const it = st.items.find((x) => textOf(x.text) === t);
      if (!it) throw new Error('sort item not found: ' + t);
      click([...row.querySelectorAll('.seg-b')].find((b) => b.textContent === it.bin));
    }
    click([...box.querySelectorAll('button')].find((b) => b.textContent === 'Check'));
  },
  async strand(box, st) {
    const COMP = st.rna ? { A: 'U', T: 'A', C: 'G', G: 'C' } : { A: 'T', T: 'A', C: 'G', G: 'C' };
    for (const c of st.template.toUpperCase()) { click(box.querySelector(`.basekey.${COMP[c]}`)); await wait(2); }
    // every pair's hydrogen bonds sit between its two bases (to the pixel), three for G and C and two for A and T
    const tops = box.querySelectorAll('.strand-row.top .nt'), bots = box.querySelectorAll('.strand-row.bottom .nt'), hbs = box.querySelectorAll('.strand-row.bonds .hb');
    const mid = (e) => { const r = e.getBoundingClientRect(); return r.x + r.width / 2; };
    [...st.template.toUpperCase()].forEach((c, i) => {
      if (Math.abs(mid(tops[i]) - mid(bots[i])) > 1 || Math.abs(mid(tops[i]) - mid(hbs[i])) > 1) throw new Error(`pair ${i + 1} is out of line: base ${mid(tops[i]).toFixed(1)}, bonds ${mid(hbs[i]).toFixed(1)}, partner ${mid(bots[i]).toFixed(1)}`);
      const want = st.rna ? 0 : (c === 'G' || c === 'C' ? 3 : 2);
      if (hbs[i].children.length !== want) throw new Error(`pair ${i + 1} (${c}) shows ${hbs[i].children.length} hydrogen bonds, not ${want}`);
    });
  },
  async codons(box, st) {
    for (const c of st.mrna.replace(/\s+/g, '').match(/.{3}/g)) {
      const aa = CODE[c];
      click([...box.querySelectorAll('.codon-choices button')].find((b) => b.textContent === aa || b.textContent.startsWith(aa + ' (')));
      await wait(2);
    }
  },
  gel: (box, st) => solveChoice(box, st.ask.options),
  async tap(box, st) {
    const btns = box.querySelectorAll('.tap-row:not(.ref) button.nt');
    // two sequences to compare: each base sits under its partner
    const refs = box.querySelectorAll('.tap-row.ref .nt');
    refs.forEach((e, i) => { const a = e.getBoundingClientRect(), b = btns[i].getBoundingClientRect(); if (Math.abs((a.x + a.width / 2) - (b.x + b.width / 2)) > 1) throw new Error(`base ${i + 1} of the two sequences is out of line`); });
    for (const t of st.targets) { click(btns[t]); await wait(2); }
  },
  async sql(box, st) {
    box.querySelector('textarea').value = st.model;
    click([...box.querySelectorAll('button')].find((b) => b.textContent === 'Run the query'));
  },
  async filter(box, st) {
    // try every combination of the three conditions until one sends a list that is short and still holds the cause
    const inputs = [...box.querySelectorAll('.filter-opt input')];
    const send = [...box.querySelectorAll('button')].find((b) => b.textContent === 'Send the short list');
    for (let m = 1; m < 8; m++) {
      inputs.forEach((inp, i) => { const want = !!(m & (1 << i)); if (inp.checked !== want) { inp.checked = want; inp.dispatchEvent(new Event('change')); } });
      await wait(2);
      click(send); await wait(2);
      if (send.hidden) return;
    }
  },
  async punnett(box, st) {
    const [m1, m2] = st.mum, [d1, d2] = st.dad;
    const nrm = (a, b) => [a, b].sort((x, y) => (x === x.toUpperCase() ? -1 : 1) - (y === y.toUpperCase() ? -1 : 1) || x.localeCompare(y)).join('');
    const cells = [[d1, m1], [d1, m2], [d2, m1], [d2, m2]].map(([a, b]) => nrm(a, b));
    [...box.querySelectorAll('.pc.cell')].forEach((cell, i) => click([...cell.querySelectorAll('.seg-b')].find((b) => b.textContent === cells[i])));
    click([...box.querySelectorAll('button')].find((b) => b.textContent === 'Check'));
  },
  async lab(box, st) {
    // the labs themselves are tested by tools/labtest.html: here the step gets the events its lab would send
    if (!box.labTest) throw new Error('the lab step has no test hook');
    if (!box.querySelector('.lab-open')) throw new Error('the lab step has no button to open the lab');
    for (const t of st.todo) {
      const it = todoItem(t);
      if (!it.auto) continue;
      const ev = exampleEvent(it.auto);
      if (!ev) throw new Error('no event would tick ' + it.id);
      box.labTest.emit(ev.name, ev.value);
      await wait(2);
      if (!box.querySelector(`.todo-i:nth-child(${st.todo.indexOf(t) + 1})`).classList.contains('done')) throw new Error(`${it.id} didn't tick when the lab sent ${ev.name} ${ev.value}`);
    }
  },
  async ethics(box, st) {
    click(box.querySelector('.eth-choices button'));
    await wait(5);
    const lenses = box.querySelectorAll('.lens-b');
    click(lenses[0]); click(lenses[1] || lenses[0]);
    await wait(5);
    if (st.check) {
      const want = { utilitarian: 'Utilitarianism', kant: 'Kantian ethics', virtue: 'Virtue ethics', principles: 'The four principles', naturallaw: 'Natural law', situation: 'Situation ethics' }[st.check.answer];
      click([...box.querySelectorAll('.eth-check .opt')].find((b) => norm(b.querySelector('.opt-t').textContent) === want));
      click([...box.querySelectorAll('.eth-check button.btn')].find((b) => /^Check/.test(b.textContent)));
    }
  }
};

// Text that should never be on screen: a sign that something null was put into the page.
function stray(root, where) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) if (/^(null|undefined|NaN|\[object Object\])$/.test(n.data.trim())) say(`  ✗ ${where}: the page shows "${n.data.trim()}"`, true);
}

async function play(task) {
  const res = runTask(task);
  await wait(30);
  const modal = () => [...document.querySelectorAll('.task-modal')].pop();
  const foot = () => modal().querySelector('.task-foot');
  stray(modal(), `${task.id} brief`);
  const start = [...foot().querySelectorAll('button')].find((b) => !b.hidden);
  if (start && !task.noBrief) click(start);
  for (let i = 0; i < task.steps.length; i++) {
    await wait(20);
    const st = task.steps[i];
    const box = modal().querySelector('.step');
    const type = st.q ? 'q' : st.type;
    try { await SOLVERS[type](box, st); } catch (e) { say(`  ✗ ${task.id} step ${i + 1} (${type}${st.q ? ' ' + st.q : ''}): ${e.message}`, true); document.querySelector('.modal-x')?.click(); return false; }
    await wait(20);
    stray(modal(), `${task.id} step ${i + 1}`);
    const next = [...foot().querySelectorAll('button')].find((b) => visible(b));
    if (!next) {
      const v = box.querySelector('.verdict');
      say(`  ✗ ${task.id} step ${i + 1} (${type}${st.q ? ' ' + st.q : ''}) didn't finish${v ? ': "' + v.textContent + '"' : ''}`, true);
      document.querySelector('.modal-x')?.click();
      return false;
    }
    click(next);
  }
  await wait(20);
  stray(modal(), `${task.id} finish`);
  const carry = [...foot().querySelectorAll('button')].find((b) => b.textContent === 'Carry on');
  if (!carry) { say(`  ✗ ${task.id}: no "Carry on" at the end`, true); return false; }
  const first = task.activity ? true : game.save.done[task.id] && game.save.done[task.id].first;
  click(carry);
  await res;
  await wait(200);
  say(`  ✓ ${task.id}${first ? '' : '  (not first time: a step was marked wrong first)'}`);
  return true;
}

// conversations: every line waits for the player to press Next, the last one too, so the replies never arrive
// before the words have been read and never take them away; and a line still being typed stops when the box closes
async function checkTalk() {
  const host = document.createElement('div'); document.body.append(host);
  const dlg = createDialogue(host);
  const next = host.querySelector('.dlg-next'), text = host.querySelector('.dlg-text');
  const replies = () => host.querySelectorAll('.dlg-choice').length;
  // wait until the line is all there: not marked busy, and no longer changing
  const typedOut = async () => {
    let last = null, still = 0;
    for (let k = 0; k < 800 && still < 15; k++) { await wait(10); const t = text.textContent; if (t === last && text.getAttribute('aria-busy') !== 'true') still++; else { still = 0; last = t; } }
    await wait(300);
  };
  const problems = [], keep = game.settings.typewriter;
  try {
    for (const typing of [true, false]) {
      game.settings.typewriter = typing;
      const how = typing ? 'typed out' : 'shown at once';
      dlg.open({ speaker: { name: 'Test' }, lines: ['A first line.', 'A last line, for the player to read before they reply.'], choices: [{ label: 'A reply' }, { label: 'Goodbye', bye: true }] });
      await typedOut();
      if (replies() || next.hidden) problems.push(`first line (${how}): the replies came without Next`);
      click(next); await typedOut();
      if (replies() || next.hidden) problems.push(`last line (${how}): the replies came before Next was pressed`);
      const words = text.textContent;
      click(next);
      if (replies() !== 2 || !next.hidden) problems.push(`last line (${how}): Next didn't bring the replies`);
      if (text.textContent !== words) problems.push(`last line (${how}): the words went when the replies came`);
      dlg.close();
    }
    // a simple chat, where the only reply is goodbye: Thanks takes Next's place on the last line and ends it in one
    // press, but a press while the words are typed shows them all, and a double click doesn't close it unread
    for (const typing of [true, false]) {
      game.settings.typewriter = typing;
      const how = typing ? 'typed out' : 'shown at once';
      let closed = false;
      dlg.open({ speaker: { name: 'Test' }, lines: ['A first line.', 'The last line, for the player to read before they go.'], choices: [{ label: 'Thanks', bye: true }], onClose: () => { closed = true; } });
      await typedOut();
      if (!/^Next/.test(next.textContent)) problems.push(`simple chat (${how}): the first line has "${next.textContent}" where Next should be`);
      click(next);
      if (next.textContent !== 'Thanks') problems.push(`simple chat (${how}): the last line has "${next.textContent}" where Thanks should be`);
      if (typing) { click(next); if (closed || !text.textContent.startsWith('The last line')) problems.push('simple chat: pressing Thanks while the words were typed closed the box instead of showing them'); }
      click(next);
      if (closed) problems.push(`simple chat (${how}): a double click closed the box before the last line could be read`);
      await wait(450); click(next);
      if (!closed) problems.push(`simple chat (${how}): Thanks didn't close the box`);
      if (replies()) problems.push(`simple chat (${how}): a list of replies appeared`);
      dlg.close();
    }
    game.settings.typewriter = true;
    dlg.open({ speaker: { name: 'Test' }, lines: ['An old line, long enough to be still typing when the box is closed, with a few more words to be sure of it.'] });
    await wait(30); dlg.close();
    dlg.open({ speaker: { name: 'Test' }, lines: ['A new line.'] });
    await wait(2500);
    if (text.textContent !== 'A new line.') problems.push(`a line typed before the box closed came back over the next one: "${text.textContent.slice(0, 30)}…"`);
    dlg.close();
  } finally { game.settings.typewriter = keep; host.remove(); }
  return problems;
}

async function runAll() {
  log.textContent = '';
  const d = await checkDrawings();
  say(`Words on signs, posters and boards: ${d.count} checked, ${d.problems.length} that don't fit.`, d.problems.length > 0);
  for (const p of d.problems) say('  ✗ ' + p, true);
  window.__drawings = d;
  const talk = await checkTalk();
  say(`Conversations wait for Next after every line, the last one too, and simple chats end with one press: ${talk.length ? talk.length + ' problems' : 'yes'}.`, talk.length > 0);
  for (const p of talk) say('  ✗ ' + p, true);
  const errors = [];
  const onErr = (e) => errors.push(String(e.message || e.reason || e));
  window.addEventListener('error', onErr); window.addEventListener('unhandledrejection', onErr);
  const list = TASKS.filter((t) => t.id.startsWith(only));
  say(`Playing ${list.length} tasks…`);
  let ok = 0, bad = [];
  for (const t of list) { if (await play(t)) ok++; else bad.push(t.id); }
  say(`\n${ok} of ${list.length} tasks finished.` + (bad.length ? ` These weren't: ${bad.join(', ')}.` : ''), bad.length > 0);
  // the activities in the places to explore: they must play through and earn nothing
  const bpBefore = game.save.bp, acts = ACTIVITIES.filter((a) => a.id.startsWith(only) || !only);
  say(`\nPlaying ${acts.length} activities…`);
  let aok = 0;
  for (const a of acts) { if (await play(a)) aok++; else bad.push(a.id); }
  if (game.save.bp !== bpBefore) { say('  ✗ an activity changed the base pairs', true); bad.push('activities-bp'); }
  if (ACTIVITIES.some((a) => game.save.done[a.id])) { say('  ✗ an activity was recorded as done', true); bad.push('activities-done'); }
  say(`${aok} of ${acts.length} activities finished, with no base pairs earned.`, aok < acts.length);
  if (errors.length) say('Errors in the page:\n  ' + errors.join('\n  '), true);
  window.__selftest = { ok, total: list.length, acts: aok, actsTotal: acts.length, bad, errors, bp: game.save.bp, talk };
  say(`Base pairs earned: ${game.save.bp.toLocaleString('en-GB')}.`);
}
document.getElementById('go').addEventListener('click', runAll);
if (q.has('auto')) runAll();
