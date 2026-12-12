/* Dialog boxes and toasts. A dialog keeps focus inside it, closes with Escape, and gives focus back afterwards. */
import { h, trapFocus } from '../core/util.js';
import { sfx } from '../core/audio.js';

const root = () => document.getElementById('modal-root');
const stack = [];

export function openModal(content, { label = 'Dialog', wide = false, onClose, closable = true, cls = '' } = {}) {
  const prev = document.activeElement;
  const closeBtn = closable ? h('button', { class: 'modal-x', type: 'button', 'aria-label': 'Close' }, '×') : null;
  const card = h('div', { class: 'modal-card' + (wide ? ' wide' : '') + (cls ? ' ' + cls : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': label, tabindex: '-1' }, closeBtn, content);
  const shade = h('div', { class: 'modal-shade' }, card);
  root().append(shade);
  const untrap = trapFocus(card);
  let closed = false;
  const close = (why) => {
    if (closed) return; closed = true;
    untrap(); shade.classList.add('out');
    setTimeout(() => shade.remove(), 160);
    stack.splice(stack.indexOf(entry), 1);
    if (prev && prev.focus) prev.focus({ preventScroll: true });
    if (onClose) onClose(why);
  };
  const entry = { close, closable };
  stack.push(entry);
  if (closeBtn) closeBtn.addEventListener('click', () => { sfx('close'); close('x'); });
  shade.addEventListener('mousedown', (e) => { if (e.target === shade && closable) close('shade'); });
  requestAnimationFrame(() => {
    const first = card.querySelector('[autofocus]') || card.querySelector('button.btn, input, textarea, select') || card;
    first.focus({ preventScroll: true });
  });
  return { close, card };
}
export const modalOpen = () => stack.length > 0;

document.addEventListener('keydown', (e) => {
  // a lab may use Escape itself (the microscope: to stop measuring), and says so by preventing its default
  if (e.key === 'Escape' && stack.length && !e.defaultPrevented) {
    const top = stack[stack.length - 1];
    if (top.closable) { e.preventDefault(); top.close('esc'); }
  }
});

export function toast(msg, { kind = '', ms = 4200, icon } = {}) {
  const box = document.getElementById('toasts');
  const t = h('div', { class: 'toast ' + kind }, icon ? h('span', { class: 'toast-ic', 'aria-hidden': 'true' }, icon) : null, h('span', null, msg));
  box.append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, ms);
}

/** Ask a yes/no question in a dialog. Resolves true or false. */
export function confirmBox(text, { yes = 'Yes', no = 'Cancel', danger = false } = {}) {
  return new Promise((resolve) => {
    let answered = false;
    const body = h('div', { class: 'confirm' }, h('p', null, text),
      h('p', { class: 'row' },
        h('button', { class: 'btn' + (danger ? ' danger' : ''), type: 'button', onclick: () => { answered = true; m.close(); resolve(true); } }, yes),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => { answered = true; m.close(); resolve(false); } }, no)));
    const m = openModal(body, { label: text, onClose: () => { if (!answered) resolve(false); } });
  });
}
