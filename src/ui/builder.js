/* The character creator: make yourself in the same drawing style as the twelve guides.
   Adapted from the Launchpad avatar maker (nextgenmed/avatar-maker/avatar.js, GPL-3.0), which builds on
   favrora/Avatar-Maker. Every choice is a real button with aria-pressed, as in the original. */
import { h, rich, cap } from '../core/util.js';
import { game } from '../core/state.js';
import { SUBJECTS } from '../data/course.js';
import { AM, layer, partSvg, portraitSvg, fullSvg, DEFAULT_LOOK, EXTRA_CLOTHES, BACK_HAIR, randomLook } from '../avatar/avatar.js';
import { sfx } from '../core/audio.js';
import { toast } from './modal.js';

/* What a thumbnail zooms in on, per layer (from the avatar maker). */
const VIEW = { clothes: '40 240 280 120', badge: '110 245 140 110', accessories: '82 74 196 168', eyebrows: '120 140 120 56', eyes: '118 158 124 56',
  mouth: '140 196 80 48', hair: '46 26 268 206', facialhair: '112 158 136 104', glasses: '108 150 144 80', back: '40 30 280 330' };

const TABS = [
  { id: 'face', label: 'Face', layers: ['skin', 'eyes', 'eyebrows', 'mouth'] },
  { id: 'hair', label: 'Hair', layers: ['hair', 'hairColour', 'back', 'facialhair'] },
  { id: 'clothes', label: 'Clothes', layers: ['clothes', 'cloth', 'top', 'badge'] },
  { id: 'extras', label: 'Extras', layers: ['glasses', 'accessories'] }
];
const PRESETS = [
  { label: 'In the laboratory', set: { clothes: 'c_labcoat', badge: 'badge_on' } },
  { label: 'In the clinic', set: { clothes: 'c_scrubs', badge: 'badge_on' } },
  { label: 'At a desk', set: { clothes: 'c_sweater', badge: 'badge_off' } },
  { label: 'Surprise me', random: true }
];
const LAYER_LABEL = { eyes: 'Eyes', eyebrows: 'Eyebrows', mouth: 'Mouth', hair: 'Hair', facialhair: 'Facial hair', clothes: 'What you wear', badge: 'Lanyard',
  glasses: 'Glasses', accessories: 'Accessories', back: 'Long hair at the back' };
const TOPS = ['#ffffff', '#13223b', '#c8102e', '#17803a', '#6b46c1', '#e08a00', '#65c9ff', '#8a93a0'];

