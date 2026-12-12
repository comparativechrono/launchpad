/* Checks that the words on every sign, poster, board and label fit the shape they are written on: every room, its
   furniture, the map and the buildings on it. Each such piece of text carries its box in data-box (see
   src/world/text.js); this draws everything off-screen and compares what the browser drew with that box. */
import { ROOMS } from '../src/data/rooms.js';
import { roomBackground, furniture } from '../src/world/art.js';
import { mapOverlaySvg } from '../src/world/mapart.js';
import { ICON } from '../src/world/map.js';

export async function checkDrawings() {
  if (document.fonts) await document.fonts.ready;
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;left:-100000px;top:0;opacity:0;pointer-events:none';   // full size: Chrome enlarges tiny text
  document.body.append(host);
  const problems = [];
  let count = 0;
  const check = (markup, where) => {
    host.innerHTML = markup;
    for (const t of host.querySelectorAll('text')) {
      count++;
      const box = t.getAttribute('data-box');
      if (!box) { problems.push(`${where}: "${t.textContent}" has no box to fit`); continue; }
      const [x0, y0, x1, y1] = box.split(' ').map(Number);
      const b = t.getBBox();
      if (b.x < x0 - 0.75 || b.x + b.width > x1 + 0.75) problems.push(`${where}: "${t.textContent}" is ${b.width.toFixed(1)} wide, in a box ${(x1 - x0).toFixed(1)} wide`);
      if (b.y < y0 - 3 || b.y + b.height > y1 + 3) problems.push(`${where}: "${t.textContent}" is taller than its box`);
    }
  };
  for (const [id, room] of Object.entries(ROOMS)) {
    check(roomBackground(room), `${id} walls`);
    for (const it of room.furniture || []) {
      const f = furniture(it);
      check(`<svg viewBox="0 ${-f.A} ${f.w} ${f.d + f.H + f.A}" width="${f.w}" height="${f.d + f.H + f.A}">${f.svg}</svg>`, `${id} ${it.t}`);
    }
  }
  // the map's names are printed on the ground, not on signs; its titles and key have boxes
  host.innerHTML = mapOverlaySvg();
  for (const t of host.querySelectorAll('text[data-box]')) { count++; const [x0, , x1] = t.getAttribute('data-box').split(' ').map(Number); const b = t.getBBox(); if (b.x < x0 - 0.75 || b.x + b.width > x1 + 0.75) problems.push(`map: "${t.textContent}" doesn't fit its box`); }
  for (const [k, svg] of Object.entries(ICON)) check(svg, `map building ${k}`);
  host.remove();
  return { problems, count };
}
