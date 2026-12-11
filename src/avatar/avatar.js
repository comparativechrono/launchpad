/* Launchpad: Cambridge, the avatar renderer. Part of a GPL-3.0 work: see LICENSE and README.md in this folder.
   Draws an avatar from the Launchpad avatar maker's parts (favrora/Avatar-Maker, via nextgenmed) as an SVG string:
   either the head-and-shoulders portrait the website uses, or a full figure for walking about the game.
   Colours are written straight into the paths rather than set with classes, so that many avatars can share a page.
   The extra parts below (long hair at the back, a lab coat with lapels, a jacket over a top, arms and legs) are
   drawn in the same style and the same 360 x 360 box, and are derived from the drawings in parts.js. */
import AM from './parts.js';

export { AM };
export const LAYER_ORDER = ['clothes', 'badge', 'accessories', 'eyebrows', 'eyes', 'mouth', 'hair', 'facialhair', 'glasses'];
const BY_ID = Object.fromEntries(AM.layers.map((l) => [l.id, l]));
export const layer = (id) => BY_ID[id];
export function partSvg(layerId, optId) {
  const l = BY_ID[layerId];
  if (!l || !l.options) return '';
  const o = l.options.find((x) => x.id === optId);
  return o ? o.svg : '';
}

/* ---------- extra parts, derived from c_blazer, c_sweater and the skin outline in parts.js ---------- */
const JACKET = 'M304 360l0 -13c0,-45 -34,-83 -79,-87l-1 -1c-2,0 -4,0 -6,0 1,0 1,1 1,1l-1 0 1 0c0,2 0,3 0,5l-3 2c-24,23 -48,23 -72,0l-3 -2c0,-2 0,-4 1,-6 -2,0 -4,0 -6,0l-1 1c-45,4 -79,42 -79,87l0 13 74 0 19 0 62 0 19 0 74 0z';
const LAPEL_L = 'M130 360l-20 -45c3,-4 5,-7 7,-10 -2,-3 -4,-7 -7,-10l26 -36c2,0 4,0 6,0 -5,35 0,74 7,101l-19 0z';
const LAPEL_R = 'M230 360l20 -45c-3,-4 -5,-7 -7,-10 2,-3 4,-7 7,-10l-26 -36c-2,0 -4,0 -6,0 5,35 0,74 -7,101l19 0z';
const POCKET = 'M244 330c10,-10 12,-13 23,-2 -8,1 -15,2 -23,2z';
const COLLAR = 'M220 271c-27,24 -54,23 -80,-1 0,-1 1,-3 1,-5l3 2c24,23 48,23 72,0l3 -2c0,2 1,4 1,6z';
const TOP = 'M149 360l62 0c6,-24 11,-57 9,-89 -2,1 -4,3 -6,5 -4,2 -7,5 -11,7 -21,11 -42,6 -63,-12 -2,32 3,65 9,89z';
const SHIRT_L = 'M150 271l0 -18c-4,0 -14,9 -14,23 0,10 7,18 16,23 1,-4 7,-7 10,-7 4,0 4,1 5,1l-15 -15c-2,-1 -2,-4 -2,-7z';
const SHIRT_R = 'M211 271l0 -18c4,0 13,9 13,23 0,10 -6,18 -16,23 -1,-4 -7,-7 -10,-7 -3,0 -3,1 -5,1l15 -15c2,-1 3,-4 3,-7z';

export const EXTRA_CLOTHES = [
  { id: 'x_coat', label: 'Lab coat over a top', two: true, svg: (c, top) =>
    `<path fill="#f4f6f9" stroke="#d9e1ea" stroke-width="2" d="${JACKET}"/><path fill="${top}" d="${TOP}"/>` +
    `<path fill="#000" fill-opacity=".16" d="${COLLAR}"/><path fill="#dfe5ec" d="${LAPEL_L}"/><path fill="#dfe5ec" d="${LAPEL_R}"/><path fill="#c9d2dc" d="${POCKET}"/>` },
  { id: 'x_jacket', label: 'Jacket over a top', two: true, svg: (c, top) =>
    `<path fill="${c}" d="${JACKET}"/><path fill="${top}" d="${TOP}"/><path fill="#000" fill-opacity=".35" d="${COLLAR}"/>` +
    `<path fill="#000" fill-opacity=".22" d="${LAPEL_L}"/><path fill="#000" fill-opacity=".22" d="${LAPEL_R}"/><path fill="#fff" d="${POCKET}"/>` },
  { id: 'x_jacketshirt', label: 'Jacket and shirt', two: true, svg: (c, top) =>
    `<path fill="${c}" d="${JACKET}"/><path fill="${top}" d="${TOP}"/><path fill="#000" fill-opacity=".35" d="${COLLAR}"/>` +
    `<path fill="#000" fill-opacity=".22" d="${LAPEL_L}"/><path fill="#000" fill-opacity=".22" d="${LAPEL_R}"/><path fill="#fff" d="${POCKET}"/>` +
    `<path fill="#fff" d="${SHIRT_L}"/><path fill="#fff" d="${SHIRT_R}"/>` }
];
const EXTRA_BY_ID = Object.fromEntries(EXTRA_CLOTHES.map((x) => [x.id, x]));

