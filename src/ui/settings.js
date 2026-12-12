/* Settings: sound, text size, motion and how dialogue appears. Kept in this browser, apart from the saved game. */
import { h } from '../core/util.js';
import { game, applySettings } from '../core/state.js';
import { openModal } from './modal.js';
import { sfx } from '../core/audio.js';

/** The settings box. In the game, tour is a function that starts the tour again. */
export function openSettings({ tour } = {}) {
  const s = game.settings;
  const set = (k, v) => { s[k] = v; game.saveSettings(); applySettings(); };
  const toggle = (k, label, help) => {
    const inp = h('input', { type: 'checkbox', checked: s[k] ? true : null });
    inp.addEventListener('change', () => { set(k, inp.checked); if (k === 'sound' && inp.checked) sfx('right'); });
    return h('label', { class: 'set-row' }, inp, h('span', null, h('b', null, label), help ? h('span', { class: 'muted small' }, help) : null));
  };
  const sizes = [[0.9, 'Smaller'], [1, 'Normal'], [1.15, 'Larger'], [1.3, 'Largest']];
  const sizeRow = h('div', { class: 'seg', role: 'group', 'aria-label': 'Text size' }, ...sizes.map(([v, label]) => {
    const b = h('button', { type: 'button', class: 'seg-b', 'aria-pressed': String(Math.abs((s.textScale || 1) - v) < 0.01) }, label);
    b.addEventListener('click', () => { set('textScale', v); for (const x of sizeRow.children) x.setAttribute('aria-pressed', String(x === b)); });
    return b;
  }));
  const vol = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: s.volume ?? 0.5, 'aria-label': 'Volume' });
  vol.addEventListener('change', () => { set('volume', Number(vol.value)); sfx('click'); });
  const body = h('div', { class: 'settings' },
    h('h2', null, 'Settings'),
    toggle('sound', 'Sound effects', 'Small clicks and chimes. Off is best in a classroom.'),
    h('label', { class: 'set-row' }, h('span', { class: 'set-ic', 'aria-hidden': 'true' }, '♪'), h('span', null, h('b', null, 'Volume'), vol)),
    h('div', { class: 'set-row' }, h('span', { class: 'set-ic', 'aria-hidden': 'true' }, 'Aa'), h('span', null, h('b', null, 'Text size'), sizeRow)),
    toggle('reduceMotion', 'Reduce motion', 'Stops the helix turning, the bobbing and the slides. Your device\'s own setting is always followed too.'),
    toggle('typewriter', 'Type out what people say', 'When this is off, speech appears all at once.'),
    tour ? h('div', { class: 'set-row' }, h('span', { class: 'set-ic', 'aria-hidden': 'true' }, '⌖'),
      h('span', null, h('b', null, 'The tour'), h('span', { class: 'muted small' }, 'The medical student shows you how the map works, and takes you to the Genomic Laboratory and the Medical School.'),
        h('button', { class: 'btn small ghost set-tour', type: 'button', onclick: () => { m.close(); tour(); } }, 'Take the tour'))) : null,
    h('h3', null, 'Controls'),
    h('ul', { class: 'controls-list' },
      h('li', null, h('kbd', null, '←'), h('kbd', null, '↑'), h('kbd', null, '→'), h('kbd', null, '↓'), ' or ', h('kbd', null, 'W'), h('kbd', null, 'A'), h('kbd', null, 'S'), h('kbd', null, 'D'), ' to walk; or click or tap the floor.'),
      h('li', null, h('kbd', null, 'E'), ' or ', h('kbd', null, 'Enter'), ' to talk to someone or look at something next to you.'),
      h('li', null, h('kbd', null, 'Tab'), ' moves between the people and things in a room; ', h('kbd', null, 'Enter'), ' walks you to them.'),
      h('li', null, h('kbd', null, 'Esc'), ' closes a box. ', h('kbd', null, 'M'), ' goes back to the map.')));
  const m = openModal(body, { label: 'Settings' });
}
