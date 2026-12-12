/* What people say: a box at the foot of the scene with the speaker's portrait, their words typed out (or all at
   once, if the player prefers) and, at the end, the things you can say back. Every line waits for the player to press
   Next (or tap the words, or press Enter), the last one too, so the replies never arrive before the words have been
   read. In a simple chat, where the only reply is to say goodbye, that reply (Thanks, or OK) takes Next's place on
   the last line, so one press ends it; a press while the words are still being typed shows them all instead, and
   a second press straight after the first doesn't count, so a double click can't close the box unread. The box
   stays below the bar at the top, so the words stay in view with the replies under them, and a long list of
   replies scrolls. Screen readers hear each line once it is all there. */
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
  // messages that pop up while someone is talking go just above the box (game.css), so they need its height
  const root = document.documentElement;
  new ResizeObserver(() => { if (state) root.style.setProperty('--talk-h', Math.ceil(box.getBoundingClientRect().height) + 'px'); }).observe(box);

  let typer = null;   // the line being typed, if any
  function stopTyping() {
    if (!typer) return;
    typer.stop = true; typer = null;
    portrait.classList.remove('talking'); text.removeAttribute('aria-busy');
  }
  function typeLine(html, done) {
    stopTyping();   // a line still being typed from before must not carry on over this one
    text.innerHTML = '';
    const target = rich('p', html);
    if (!game.settings.typewriter || reducedMotion()) { text.append(target); done(); return () => {}; }
    // type the text content, then swap in the rich version (keeps <sup>, <i> and so on)
    const plain = target.textContent;
    const p = h('p'); text.append(p);
    const me = { stop: false }; typer = me;
    let i = 0;
    portrait.classList.add('talking'); text.setAttribute('aria-busy', 'true');
    const finish = () => { if (me.stop) return; stopTyping(); text.innerHTML = ''; text.append(target); done(); };
    const tick = () => {
      if (me.stop) return;
      i = Math.min(plain.length, i + 2);
      p.textContent = plain.slice(0, i);
      if (i % 6 === 0) sfx('talk');
      if (i < plain.length) setTimeout(tick, 16); else finish();
    };
    tick();
    return finish;
  }

  const replies = (s) => { const list = typeof s.choices === 'function' ? s.choices() : (s.choices || []); return list.length ? list : [{ label: 'Goodbye', bye: true }]; };
  // a simple chat: the only reply is to say goodbye
  const loneBye = (s) => { const r = replies(s); return r.length === 1 && r[0].bye ? r[0] : null; };
  function labelNext(bye) {
    next.textContent = '';
    if (bye) next.append(bye.label); else next.append('Next', h('span', { 'aria-hidden': 'true' }, ' ›'));
  }
  function showLine() {
    const s = state;
    const line = s.lines[s.i];
    choices.innerHTML = ''; next.hidden = false; s.atChoices = false;
    if (!String(line ?? '').trim()) {   // nothing to read: on to the next line, or the replies
      s.typing = false;
      if (s.i < s.lines.length - 1) { s.i++; showLine(); } else showChoices();
      return;
    }
    // on the last line of a simple chat, its goodbye (Thanks, or OK) takes Next's place
    s.bye = s.i === s.lines.length - 1 ? loneBye(s) : null;
    labelNext(s.bye);
    s.typing = true;
    // when the line is all there it stays, with Next (or the goodbye in its place), until the player moves on
    s.skip = typeLine(line, () => { s.typing = false; });
  }
  function showChoices() {
    const s = state;
    next.hidden = true; s.atChoices = true;
    choices.innerHTML = '';
    const items = replies(s);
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
    const s = state; if (!s || s.atChoices) return;
    const now = performance.now(), since = now - (s.pressed || 0);
    if (s.typing && s.skip) { s.pressed = now; s.skip(); return; }   // the first press shows the whole line at once
    if (s.i < s.lines.length - 1) { s.pressed = now; s.i++; showLine(); sfx('click'); }
    else if (s.bye) {                                    // the goodbye of a simple chat ends it,
      if (since < 400) return;                           // but not as the second half of a double click
      sfx('click'); close();
    } else { s.pressed = now; showChoices(); sfx('click'); }   // after the last line, the replies
  }
  next.addEventListener('click', advance);
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    else if ((e.key === 'Enter' || e.key === ' ') && !next.hidden && document.activeElement === next) { /* the button handles it */ }
  });
  text.addEventListener('click', advance);

  function open({ speaker, lines, choices: ch, onClose }) {
    if (state && state.onClose) state.onClose();
    state = { lines: (lines && lines.length) ? lines : [''], i: 0, choices: ch, onClose, pressed: performance.now() };   // opening counts as a press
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
    state.lines = lines; state.i = 0; state.pressed = performance.now(); if (ch !== undefined) state.choices = ch;
    showLine(); next.focus({ preventScroll: true });
  }
  function close() {
    if (!state) return;
    const s = state; state = null;
    stopTyping();
    box.hidden = true;
    document.body.classList.remove('in-talk'); root.style.removeProperty('--talk-h');
    if (s.onClose) s.onClose();
  }
  return { open, say, close, isOpen: () => !!state, refreshChoices: () => { if (state && state.atChoices) showChoices(); } };
}