/* Long hair that falls behind the face to the shoulders, or to the chin. Drawn after the clothes, so that it lies
   over the shoulders, and shaped round the face so that it never covers it. */
export const BACK_HAIR = [
  { id: 'none', label: 'None' },
  { id: 'bob', label: 'To the chin' },
  { id: 'long', label: 'To the shoulders' },
  { id: 'longer', label: 'Below the shoulders' }
];
function backHair(kind, col) {
  if (!kind || kind === 'none') return '';
  const bottom = kind === 'bob' ? 246 : kind === 'long' ? 318 : 352;
  const out = kind === 'bob' ? 10 : 16;
  // right side, then mirrored for the left
  const right = `M249 104 C ${262 + out} 110 ${266 + out} 130 ${268 + out} 160 L ${270 + out} ${bottom - 18} C ${270 + out} ${bottom - 2} ${258 + out} ${bottom + 6} ${240} ${bottom + 4} ` +
    (kind === 'bob' ? `L 216 ${bottom + 2} C 232 ${bottom - 14} 246 205 249 181 Z` : `L 214 ${bottom} L 211 262 L 210 238 C 232 228 246 205 249 181 Z`);
  const shadeY = kind === 'bob' ? 205 : 240;
  return `<g><path fill="${col}" d="${right}"/><path fill="${col}" transform="matrix(-1 0 0 1 360 0)" d="${right}"/>` +
    (kind === 'bob' ? '' : `<path fill="#000" fill-opacity=".12" d="M211 ${shadeY + 22} L ${270 + out} ${shadeY + 22} L ${270 + out} ${bottom - 18} C ${270 + out} ${bottom - 2} ${258 + out} ${bottom + 6} 240 ${bottom + 4} L 214 ${bottom} Z"/>` +
      `<path fill="#000" fill-opacity=".12" transform="matrix(-1 0 0 1 360 0)" d="M211 ${shadeY + 22} L ${270 + out} ${shadeY + 22} L ${270 + out} ${bottom - 18} C ${270 + out} ${bottom - 2} ${258 + out} ${bottom + 6} 240 ${bottom + 4} L 214 ${bottom} Z"/>`) + '</g>';
}

/* ---------- colouring ---------- */
const tint = (svg, col) => svg.replace(/(<path[^>]*class="tinted"[^>]*?)fill="#[0-9a-fA-F]{3,6}"/g, `$1fill="${col}"`)
  .replace(/(<path[^>]*?)fill="#[0-9a-fA-F]{3,6}"([^>]*class="tinted")/g, `$1fill="${col}"$2`);
function recolourFrames(svg, frame, lens) {
  return svg.replace(/<path[^>]*>/g, (tag) => {
    if (tag.includes('class="glass"')) return lens ? tag : '';
    return frame ? tag.replace(/fill="#[0-9A-Fa-f]{3,6}"/, `fill="${frame}"`) : tag;
  });
}
const SKIN_PATH = () => BY_ID.skin.draw;
function skinSvg(col) { return SKIN_PATH().replace(/class="skin" fill="#[0-9a-fA-F]{3,6}"/, `class="skin" fill="${col}"`); }

/** The default look for a new player. */
export const DEFAULT_LOOK = {
  skin: AM.skinTones[1].value, hairColour: AM.hairColours[1].value, cloth: AM.clothColours[0].value, top: '#ffffff',
  clothes: 'c_labcoat', badge: 'badge_on', accessories: 'g_none', eyebrows: 'eb_default', eyes: 'e_default',
  mouth: 'm_smile', hair: 'h_shorthairwaved', back: 'none', facialhair: 'f_none', glasses: 'g_none',
  trousers: '#2d3a4d', shoes: '#1a2233'
};

