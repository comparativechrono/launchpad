/* The lab test: opens every one of the course's labs that the game uses, as the game opens them (src/labs/host.js),
   checks that each one draws, does one thing in each and checks that the lab says so (the events that tick the
   steps of a task), then closes it and checks that it was cleaned up. Run it after tools/copy_labs.py. Your saved
   game is not touched: saving is switched off while it runs. */
import { LABS } from '../src/data/course.js';
import { game } from '../src/core/state.js';
import { mountLab } from '../src/labs/host.js';

const log = document.getElementById('log');
const say = (s, cls) => { const line = document.createElement('div'); line.textContent = s; if (cls) line.className = cls; log.append(line); log.scrollTop = log.scrollHeight; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const stage = document.getElementById('stage');

game.persist = () => true;
game.save = game.newGame();
game.save.player = { name: 'Test', fav: 'bio', look: {} };

/** Wait until test() is true, or give up after ms. */
async function until(test, ms = 15000) {
  const t0 = performance.now();
  while (performance.now() - t0 < ms) { if (test()) return true; await wait(100); }
  return false;
}
const button = (el, text) => [...el.querySelectorAll('button')].find((b) => b.textContent.trim() === text && !b.disabled);

/* one thing to do in each kind of lab, and the event it should send */
const TRY = {
  async scope(el, cfg, heard) {
    if (!(await until(() => el.querySelector('.scope-osd canvas')))) return 'no slide was drawn';
    await wait(800);
    const b = button(el, '40×');
    if (!b) return 'no 40× objective';
    b.click();
    const slide = (cfg.slides[0].id || cfg.slides[0]);
    if (!(await until(() => heard.some(([n, v]) => n === 'scope:mag:' + slide && v === 40), 4000))) return 'choosing 40× sent nothing';
    if (cfg.slides.length > 1) {
      const other = cfg.slides[1];
      button(el, other.name).click();
      if (!(await until(() => heard.some(([n]) => n === 'scope:open:' + other.id), 8000))) return `opening ${other.id} sent nothing`;
    }
    return null;
  },
  async mol3d(el, cfg, heard) {
    if (el.querySelector('.lab-error')) return 'warn: ' + el.querySelector('.lab-error').textContent;
    if (!(await until(() => el.querySelector('.mol-view canvas')))) return 'no 3D view was drawn';
    const bar = [...el.querySelectorAll('.scene-bar .btn')];
    if (bar.length !== cfg.scenes.length) return `${bar.length} views, not ${cfg.scenes.length}`;
    for (let i = 0; i < bar.length; i++) {
      bar[i].click();
      if (!(await until(() => heard.some(([n, v]) => n === 'mol:scene' && v === i + 1), 15000))) return `view ${i + 1} sent nothing`;
      const ev = cfg.scenes[i].event;
      if (ev && !heard.some(([n]) => n === ev)) return `view ${i + 1} didn't send ${ev}`;
    }
    return null;
  },
  async ecg(el, cfg, heard) {
    if (!(await until(() => el.querySelector('.ecg-paper')))) return 'no ECG paper';
    for (const r of cfg.recordings) {
      const b = button(el, r.name);
      if (!b) return `no button for ${r.name}`;
      b.click();
      const short = r.id.replace(/^ecg-/, '');
      if (!(await until(() => heard.some(([n]) => n === 'ecg:open:' + short), 8000))) return `opening ${r.name} sent nothing`;
    }
    return null;
  },
  async organbath(el, cfg, heard) {
    if (!(await until(() => el.querySelector('.ob-concs .btn')))) return 'no concentrations to choose';
    const concs = [...el.querySelectorAll('.ob-concs .btn')];
    const status = () => (el.querySelector('.ob-status') || {}).textContent || '';
    concs[0].click();
    if (!(await until(() => /levelled off/.test(status()), 20000))) return 'the first dose never levelled off';
    concs[1].click();   // the first response is measured when the next dose goes in
    if (!(await until(() => heard.some(([n, v]) => n === 'bath:control:acetylcholine' && v >= 1), 20000))) return 'no response was recorded';
    return null;
  }
};

async function runAll() {
  log.textContent = '';
  const errors = [];
  const onErr = (e) => errors.push(String(e.message || e.reason || e));
  window.addEventListener('error', onErr); window.addEventListener('unhandledrejection', onErr);
  let ok = 0, warn = 0;
  const bad = [];
  for (const [key, lab] of Object.entries(LABS)) {
    const heard = [], t0 = performance.now();
    const box = document.createElement('div'); box.className = 'box'; stage.replaceChildren(box);
    const inst = mountLab(key, { parent: box, instance: 'test:' + key, onEvent: (n, v) => heard.push([n, v]) });
    await inst.ready;
    let problem = inst.failed() && lab.kind !== 'mol3d' ? 'the lab failed: ' + (box.querySelector('.lab-error') || {}).textContent : null;
    if (!problem) {
      try { problem = await TRY[lab.kind](inst.el, lab.config || {}, heard); } catch (e) { problem = e.message; }
    }
    // the course tells its students where its slides and organ bath were first made; the game's players needn't know
    // (tools/copy_labs.py changes those words as it copies the labs)
    if (!problem && /workbench/i.test(inst.el.textContent)) problem = 'it mentions the BMS workbench: ' + inst.el.textContent.match(/[^.]*workbench[^.]*/i)[0].trim();
    inst.destroy();
    await wait(400);
    const OSD = window.OpenSeadragon;
    if (!problem && OSD && OSD._viewers && [...OSD._viewers.keys()].some((v) => v && inst.el.contains(v))) problem = 'its slide viewer was not destroyed';
    if (!problem && inst.el.isConnected) problem = 'it was still on the page after closing';
    const ms = Math.round(performance.now() - t0);
    if (!problem) { ok++; say(`  ✓ ${key} (${lab.kind}): ${heard.length} events in ${ms} ms`); }
    else if (problem.startsWith('warn: ')) { warn++; say(`  ! ${key} (${lab.kind}): ${problem.slice(6)} (this browser can't draw 3D)`, 'warn'); }
    else { bad.push(key); say(`  ✗ ${key} (${lab.kind}): ${problem}`, 'bad'); }
  }
  stage.replaceChildren();
  const total = Object.keys(LABS).length;
  say(`\n${ok} of ${total} labs work${warn ? `, ${warn} can't run in this browser` : ''}.` + (bad.length ? ` These don't: ${bad.join(', ')}.` : ''), bad.length ? 'bad' : '');
  if (errors.length) say('Errors in the page:\n  ' + errors.join('\n  '), 'bad');
  window.__labtest = { ok, warn, total, bad, errors };
}
document.getElementById('go').addEventListener('click', runAll);
if (new URLSearchParams(location.search).has('auto')) runAll();
