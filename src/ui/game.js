/* The game: the bar along the top, the map, the places, and the notebook. Moves you between the map and rooms,
   runs conversations, hands out tasks, and celebrates what you finish. */
import { h, fmt, plural, bus, lower, reducedMotion } from '../core/util.js';
import { game, LEVELS } from '../core/state.js';
import { sfx } from '../core/audio.js';
import { mountMap } from '../world/map.js';
import { mountRoom } from '../world/room.js';
import { ROOMS, LIFTS } from '../data/rooms.js';
import { placeById, START } from '../data/places.js';
import { GUIDE_HOME, guideLines, guideTitle, portraitFor, careerById } from '../data/guides.js';
import { taskById } from '../data/tasks/index.js';
import { CASES, caseById } from '../data/cases.js';
import { ROUTES } from '../data/fair.js';
import { activityAt } from '../data/activities.js';
import * as P from '../data/progress.js';
import { createDialogue } from './dialogue.js';
import { runTask, rewardFor, chips } from './challenge.js';
import { openModal, toast, modalOpen } from './modal.js';
import { openSettings } from './settings.js';
import { portraitSvg } from '../avatar/avatar.js';
import { guideSvg, preloadGuides } from './portrait.js';
import { openCareer } from './career.js';
import { quizWidget, resultCards } from './quiz.js';
import { createTour, tourWaiting } from './tour.js';
import { TOUR_GUIDE } from '../data/tour.js';
import { openLabPopup } from './labpop.js';
import { labByKey, stationConfig } from '../data/labs.js';
import { ROOT as LAB_ROOT } from '../labs/host.js';
import { preload, courseFile } from '../boot.js';