export function mount(root, { show, edit = false }) {
  const s = game.save;
  const look = Object.assign({}, DEFAULT_LOOK, s.player ? s.player.look : {});
  let name = s.player ? s.player.name : '';
  let fav = s.player ? s.player.fav : null;
  let tab = 'face';

  const portrait = h('div', { class: 'b-portrait' });
  const figure = h('div', { class: 'b-figure' });
  const nameIn = h('input', { type: 'text', id: 'b-name', maxlength: 20, value: name, placeholder: 'A first name or a nickname', autocomplete: 'off', spellcheck: 'false' });
  const go = h('button', { class: 'btn big', type: 'button' }, edit ? 'Save changes' : 'Start my week');
  const tabBar = h('div', { class: 'b-tabs', role: 'tablist', 'aria-label': 'Parts of your avatar' });
  const panel = h('div', { class: 'b-panel', role: 'tabpanel' });

  const favBox = h('div', { class: 'b-fav', role: 'group', 'aria-labelledby': 'b-fav-h' }, ...Object.entries(SUBJECTS).map(([k, sub]) => {
    const b = h('button', { type: 'button', class: 'fav-b ' + k, 'aria-pressed': String(fav === k) }, h('span', { class: 'chip ' + k }, sub.name));
    b.addEventListener('click', () => { fav = k; sfx('click'); for (const x of favBox.children) x.setAttribute('aria-pressed', String(x === b)); check(); });
    return b;
  }));

  function check() {
    name = nameIn.value.trim();
    go.disabled = !name || !fav;
    go.title = !name ? 'Type a name first' : !fav ? 'Choose a favourite subject' : '';
  }
  nameIn.addEventListener('input', check);

  function draw() {
    portrait.innerHTML = portraitSvg(look, { disc: true, label: 'Your avatar' });
    figure.innerHTML = fullSvg(look, { cls: 'idle' }) + '<div class="b-floor" aria-hidden="true"></div>';
    for (const b of panel.querySelectorAll('[data-layer]')) b.setAttribute('aria-pressed', String(String(look[b.dataset.layer]) === b.dataset.opt));
  }

  function thumb(layerId, optSvg) {
    return `<svg viewBox="${VIEW[layerId] || '0 0 360 360'}" aria-hidden="true"><path fill="${look.skin}" d="${layer('skin').draw.match(/d="([^"]+)"/)[1]}"/>${optSvg}</svg>`;
  }
  const tinted = (svg, col) => svg.replace(/(<path[^>]*class="tinted"[^>]*?)fill="#[0-9a-fA-F]{3,6}"/g, `$1fill="${col}"`);

  function optionButtons(layerId) {
    const box = h('div', { class: 'opts' });
    let opts;
    if (layerId === 'clothes') opts = layer('clothes').options.map((o) => ({ id: o.id, label: o.label, svg: tinted(o.svg, look.cloth) }))
      .concat(EXTRA_CLOTHES.map((x) => ({ id: x.id, label: x.label, svg: x.svg(look.cloth, look.top || '#ffffff') })));
    else if (layerId === 'back') opts = BACK_HAIR.map((b) => ({ id: b.id, label: b.label, svg: null }));
    else opts = layer(layerId).options.map((o) => ({ id: o.id, label: o.label, svg: (layerId === 'hair' || layerId === 'facialhair') ? tinted(o.svg, look.hairColour) : o.svg }));
    for (const o of opts) {
      const none = o.label === 'None';
      const b = h('button', { type: 'button', class: none ? 'none' : '', 'data-layer': layerId, 'data-opt': o.id, 'aria-pressed': 'false', title: o.label, 'aria-label': LAYER_LABEL[layerId] + ': ' + o.label });
      if (none) b.textContent = 'None';
      else if (layerId === 'back') b.innerHTML = portraitSvg(Object.assign({}, look, { back: o.id }));
      else b.innerHTML = thumb(layerId, o.svg);
      b.addEventListener('click', () => { look[layerId] = o.id; sfx('click'); draw(); });
      box.append(b);
    }
    return box;
  }
  function swatches(key, title, list) {
    const box = h('div', { class: 'swatches', role: 'group', 'aria-label': title });
    for (const c of list) {
      const b = h('button', { type: 'button', style: { background: c.value }, title: c.label, 'aria-label': title + ': ' + c.label, 'aria-pressed': String(look[key] === c.value) });
      b.addEventListener('click', () => { look[key] = c.value; sfx('click'); for (const x of box.children) x.setAttribute('aria-pressed', String(x === b)); renderPanel(); draw(); });
      box.append(b);
    }
    return box;
  }
  function section(title, body, note) { return h('section', { class: 'layer' }, h('h3', null, title), note ? h('p', { class: 'muted small' }, note) : null, body); }

  function renderPanel() {
    panel.innerHTML = '';
    const t = TABS.find((x) => x.id === tab);
    for (const l of t.layers) {
      if (l === 'skin') panel.append(section('Skin', swatches('skin', 'Skin', AM.skinTones)));
      else if (l === 'hairColour') panel.append(section('Hair colour', swatches('hairColour', 'Hair colour', AM.hairColours)));
      else if (l === 'cloth') panel.append(section('Colour of what you wear', swatches('cloth', 'Colour of what you wear', AM.clothColours)));
      else if (l === 'top') {
        if (EXTRA_CLOTHES.some((x) => x.id === look.clothes)) panel.append(section('Colour of your top', swatches('top', 'Colour of your top', TOPS.map((v) => ({ value: v, label: v })))));
      } else if (l === 'back') panel.append(section(LAYER_LABEL.back, optionButtons('back'), 'Adds long hair behind your face. Try it with a fringe from the hair choices.'));
      else panel.append(section(LAYER_LABEL[l], optionButtons(l)));
    }
    draw();
  }
  for (const t of TABS) {
    const b = h('button', { type: 'button', role: 'tab', class: 'b-tab', 'aria-selected': String(t.id === tab), id: 'tab-' + t.id }, t.label);
    b.addEventListener('click', () => { tab = t.id; sfx('click'); for (const x of tabBar.children) x.setAttribute('aria-selected', String(x === b)); renderPanel(); });
    tabBar.append(b);
  }
  const presets = h('div', { class: 'presets' }, ...PRESETS.map((p) => h('button', { type: 'button', onclick: () => {
    if (p.random) Object.assign(look, randomLook()); else Object.assign(look, p.set);
    sfx('click'); renderPanel();
  } }, p.label)));

  go.addEventListener('click', () => {
    check(); if (go.disabled) { nameIn.focus(); return; }
    s.player = { name, look: Object.assign({}, look), fav };
    game.persist(); sfx('right');
    if (edit) { toast('Saved.'); show('game'); }
    else show('quiz');
  });

  root.append(
    h('div', { class: 'b-wrap' },
      h('header', { class: 'b-head' },
        h('p', { class: 'eyebrow' }, edit ? 'Your avatar' : 'Day one'),
        h('h1', null, edit ? 'Change how you look' : 'Make yourself'),
        h('p', { class: 'muted' }, 'Build yourself in the same drawing style as the twelve guides. Everything stays on this device.')),
      h('div', { class: 'b-grid' },
        h('div', { class: 'b-stage' },
          h('div', { class: 'b-previews' }, portrait, figure),
          presets,
          h('div', { class: 'b-form' },
            h('label', { for: 'b-name' }, 'Your name'), nameIn,
            h('p', { class: 'muted small' }, 'The guides will call you this. A nickname is fine.'),
            h('h2', { id: 'b-fav-h', class: 'b-fav-h' }, 'Your favourite subject'),
            h('p', { class: 'muted small' }, 'Tasks that use it earn you 20% more base pairs. Every task tells you which subjects it uses.'),
            favBox,
            h('p', { class: 'b-go' }, go, edit ? h('button', { class: 'btn ghost', type: 'button', onclick: () => show('game') }, 'Cancel') : null))),
        h('div', { class: 'b-choices' }, tabBar, panel))));
  renderPanel(); check();
  setTimeout(() => nameIn.focus(), 50);
  return {};
}
export { cap, rich, partSvg };
