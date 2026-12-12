/* A guide's picture: the portrait drawn for the course, or, if that file can't be loaded (a dropped connection, a
   school filter), the same face drawn on the spot from the guide's look, so that a guide never speaks without one. */
import { h } from '../core/util.js';
import { portraitSvg } from '../avatar/avatar.js';
import { GUIDE_LOOKS } from '../avatar/npcs.js';
import { portraitFor } from '../data/guides.js';

export const guideSvg = (g) => (GUIDE_LOOKS[g] ? portraitSvg(GUIDE_LOOKS[g], { disc: true }) : '');

export function guidePic(g, size = 480, attrs = {}) {
  const img = h('img', Object.assign({ src: portraitFor(g, size), alt: '', decoding: 'async' }, attrs));
  img.addEventListener('error', () => {
    const svg = guideSvg(g);
    if (svg) img.replaceWith(h('span', { class: ((attrs.class || '') + ' pic-drawn').trim(), style: { width: (attrs.width || 96) + 'px', height: (attrs.height || 96) + 'px' }, html: svg }));
  }, { once: true });
  return img;
}

/** Fetch the pictures of the guides in a room before anyone talks to them, so each is ready the moment they speak. */
export function preloadGuides(people) {
  for (const p of people || []) if (p.guide) { const im = new Image(); im.decoding = 'async'; im.src = portraitFor(p.guide); }
}