export function mount(root, { show, intro, view: startView, room: startRoom, zoom: startZoom }) {
  const s = game.save;
  if (!s || !s.player) { show('title'); return {}; }

  /* ---------- the bar along the top ---------- */
  const meDisc = h('span', { class: 'hud-me', html: portraitSvg(s.player.look, { disc: true }) });
  const levelName = h('b'); const bpText = h('span', { class: 'hud-bp' }); const bar = h('i');
  const tabs = {};
  const tabNav = h('nav', { class: 'hud-tabs', 'aria-label': 'Game' });
  for (const [id, label, icon] of [['map', 'Map', '⌖'], ['cases', 'Cases', '◆'], ['notebook', 'Notebook', '✎'], ['specs', 'A levels', '✓']]) {
    const b = h('button', { type: 'button', class: 'hud-tab', 'aria-pressed': 'false' }, h('span', { class: 'ic', 'aria-hidden': 'true' }, icon), h('span', { class: 'lbl' }, label));
    b.addEventListener('click', () => { sfx('click'); go(id); });
    tabs[id] = b; tabNav.append(b);
  }
  const gear = h('button', { type: 'button', class: 'hud-tab gear', 'aria-label': 'Settings', onclick: () => openSettings({ tour: () => tour.start() }) }, h('span', { class: 'ic', 'aria-hidden': 'true' }, '⚙'), h('span', { class: 'lbl', 'aria-hidden': 'true' }, 'Settings'));
  const saved = h('span', { class: 'hud-saved', 'aria-hidden': 'true' }, '✓ saved');
  tabNav.append(gear);
  const hud = h('header', { class: 'hud' },
    h('button', { class: 'hud-player', type: 'button', onclick: () => go('notebook'), 'aria-label': 'Your notebook' }, meDisc, h('span', { class: 'hud-who' }, h('b', null, s.player.name), h('span', { class: 'hud-lvl' }, levelName))),
    h('div', { class: 'hud-genome', title: 'Your genome grows as you work: base pairs (bp) are your points' }, h('span', { class: 'hud-genome-t' }, bpText, saved), h('span', { class: 'bar' }, bar)),
    tabNav);
  const stage = h('main', { class: 'stage', id: 'stage' });
  const overlay = h('div', { class: 'stage-overlay' });
  root.append(hud, stage, overlay);
  const dialogue = createDialogue(overlay);
  // the conversation box stays below the bar, however tall the bar is (it wraps onto more lines on narrow screens)
  const hudSize = new ResizeObserver(() => root.style.setProperty('--hud-h', Math.ceil(hud.getBoundingClientRect().height) + 'px'));
  hudSize.observe(hud);

  function updateHud() {
    const L = game.level, cur = LEVELS[L], next = LEVELS[L + 1];
    levelName.textContent = cur.name;
    bpText.textContent = fmt(s.bp) + ' bp';
    bar.style.width = (next ? Math.min(100, (100 * (s.bp - cur.at)) / (next.at - cur.at)) : 100) + '%';
    bar.parentElement.title = next ? `${fmt(next.at - s.bp)} bp to ${next.name}` : 'Your genome is complete';
  }
  updateHud();
  const offSaved = bus.on('saved', (ok) => { if (!ok) return; saved.classList.add('on'); clearTimeout(saved._t); saved._t = setTimeout(() => saved.classList.remove('on'), 1600); });

  /* ---------- views ---------- */
  let view = null, map = null, room = null, roomId = null, placeId = s.lastPlace || null;

  /* ---------- the tour: the medical student shows a new player round (ui/tour.js) ---------- */
  const tour = createTour({
    root, hud, view: () => view, roomId: () => roomId, map: () => map, room: () => room,
    talking: () => dialogue.isOpen(), toMap: () => go('map'), welcome: () => welcome()
  });
  function clearStage() {
    if (map) { map.destroy(); map = null; }
    if (room) { room.destroy(); room = null; }
    dialogue.close();
    stage.innerHTML = ''; stage.className = 'stage';
  }
  function setTab(id) { for (const [k, b] of Object.entries(tabs)) b.setAttribute('aria-pressed', String(k === id || (id === 'room' && k === 'map'))); }
  function go(id, opt = {}) {
    if (id === 'map' && view === 'room' && !opt.force) { leaveRoom(); return; }
    clearStage(); view = id; setTab(id);
    if (id === 'map') showMap(opt.focus);
    else if (id === 'cases') import('./views/cases.js').then((m) => m.render(stage, { go, enterPlaceById, P }));
    else if (id === 'notebook') import('./views/notebook.js').then((m) => m.render(stage, { go, show }));
    else if (id === 'specs') import('./views/specmap.js').then((m) => m.render(stage));
    if (id !== 'map') tour.onView(id);
  }

  function showMap(focus) {
    stage.classList.add('stage-map');
    const holder = h('div', { class: 'map-holder' }); stage.append(holder);
    map = mountMap(holder, {
      player: s.player,
      places: P.visiblePlaces, placeStatus: P.placeStatus, guideStatus: P.guideStatus,
      mapPos: () => (placeId && placeById[placeId] ? { x: placeById[placeId].x, y: placeById[placeId].y, frame: placeById[placeId].frame, beside: true } : { x: START.x, y: START.y, frame: 'city' }),
      focusPlace: focus,
      enter: (place) => enterPlace(place),
      onSelect: (place) => tour.onSelect(place), canEnter: (place) => tour.canEnter(place)
    });
    stage.append(h('p', { class: 'map-tip' }, 'Drag to look around Cambridge, and choose a place to go there. A number on a place shows tasks ready for you.'));
    tour.onView('map');
  }
  function enterPlaceById(id) { const p = placeById[id]; if (p) { go('map', { force: true }); enterPlace(p); } }
  function enterPlace(place) {
    placeId = place.id; s.lastPlace = place.id; game.persist();
    enterRoom(place.room);
  }
  function leaveRoom() { const p = placeId; clearStage(); view = 'map'; setTab('map'); showMap(); if (p && !tour.running()) setTimeout(() => map && map.select(p), 50); }

  function enterRoom(id, spawnAt, zoom) {
    clearStage(); view = 'room'; setTab('room'); roomId = id;
    const def = Object.assign({}, ROOMS[id]);
    // some places change once you have helped there: the punt jam clears
    if (def.cleared && game.isDone(def.cleared.when)) Object.assign(def, def.cleared);
    // on the tour the medical student walks with you, so she isn't also in her usual place
    const withHer = tour.companion();
    if (withHer) def.people = (def.people || []).filter((p) => p.guide !== TOUR_GUIDE);
    preloadGuides(def.people);
    if (spawnAt) def.spawnAt = spawnAt;
    if (zoom) def.zoom = zoom;   // ?continue&room=<id>&zoom=0.6, for looking at a whole room when testing
    stage.classList.add('stage-room');
    const bar2 = h('div', { class: 'room-bar' },
      h('button', { class: 'btn ghost small on-dark-ish room-back', type: 'button', onclick: () => { sfx('click'); leaveRoom(); } }, '← Map'),
      h('div', { class: 'room-title' }, h('b', null, def.name), h('span', null, def.sub)));
    const holder = h('div', { class: 'room-holder' });
    stage.append(bar2, holder);
    room = mountRoom(holder, def, {
      player: s.player, guideTitle, busy: () => dialogue.isOpen(),
      showHint: !game.hasFlag('walked') && !withHer,   // on the tour, she tells you how to walk
      companion: withHer ? TOUR_GUIDE : null,
      indicator, onTalk, onObject,
      onExit: (e) => { if (e.lift) openLift(e); else if (e.to === 'map') leaveRoom(); else enterRoom(e.to, e.spawnAt); }
    });
    game.flag('walked');
    tour.onView('room', id);
  }

  /* ---------- the lift: choose a floor, the doors close, the number counts, the doors open ---------- */
  function openLift(e) {
    const L = LIFTS[e.lift], here = L.floors.find((f) => f.room === roomId);
    let m = null;
    const body = h('div', { class: 'lift' },
      h('p', { class: 'eyebrow' }, L.name + ' · the lift'),
      h('h2', null, 'Which floor?'),
      h('div', { class: 'lift-panel' }, ...L.floors.slice().reverse().map((f) => h('button', { class: 'lift-b' + (f === here ? ' here' : ''), type: 'button', disabled: f === here ? true : null,
        'aria-label': `${f.levelName || 'Level ' + f.level}: ${f.name}${f === here ? ' (you are here)' : ''}`, onclick: () => { sfx('click'); m.close(); ride(L, here, f); } },
      h('span', { class: 'lift-n', 'aria-hidden': 'true' }, f.level), h('span', { class: 'lift-t' }, h('b', null, f.name + (f === here ? ' · you are here' : '')), h('span', null, f.sub)))))
    );
    m = openModal(body, { label: 'The lift' });
  }
  function ride(L, from, to) {
    if (reducedMotion()) { enterRoom(to.room, to.spawnAt); return; }
    const shown = h('span', null, from ? from.level : ''), sub = h('small', null, to.name);
    const ov = h('div', { class: 'lift-ride', 'aria-hidden': 'true' }, h('div', { class: 'lift-door l' }), h('div', { class: 'lift-door r' }), h('div', { class: 'lift-display' }, shown, sub));
    root.append(ov);
    sfx('door');
    requestAnimationFrame(() => ov.classList.add('shut'));
    const levels = L.floors.map((f) => f.level), a = levels.indexOf(from ? from.level : levels[0]), b = levels.indexOf(to.level);
    const path = []; for (let i = a; i !== b; i += Math.sign(b - a)) path.push(levels[i + Math.sign(b - a)]);
    let k = 0;
    const tick = () => {
      if (k < path.length) { shown.textContent = path[k++]; setTimeout(tick, 320); return; }
      enterRoom(to.room, to.spawnAt);
      setTimeout(() => { ov.classList.remove('shut'); sfx('open'); setTimeout(() => ov.remove(), 500); }, 250);
    };
    setTimeout(tick, 520);
  }

  /* ---------- what shows over people's heads ---------- */
  function indicator(t) {
    if (t.kind === 'guide') {
      if (!s.met[t.id]) return '…';
      if (P.guideOffers(t.id).length) return '!';
      if (room && ROOMS[roomId] && P.guideObjectHints(t.id, ROOMS[roomId]).length) return '';
      return P.careerReady(t.id) ? '✓' : '';
    }
    if (t.kind === 'object') {
      if (P.objectOffers(t.o.id).length) return '!';
      if (t.o.route || t.o.quiz || t.o.lab || activityAt(t.o.id)) return '?';
      // in a place to explore (or a room full of things to read), everything you can look at says so
      const R = ROOMS[roomId];
      return R && (R.info || (placeById[R.place] && placeById[R.place].explore)) ? 'i' : '';
    }
    if (t.kind === 'extra') return t.def.lines ? '…' : '';
    return '';
  }

  /* ---------- conversations ---------- */
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function onTalk(def, done) {
    tour.onTalk(def);
    if (!def.guide) { // someone who is not a guide
      dialogue.open({ speaker: { name: def.label || 'Someone' }, lines: def.lines || ['Hello!'], choices: [{ label: 'Thanks', bye: true }], onClose: done });
      return;
    }
    const g = def.guide, L = guideLines(g), first = !s.met[g];
    game.meet(g);
    const lines = first ? [...L.intro, L.offer] : [pick(L.hello)];
    // after the tour, the medical student has already said who she is
    if (first && g === TOUR_GUIDE && s.flags.tour === 'done') lines[0] = lines[0].replace(/^Hi! I'm a medical student\. /, 'You found me! ');
    dialogue.open({ speaker: { name: guideTitle(g), img: portraitFor(g), svg: guideSvg(g) }, lines, choices: () => guideChoices(g), onClose: () => { done(); room && room.refresh(); } });
  }
  function guideChoices(g) {
    const L = guideLines(g), out = [];
    for (const t of P.guideOffers(g)) {
      const r = rewardFor(t);
      const c = t.case ? caseById[t.case] : null;
      out.push({ label: t.title, sub: `+${fmt(r.bp)} bp` + (c ? ` · case: ${c.title}` : ''), icon: c ? '◆' : '!', task: true, then: () => startTask(t) });
    }
    const hints = room ? P.guideObjectHints(g, ROOMS[roomId]) : [];
    if (hints.length) out.push({ label: 'Is there anything else I can do in here?', icon: '?', then: () => dialogue.say([`Have a look at ${hints.map((o) => 'the ' + lower(o.label.replace(/^The /, ''))).join(' and ')}. There\'s something for you to do there.`], () => guideChoices(g)) });
    // tasks this guide has left somewhere else: at the microscopes in the Teaching Laboratory, say
    const away = P.guideAwayHints(g, roomId);
    if (away.length) out.push({ label: 'Is there anything for me to do somewhere else?', icon: '⌖', then: () => dialogue.say([awayLine(away)], () => guideChoices(g)) });
    if (!out.length && P.careerReady(g)) out.push({ label: 'Thanks for today', icon: '✓', then: () => dialogue.say([L.done], () => guideChoices(g).filter((c) => c.icon !== '✓')) });
    out.push({ label: 'What\'s a day in your job like?', icon: '☼', then: () => dialogue.say([...L.about, ...L.day], () => guideChoices(g)) });
    out.push({ label: 'How did you get into this?', icon: '↗', then: () => dialogue.say([...(L.careerTalk.length ? L.careerTalk : []), 'How you get there: ' + L.route.map((r) => r.charAt(0).toLowerCase() + r.slice(1)).join('; then ') + '.'], () => guideChoices(g)) });
    if (s.careers[g]) out.push({ label: 'Show me your career file', icon: '★', then: () => openCareer(g) });
    out.push({ label: 'Goodbye', bye: true });
    return out;
  }

  /* where a guide's other tasks are, in a sentence: Yes: "Inside the liver", at station 2 in the Teaching Laboratory
     (the Downing Site). */
  function awayLine(away) {
    const where = (a) => (a.object.say || 'the ' + lower(a.object.label.replace(/^The /, '')) + ' in ' + (/^The /.test(a.room.name) ? lower(a.room.name) : a.room.name)) +
      (a.place && a.place.name !== a.room.name ? ` (${a.place.name.replace(/^The /, 'the ')})` : '');
    const items = away.slice(0, 3).map((a) => `"${a.task.title}", at ${where(a)}`);
    return 'Yes: ' + items.join('; and ') + '.' + (away.length > 3 ? ` And ${away.length - 3} more besides.` : '');
  }

  /* a lab opened from a thing in a room, just to look: a microscope with its own slide, a 3D molecule, the ECG */
  function openFreeLab(o) {
    const L = o.lab, lab = labByKey(L.key);
    if (!lab) return;
    const R = ROOMS[roomId], side = [];
    if (lab.kind === 'scope' && L.slide) {
      // the slide's own notes: what it is, and what to look for
      const box = h('div', null, h('p', { class: 'muted small' }, 'Loading…'));
      side.push(box);
      // the lab is fetching the same file for its loading bar: wait for that (boot.js), and take it from the cache
      const notes = 'assets/slides/' + L.slide + '/slide.json';
      preload([courseFile(LAB_ROOT, notes)]).then(() => fetch(LAB_ROOT + notes)).then((r) => r.json()).then((d) => {
        box.replaceChildren(d.description ? h('p', null, d.description) : '', ...(d.look_for && d.look_for.length ? [h('h4', null, 'Look for'), h('ul', null, ...d.look_for.map((t) => h('li', null, t)))] : []));
      }).catch(() => box.remove());
    }
    // a microscope is called by its station; anything else by what it shows
    const title = L.title || (lab.kind === 'scope' ? o.label : (lab.config && lab.config.title) || o.label);
    openLabPopup({ key: L.key, cfg: stationConfig(L.key, L.slide, L.title), instance: 'free:' + o.id, eyebrow: R ? R.name : null, title, side,
      onClose: () => { room && room.refresh(); } });
  }

  function onObject(o, ) {
    tour.onLook(o);
    if (o.route) { // a tent at the careers fair
      const r = ROUTES[o.route];
      dialogue.open({ speaker: { name: r.title }, lines: [...r.lines, 'People in this game who came this way, or could have: ' + r.guides.map((g) => 'the ' + guideTitle(g, true)).join(', ') + '.'],
        choices: [...r.guides.filter((g) => s.careers[g]).map((g) => ({ label: 'Career file: ' + guideTitle(g), icon: '★', then: () => openCareer(g) })), { label: 'Thanks', bye: true }], onClose: () => room && room.refresh() });
      return;
    }
    if (o.quiz) { dialogue.open({ speaker: { name: o.label }, lines: o.lines, choices: [{ label: 'Answer the five questions', icon: '?', then: () => { dialogue.close(); runQuiz(); } }, { label: 'Not now', bye: true }] }); return; }
    const offers = P.objectOffers(o.id);
    const choices = offers.map((t) => ({ label: t.title, sub: `+${fmt(rewardFor(t).bp)} bp · with the ${guideTitle(t.guide, true)}`, icon: t.case ? '◆' : '!', task: true, then: () => startTask(t) }));
    const act = activityAt(o.id);
    if (act) choices.push({ label: act.title, sub: 'An activity, just for interest: no base pairs', icon: '?', task: true, then: () => startActivity(act) });
    if (o.lab && labByKey(o.lab.key)) choices.push({ label: o.lab.label || 'Have a look', sub: 'Just to look round: no base pairs', icon: '◎', task: true, then: () => { dialogue.close(); openFreeLab(o); } });
    choices.push({ label: offers.length || act || o.lab ? 'Not now' : 'OK', bye: true });
    dialogue.open({ speaker: { name: o.label }, lines: o.lines && o.lines.length ? o.lines : ['Nothing to see here.'], choices, onClose: () => room && room.refresh() });
  }
  function runQuiz() {
    let m = null;
    const box = h('div', { class: 'quiz-modal' }, h('h2', null, 'Which jobs might suit you?'),
      quizWidget((ids, body) => {
        s.suggested = ids; game.persist(); sfx('career');
        body.append(h('h2', null, 'Three to look at first'), resultCards(ids), h('p', { class: 'muted small' }, 'Their places now have a star on the map. This is just to get you thinking.'),
          h('p', null, h('button', { class: 'btn', type: 'button', onclick: () => m.close() }, 'Done')));
      }));
    m = openModal(box, { label: 'Careers quiz' });
  }

  /* ---------- tasks ---------- */
  async function startActivity(a) {
    dialogue.close();
    await runTask(a);
    room && room.refresh();
  }
  async function startTask(t) {
    dialogue.close();
    const before = { capstone: P.capstoneOpen() };
    const res = await runTask(t);
    if (!res.done) { room && room.refresh(); return; }
    updateHud();
    const r = s.done[t.id];
    if (r) setTimeout(() => celebrate(t, before), 120);
    room && room.refresh();
  }
  function celebrate(t, before) {
    // a new level
    const L = LEVELS[game.level];
    if (s.flags.lastLevel !== game.level) {
      if (s.flags.lastLevel !== undefined && game.level > s.flags.lastLevel) { sfx('level'); toast(`You are now a ${L.name}. ${L.fact}`, { kind: 'level', icon: '🧬', ms: 6500 }); }
      s.flags.lastLevel = game.level; game.persist();
    }
    // a career file
    if (t.guide && P.careerReady(t.guide) && game.unlockCareer(t.guide)) {
      setTimeout(() => { sfx('career'); toast(`Career file unlocked: ${guideTitle(t.guide)}. It\'s in your notebook.`, { kind: 'good', icon: '★', ms: 6000 }); openCareer(t.guide, { justUnlocked: true }); }, 400);
    }
    // a case
    if (t.case) {
      const c = caseById[t.case];
      if (P.caseDone(c) && !s.flags['case:' + c.id]) {
        s.flags['case:' + c.id] = true; game.addBonus(c.bonus); updateHud();
        setTimeout(() => { sfx('level'); toast(`Case closed: ${c.title}. +${c.bonus} bp bonus.`, { kind: 'good', icon: '◆', ms: 6500 }); }, 900);
        if (c.final) setTimeout(() => import('./certificate.js').then((m) => m.openCertificate()), 1800);
      } else {
        const n = P.caseNext(c);
        if (n) toast(`${c.title} continues: ${P.whereNext(n)}.`, { icon: '◆', ms: 6500 });
      }
    }
    if (!before.capstone && P.capstoneOpen()) setTimeout(() => { sfx('career'); toast('A new case is open: A diagnosis for Maya. Find the consultant clinical geneticist at Clinical Genetics.', { kind: 'level', icon: '◆', ms: 8000 }); }, 2200);
    if (map) map.refresh();
  }

  /* ---------- keys ---------- */
  const onKey = (e) => {
    if (modalOpen() || dialogue.isOpen()) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'm' || e.key === 'M') { if (view === 'room') leaveRoom(); else go('map'); }
  };
  window.addEventListener('keydown', onKey);

  /* ---------- start ---------- */
  if (s.flags.lastLevel === undefined) { s.flags.lastLevel = game.level; game.persist(); }
  go(startView || 'map');
  if (startRoom && ROOMS[startRoom]) enterRoom(startRoom, null, startZoom); // ?continue&room=<id>, for testing
  // a new game starts with the medical student offering the tour (and a game left part way through it carries on);
  // games from before the tour, and anyone who skips it, get the welcome instead
  if (s.flags.tour === 'offer') setTimeout(() => tour.offer(), 300);
  else if (tourWaiting(s.flags.tour)) setTimeout(() => tour.resume(s.flags.tour), 300);
  else if (intro || !game.hasFlag('intro')) setTimeout(() => welcome(), 250);

  function welcome() {
    game.flag('intro');
    const sug = (s.suggested || []).map((g) => careerById[g]).filter(Boolean);
    const body = h('div', { class: 'welcome' },
      h('p', { class: 'eyebrow' }, 'Monday morning · Cambridge station'),
      h('h2', null, `Welcome to your Launchpad week, ${s.player.name}.`),
      h('p', null, 'Twelve people who work with genomes have agreed to let you shadow them this week. They work all over the city: in the hospital\'s laboratory and clinic, at the Medical School, on the Science Park, at the Science Festival and at the Genome Campus, ten miles south.'),
      h('ul', { class: 'welcome-list' },
        h('li', null, h('b', null, 'Choose a place on the map'), ' to go there, then walk about and talk to people. Someone with ', h('span', { class: 'bubble-demo new' }, '!'), ' has a task for you.'),
        h('li', null, h('b', null, 'Tasks'), ' use the same questions as the Launchpad course, and each shows the A-level specification points it covers.'),
        h('li', null, h('b', null, 'Your genome grows'), ' as you work: every task adds base pairs. Finish all of a guide\'s tasks to unlock their career file.'),
        h('li', null, h('b', null, 'Cases'), ' follow a family or a patient across the city. The last one brings the whole team together.')),
      sug.length ? h('p', { class: 'note career' }, 'Suggested for you: ' + sug.map((c) => c.title).join(', ') + '. Their places have a star.') : null,
      h('p', null, h('button', { class: 'btn', type: 'button', autofocus: true, onclick: () => m.close() }, 'Let\'s go')));
    const m = openModal(body, { label: 'Welcome' });
  }

  return {
    unmount() { window.removeEventListener('keydown', onKey); offSaved(); tour.destroy(); clearStage(); dialogue.close(); hudSize.disconnect(); root.style.removeProperty('--hud-h'); }
  };
}
export { plural, chips, CASES, taskById };