/** One layer's markup, coloured for this look. */
function layerMarkup(id, look, opts = {}) {
  const o = look[id];
  if (id === 'clothes') {
    if (EXTRA_BY_ID[o]) return EXTRA_BY_ID[o].svg(look.cloth, look.top || '#ffffff');
    return tint(partSvg('clothes', o), look.cloth);
  }
  if (id === 'hair' || id === 'facialhair') return tint(partSvg(id, o), id === 'facialhair' ? (look.beard || look.hairColour) : look.hairColour);
  if (id === 'glasses') return recolourFrames(partSvg('glasses', o), look.frame, look.lens !== false && !look.frame);
  if (id === 'eyes') {
    const e = partSvg('eyes', opts.eyes || o);
    return look.eyesFlip ? `<g transform="matrix(-1 0 0 1 360 0)">${e}</g>` : e;
  }
  if (id === 'mouth') return partSvg('mouth', opts.mouth || o);
  return partSvg(id, o);
}

/** The inside of the 360 x 360 portrait, back to front. */
export function bustInner(look, opts = {}) {
  let s = `<g class="av-skin">${skinSvg(look.skin)}</g>`;
  for (const id of LAYER_ORDER) {
    if (opts.skip && opts.skip.includes(id)) continue;
    if (id === 'eyebrows' && look.back) s += backHair(look.back, look.hairColour);
    if (id === 'eyes' && opts.blinkable) {
      s += `<g class="av-eyes-open">${layerMarkup('eyes', look)}</g><g class="av-eyes-shut">${layerMarkup('eyes', look, { eyes: 'e_close' })}</g>`;
      continue;
    }
    if (id === 'mouth' && opts.talkable) {
      s += `<g class="av-mouth-a">${layerMarkup('mouth', look)}</g><g class="av-mouth-b">${layerMarkup('mouth', look, { mouth: look.mouth === 'm_default' ? 'm_smile' : 'm_default' })}</g>`;
      continue;
    }
    s += `<g class="av-${id}">${layerMarkup(id, look)}</g>`;
  }
  return s;
}

/** The head-and-shoulders portrait, optionally on the disc-blue circle the website puts behind every avatar. */
export function portraitSvg(look, { size, disc = false, label, cls = '' } = {}) {
  const dims = size ? ` width="${size}" height="${size}"` : '';
  const aria = label ? ` role="img" aria-label="${label.replace(/"/g, '&quot;')}"` : ' aria-hidden="true"';
  const discMarkup = disc ? '<circle cx="180" cy="200" r="160" fill="#65c9ff"/>' : '';
  const clip = disc ? '<clipPath id="CLIPID"><circle cx="180" cy="200" r="160"/><rect width="360" height="200"/></clipPath>' : '';
  const id = 'pc' + Math.random().toString(36).slice(2, 8);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360"${dims} class="av ${cls}"${aria}>` +
    (clip ? `<defs>${clip.replace('CLIPID', id)}</defs>` : '') + discMarkup +
    `<g${disc ? ` clip-path="url(#${id})"` : ''}>${bustInner(look, { blinkable: true })}</g></svg>`;
}

/* ---------- the full figure ---------- */
/* The portrait's head sits on a short body: the neck, shoulders and clothes of the portrait are drawn narrower
   (so the figure is not as broad as a portrait crop), arms hang from the shoulders and legs come out below.
   The box is 360 wide and 540 tall; the feet are at the bottom centre (180, 530). */
export const FULL_W = 360, FULL_H = 540;
const BODY_SX = 0.74;
let uid = 0;
function sleeveColour(look) {
  if (look.clothes === 'x_coat' || look.clothes === 'c_labcoat') return '#eef2f7';
  if (look.clothes === 'c_none') return look.skin;
  if (look.clothes === 'c_overall') return look.top || '#f2f4f7';
  return look.cloth;
}
function headInner(look, opts) {
  let s = '';
  for (const id of ['accessories', 'eyebrows', 'eyes', 'mouth', 'hair', 'facialhair', 'glasses']) {
    if (id === 'eyebrows' && look.back) s += backHair(look.back, look.hairColour);
    if (id === 'eyes') { s += `<g class="av-eyes-open">${layerMarkup('eyes', look)}</g><g class="av-eyes-shut">${layerMarkup('eyes', look, { eyes: 'e_close' })}</g>`; continue; }
    if (id === 'mouth') { s += `<g class="av-mouth-a">${layerMarkup('mouth', look)}</g><g class="av-mouth-b">${layerMarkup('mouth', look, { mouth: look.mouth === 'm_default' ? 'm_smile' : 'm_default' })}</g>`; continue; }
    s += `<g class="av-${id}">${layerMarkup(id, look, opts)}</g>`;
  }
  return s;
}

