/* The game's state: who the player is, what they have done, and their settings.
   Everything is kept in this browser (localStorage). Nothing is sent anywhere, as on the website.
   A save can also be downloaded as a file and loaded again, for school computers that forget. */
import { bus } from './util.js';

const KEY = 'launchpad-cambridge:save';
const SKEY = 'launchpad-cambridge:settings';
export const SAVE_VERSION = 1;

/** Progress is counted in base pairs (bp): the player's genome grows as they work. */
export const LEVELS = [
  { at: 0, name: 'Nucleotide', fact: 'A sugar, a phosphate and a base: the monomer of DNA.' },
  { at: 400, name: 'Base pair', fact: 'Two nucleotides on opposite strands, held by two or three hydrogen bonds.' },
  { at: 1200, name: 'Codon', fact: 'Three bases that code for one amino acid, or say "stop".' },
  { at: 2600, name: 'Gene', fact: 'A section of DNA that codes for a polypeptide or a functional RNA.' },
  { at: 4800, name: 'Chromosome', fact: 'One very long DNA molecule wound round histones. You have 46.' },
  { at: 8000, name: 'Genome', fact: 'All of an organism\'s genetic material: about 3.1 billion base pairs in one set of yours.' }
];
export const levelOf = (bp) => { let i = 0; LEVELS.forEach((l, k) => { if (bp >= l.at) i = k; }); return i; };

export const DEFAULT_SETTINGS = { sound: true, volume: 0.5, textScale: 1, reduceMotion: false, typewriter: true };

function blank() {
  return {
    v: SAVE_VERSION,
    created: new Date().toISOString().slice(0, 10),
    player: null,              // { name, look: {...avatar choices}, fav: 'bio' }
    bp: 0,
    done: {},                  // taskId -> { on: 'YYYY-MM-DD', first: bool, bp }
    met: {},                   // guideId -> true, once you have talked to them
    careers: {},               // guideId -> true, once their career file is unlocked
    words: {},                 // glossary terms met
    flags: { tour: 'offer' },  // tutorial and story flags: a new game starts by offering the tour (ui/tour.js)
    suggested: [],             // guides suggested by the careers quiz
    labs: {},                  // what the course's labs keep (src/labs/host.js): lab -> { its own keys }
    labTicks: {},              // the steps ticked in the labs, by task: taskId -> { step id: 1 }
    lastPlace: null
  };
}

const read = (k) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

export const storageWorks = (() => { try { localStorage.setItem('__lp_probe', '1'); localStorage.removeItem('__lp_probe'); return true; } catch (e) { return false; } })();

export const game = {
  save: read(KEY),
  settings: Object.assign({}, DEFAULT_SETTINGS, read(SKEY) || {}),

  hasSave() { return !!(this.save && this.save.player && this.save.player.name); },
  newGame() { this.save = blank(); return this.save; },
  persist() {
    if (!this.save) return false;
    const ok = write(KEY, this.save);
    bus.emit('saved', ok);
    return ok;
  },
  saveSettings() { write(SKEY, this.settings); bus.emit('settings', this.settings); },
  erase() { try { localStorage.removeItem(KEY); } catch (e) { /* nothing to do */ } this.save = null; },

  /** Accept a save loaded from a file, if it looks like one of ours. */
  load(obj) {
    if (!obj || typeof obj !== 'object' || !obj.player || !obj.player.name) return false;
    this.save = Object.assign(blank(), obj);
    this.persist();
    return true;
  },
  exportBlob() {
    return new Blob([JSON.stringify(Object.assign({ game: 'Launchpad: Cambridge' }, this.save), null, 1)], { type: 'application/json' });
  },

  get level() { return levelOf(this.save ? this.save.bp : 0); },
  isDone(id) { return !!(this.save && this.save.done[id]); },

  /** Record a finished task. Returns what changed, so the interface can celebrate it. */
  complete(task, bp, first) {
    const s = this.save;
    if (s.done[task.id]) return null;
    const before = levelOf(s.bp);
    s.done[task.id] = { on: new Date().toISOString().slice(0, 10), first: !!first, bp };
    s.bp += bp;
    const after = levelOf(s.bp);
    this.persist();
    const res = { bp, levelUp: after > before ? LEVELS[after] : null };
    bus.emit('task-done', task, res);
    return res;
  },
  addBonus(bp) { this.save.bp += bp; this.persist(); },
  meet(guideId) { if (!this.save.met[guideId]) { this.save.met[guideId] = true; this.persist(); bus.emit('met', guideId); } },
  unlockCareer(guideId) {
    if (this.save.careers[guideId]) return false;
    this.save.careers[guideId] = true; this.persist(); bus.emit('career', guideId); return true;
  },
  learn(term) { if (!this.save.words[term]) { this.save.words[term] = true; this.persist(); } },
  flag(name, v = true) { this.save.flags[name] = v; this.persist(); },
  hasFlag(name) { return !!(this.save && this.save.flags[name]); }
};

export function applySettings() {
  const s = game.settings;
  document.documentElement.style.setProperty('--text-scale', String(s.textScale || 1));
  document.documentElement.classList.toggle('reduce-motion', !!s.reduceMotion);
}
