/* What people say: a box at the foot of the scene with the speaker's portrait, their words typed out (or all at
   once, if the player prefers) and, at the end, the things you can say back. Screen readers hear each line. */
import { h, rich, put, reducedMotion } from '../core/util.js';
import { game } from '../core/state.js';
import { sfx } from '../core/audio.js';

export function createDialogue(host) {
  const box = h('section', { class: 'dlg', hidden: true, 'aria-label': 'Conversation' });
  const portrait = h('div', { class: 'dlg-portrait' });
  const name = h('p', { class: 'dlg-name' });
  const text = h('div', { class: 'dlg-text', 'aria-live': 'polite' });
  const choices = h('div', { class: 'dlg-choices' });
  const next = h('button', { class: 'btn small dlg-next', type: 'button' }, 'Next', h('span', { 'aria-hidden': 'true' }, ' ›'));
  box.append(portrait, h('div', { class: 'dlg-body' }, name, text, h('div', { class: 'dlg-foot' }, choices, next)));
  host.append(box);
  let state = null;

  function typeLine(html, done) {
    text.innerHTML = '';
    const target = rich('p', html);
    if (!game.settings.typewriter || reducedMotion()) { text.append(target); done(); return () => {}; }
    // type the text content, then swap in the rich version (keeps <sup>, <i> and so on)
    const plain = target.textContent;
    const p = h('p'); text.append(p);
    let i = 0, stop = false;
    portrait.classList.add('talking');
    const tick = () => {
      if (stop) return;
      i = Math.min(plain.length, i + 2);
      p.textContent = plain.slice(0, i);
      if (i % 6 === 0) sfx('talk');
      if (i < plain.length) setTimeout(tick, 16);
      else { text.innerHTML = ''; text.append(target); portrait.classList.remove('talking'); done(); }
    };
    tick();
    return () => { stop = true; text.innerHTML = ''; text.append(target); portrait.classList.remove('talking'); done(); };
  }

  function showLine() {
    const s = state;
    const line = s.lines[s.i];
    choices.innerHTML = ''; next.hidden = false;
    s.typing = true;
    s.skip = typeLine(line, () => {
      s.typing = false;
      if (s.i === s.lines.length - 1) showChoices();
    });
  }
  function showChoices() {
    const s = state;
    next.hidden = true;
    choices.innerHTML = '';
    const list = typeof s.choices === 'function' ? s.choices() : (s.choices || []);
    const items = list.length ? list : [{ label: 'Goodbye', bye: true }];
    for (const c of items) {
      const b = h('button', { class: 'dlg-choice' + (c.task ? ' task' : '') + (c.bye ? ' bye' : ''), type: 'button' },
        c.icon ? h('span', { class: 'dlg-ic', 'aria-hidden': 'true' }, c.icon) : null, h('span', { class: 'dlg-l' }, c.label), c.sub ? h('span', { class: 'dlg-sub' }, c.sub) : null);
      b.addEventListener('click', () => {
        sfx('click');
        if (c.bye) { close(); return; }
        if (c.then) c.then();
      });
      choices.append(b);
    }
    const first = choices.querySelector('button'); if (first) first.focus({ preventScroll: true });
  }
  function advance() {
    const s = state; if (!s) return;
    if (s.typing && s.skip) { s.skip(); return; }
    if (s.i < s.lines.length - 1) { s.i++; showLine(); sfx('click'); }
  }
  next.addEventListener('click', advance);
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    else if ((e.key === 'Enter' || e.key === ' ') && !next.hidden && document.activeElement === next) { /* the button handles it */ }
  });
  text.addEventListener('click', advance);

  function open({ speaker, lines, choices: ch, onClose }) {
    if (state && state.onClose) state.onClose();
    state = { lines: (lines && lines.length) ? lines : [''], i: 0, choices: ch, onClose };
    portrait.innerHTML = '';
    if (speaker.img) {
      const im = h('img', { src: speaker.img, alt: '', width: 120, height: 120, decoding: 'async' });
      // if the picture can't be loaded, draw the face instead
      if (speaker.svg) im.addEventListener('error', () => { if (portrait.contains(im)) portrait.innerHTML = speaker.svg; }, { once: true });
      portrait.append(im);
    } else if (speaker.svg) portrait.innerHTML = speaker.svg;
    document.body.classList.add('in-talk');   // messages move up out of the way while someone is talking
    portrait.classList.toggle('none', !speaker.img && !speaker.svg);
    name.innerHTML = ''; put(name, h('b', null, speaker.name), speaker.sub ? h('span', null, speaker.sub) : null);
    box.hidden = false; box.classList.remove('out');
    showLine();
    next.focus({ preventScroll: true });
  }
  /** Replace what is said without closing (after a choice). */
  function say(lines, ch) {
    if (!state) return;
    state.lines = lines; state.i = 0; if (ch !== undefined) state.choices = ch;
    showLine(); next.focus({ preventScroll: true });
  }
  function close() {
    if (!state) return;
    const s = state; state = null;
    box.hidden = true;
    document.body.classList.remove('in-talk');
    if (s.onClose) s.onClose();
  }
  return { open, say, close, isOpen: () => !!state, refreshChoices: () => { if (state && !state.typing && state.i === state.lines.length - 1) showChoices(); } };
}