export function fullSvg(look, { gloves = false, cls = '', label, props = '' } = {}) {
  const id = 'f' + (++uid) + Math.random().toString(36).slice(2, 6);
  const sleeve = sleeveColour(look);
  const hand = gloves ? '#8a7fd8' : look.skin;
  const handLine = gloves ? '#6d63bd' : 'rgba(0,0,0,.16)';
  const trousers = look.trousers || '#2d3a4d', shoes = look.shoes || '#1a2233';
  const coat = look.clothes === 'x_coat' || look.clothes === 'c_labcoat';
  const aria = label ? ` role="img" aria-label="${label.replace(/"/g, '&quot;')}"` : ' aria-hidden="true"';
  const body = `matrix(${BODY_SX} 0 0 1 ${180 * (1 - BODY_SX)} 0)`;
  const arm = (side) => {
    const s = side === 'l' ? 1 : -1, x0 = 180 - s * 84;
    const path = `M ${x0 + 6 * s} 286 C ${x0 - 16 * s} 300 ${x0 - 22 * s} 340 ${x0 - 20 * s} 384 L ${x0 + 2 * s} 386 C ${x0 + 2 * s} 352 ${x0 + 8 * s} 322 ${x0 + 22 * s} 306 Z`;
    return `<g class="av-arm av-arm-${side}" style="transform-origin:${x0 + 6 * s}px 292px"><path fill="${sleeve}" stroke="rgba(0,0,0,.1)" stroke-width="2" d="${path}"/>` +
      `<circle cx="${x0 - 9 * s}" cy="394" r="16" fill="${hand}" stroke="${handLine}" stroke-width="2"/></g>`;
  };
  const leg = (side) => {
    const x = side === 'l' ? 146 : 186;
    return `<g class="av-leg av-leg-${side}" style="transform-origin:${x + 14}px 362px"><rect x="${x}" y="350" width="28" height="140" rx="13" fill="${trousers}"/>` +
      `<path fill="${shoes}" d="M ${x - (side === 'l' ? 10 : 2)} 492 q 0 -15 16 -15 h 14 q 16 0 16 15 v 7 h -46 z"/></g>`;
  };
  const hips = coat
    ? `<path fill="#f4f6f9" d="M88 352 L 84 434 Q 180 446 276 434 L 272 352 Z"/><path fill="none" stroke="#d9e1ea" stroke-width="2" d="M88 356 L 84 434 Q 180 446 276 434 L 272 356"/>` +
      `<path fill="#e3e9f0" d="M176 352 h8 v92 h-8 z"/><circle cx="180" cy="372" r="4" fill="#c9d2dc"/><circle cx="180" cy="404" r="4" fill="#c9d2dc"/>`
    : `<path fill="${look.clothes === 'c_overall' ? look.cloth : trousers}" d="M100 352 L 104 372 Q 180 384 256 372 L 260 352 Z"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FULL_W} ${FULL_H}" class="av av-full ${cls}"${aria}>` +
    `<defs><clipPath id="${id}h"><rect x="0" y="0" width="360" height="238"/></clipPath><clipPath id="${id}b"><rect x="0" y="236" width="360" height="130"/></clipPath></defs>` +
    `<g class="av-body"><g class="av-legs">${leg('l')}${leg('r')}</g>${hips}${arm('l')}${arm('r')}` +
    `<g transform="${body}"><g clip-path="url(#${id}b)">${skinSvg(look.skin)}</g><g class="av-clothes">${layerMarkup('clothes', look)}</g><g class="av-badge">${layerMarkup('badge', look)}</g></g>` +
    `<g class="av-head"><g clip-path="url(#${id}h)">${skinSvg(look.skin)}</g>${headInner(look, {})}</g>${props}</g></svg>`;
}

/** Pick a random look from the parts (the builder's "surprise me"). */
export function randomLook(rand = Math.random) {
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const look = Object.assign({}, DEFAULT_LOOK);
  for (const id of LAYER_ORDER) {
    const l = BY_ID[id];
    if (!l || !l.options) continue;
    look[id] = pick(l.options).id;
  }
  if (rand() < 0.5) look.facialhair = 'f_none';
  if (rand() < 0.5) look.glasses = 'g_none';
  if (rand() < 0.6) look.accessories = 'g_none';
  if (['e_dizzy', 'e_winkwacky', 'e_eyeroll'].includes(look.eyes)) look.eyes = 'e_default';
  if (['m_scream', 'm_eating', 'm_grimace', 'm_tongue'].includes(look.mouth)) look.mouth = 'm_smile';
  look.skin = pick(AM.skinTones).value;
  look.hairColour = pick(AM.hairColours).value;
  look.cloth = pick(AM.clothColours).value;
  look.back = rand() < 0.35 ? pick(['bob', 'long', 'longer']) : 'none';
  return look;
}
