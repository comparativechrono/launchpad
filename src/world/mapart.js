/* The map of Cambridge. The drawing is made from OpenStreetMap data by tools/build_map.py (assets/map/cambridge.svg,
   with the words and frames in mapdata.js); this module adds what goes on top: the names, the landmarks you can
   look at, the insets' titles and scale bars, the key, and a few things that move (punts, cows, a train).
   Every frame is drawn at one scale with north at the top. Map data © OpenStreetMap contributors (ODbL). */
import { SHEET, FRAMES, LABELS, DECOR, KEY, project } from './mapdata.js';
import { boxText, textWidth } from './text.js';
import { escapeHtml } from '../core/util.js';
import { LANDMARKS } from '../data/landmarks.js';

export const MAP_W = SHEET.w, MAP_H = SHEET.h;
export const MAP_IMG = 'assets/map/cambridge.svg';
export { FRAMES };

export { project };

const esc = (s) => escapeHtml(String(s));

/* ---------- little drawings: landmark badges and things that move ---------- */
const ICONS = {
  chapel: '<path d="M-17 8 V-6 H17 V8 Z" fill="#e8dcc4" stroke="#a98a5a" stroke-width="1.6"/><path d="M-20 8 V-14 l2 -4 l2 4 V8 Z M16 8 V-14 l2 -4 l2 4 V8 Z" fill="#d9c7a4" stroke="#a98a5a" stroke-width="1.4"/><path d="M-11 4 v-7 q2 -3 4 0 v7 Z M-2 4 v-7 q2 -3 4 0 v7 Z M7 4 v-7 q2 -3 4 0 v7 Z" fill="#9fc2d8"/>',
  pub: '<path d="M-14 -16 H12 M10 -16 V14" stroke="#5f4a2e" stroke-width="2.4" fill="none"/><rect x="-16" y="-12" width="20" height="22" rx="3" fill="#13223b"/><path d="M-11 -8 q5 4 10 0 M-11 6 q5 -4 10 0" stroke="#65c9ff" stroke-width="1.8" fill="none"/><path d="M-10 -5 h8 M-10 -1 h8 M-10 3 h8" stroke="#e08a00" stroke-width="1.6"/>',
  mathbridge: '<path d="M-19 7 Q0 -12 19 7" fill="none" stroke="#8c6239" stroke-width="3"/><path d="M-19 7 Q0 -4 19 7" fill="none" stroke="#8c6239" stroke-width="2"/><path d="M-12 2 L-6 -5 M-6 -5 L0 1 M0 1 L6 -5 M6 -5 L12 2 M-12 2 L-2 -3 M2 -3 L12 2" stroke="#a98a5a" stroke-width="1.4"/><path d="M-21 10 H21" stroke="#65c9ff" stroke-width="3"/>',
  sighs: '<path d="M-19 10 H19" stroke="#65c9ff" stroke-width="3"/><path d="M-17 8 V-6 Q0 -16 17 -6 V8 Q0 -2 -17 8 Z" fill="#e8dcc4" stroke="#a98a5a" stroke-width="1.6"/><path d="M-10 0 v-6 q2 -3 4 0 v5 Z M-2 -2 v-7 q2 -3 4 0 v7 Z M6 0 v-6 q2 -3 4 0 v5 Z" fill="#7d93ab"/>',
  museum: '<path d="M-18 -6 L0 -16 L18 -6 Z" fill="#e8dcc4" stroke="#a98a5a" stroke-width="1.6"/><path d="M-16 9 H16 M-18 12 H18" stroke="#a98a5a" stroke-width="2"/><path d="M-12 -4 V8 M-6 -4 V8 M0 -4 V8 M6 -4 V8 M12 -4 V8" stroke="#c9b48c" stroke-width="3"/>',
  glasshouse: '<path d="M-17 9 V-2 Q0 -18 17 -2 V9 Z" fill="#dff3ff" stroke="#5f7590" stroke-width="1.6"/><path d="M-9 9 V-8 M0 9 V-11 M9 9 V-8 M-17 2 H17" stroke="#5f7590" stroke-width="1.2"/><circle cx="-5" cy="4" r="3.5" fill="#2f9e55"/><circle cx="6" cy="3" r="4" fill="#17803a"/>'
};

function punt(x, y, rot, n = 2) {
  const people = ['#c8102e', '#1f5fd1', '#e08a00', '#6b46c1'].slice(0, n).map((c, i) => `<circle cx="${-8 + i * 7}" cy="-1" r="3.2" fill="${c}"/>`).join('');
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})"><path d="M-18 -4 H14 l4 4 l-4 4 H-18 Z" fill="#b98a4a" stroke="#8f6730" stroke-width="1.2"/>${people}<line x1="15" y1="-1" x2="22" y2="-20" stroke="#7a5a2e" stroke-width="1.8"/></g>`;
}
function cow(x, y, f = 1) {
  return `<g class="map-cow" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${f} 1)"><ellipse cx="0" cy="7" rx="10" ry="2.5" fill="rgba(19,34,59,.15)"/><rect x="-9" y="-5" width="16" height="10" rx="4" fill="#fff" stroke="#44546f" stroke-width="1.2"/><circle cx="-3" cy="-1" r="2.6" fill="#13223b"/><rect x="5" y="-8" width="7" height="6" rx="2" fill="#fff" stroke="#44546f" stroke-width="1.2"/><path d="M-7 5 v4 M-3 5 v4 M2 5 v4 M5 5 v4" stroke="#44546f" stroke-width="1.4"/></g>`;
}
function train(x, y, rot) {
  let s = '';
  for (let i = 0; i < 3; i++) s += `<rect x="${-46 + i * 31}" y="-6" width="28" height="12" rx="${i === 0 ? 5 : 2}" fill="${i === 0 ? '#c8102e' : '#f4f6f9'}" stroke="#44546f" stroke-width="1.2"/><rect x="${-42 + i * 31}" y="-3" width="20" height="3" fill="#9fc2d8"/>`;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})">${s}</g>`;
}

/* ---------- a scale bar and a north arrow ---------- */
function scaleBar(x, y, pxPerKm, metres, label) {
  const w = (metres / 1000) * pxPerKm;
  let s = `<g class="map-scale" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">`;
  s += `<rect x="-8" y="-24" width="${(w + 16 + textWidth(label, 13, { weight: 700 }) + 12).toFixed(1)}" height="38" rx="8" fill="rgba(251,253,255,.88)"/>`;
  s += `<rect x="0" y="0" width="${(w / 2).toFixed(1)}" height="6" fill="#13223b"/><rect x="${(w / 2).toFixed(1)}" y="0" width="${(w / 2).toFixed(1)}" height="6" fill="#fff" stroke="#13223b" stroke-width="1.5"/>`;
  s += `<text x="0" y="-8" class="ms">0</text><text x="${w.toFixed(1)}" y="-8" class="ms" text-anchor="middle">${esc(label)}</text>`;
  return s + '</g>';
}
function northArrow(x, y, r = 16) {
  return `<g class="map-north" transform="translate(${x} ${y})"><circle r="${r + 4}" fill="rgba(251,253,255,.9)" stroke="#c9d6e3" stroke-width="1.5"/><path d="M0 ${-r} L${r * 0.45} ${r * 0.55} L0 ${r * 0.25} L${-r * 0.45} ${r * 0.55} Z" fill="#13223b"/><text y="${-r - 8}" class="mn" text-anchor="middle">N</text></g>`;
}

/* ---------- the overlay: everything printed on top of the drawing ---------- */
export function mapOverlaySvg() {
  let defs = '', s = '';
  // names, in the order the builder placed them (most important first, so they are drawn last and on top)
  LABELS.slice().reverse().forEach((L, i) => {
    const cls = `ml t${L.tier} ${L.cls}" data-i="${LABELS.length - 1 - i}`;
    const ls = L.ls ? ` letter-spacing="${L.ls}"` : '';
    if (L.k === 'p') {
      defs += `<path id="mlp${i}" d="${L.d}"/>`;
      s += `<text class="${cls}" font-size="${L.size}"${ls}><textPath href="#mlp${i}" startOffset="50%" text-anchor="middle" dominant-baseline="central">${esc(L.text)}</textPath></text>`;
    } else {
      const rows = L.rows || [L.text], lh = L.size * 1.12, y0 = L.y - (lh * (rows.length - 1)) / 2;
      s += `<text class="${cls}" font-size="${L.size}" x="${L.x}" y="${y0.toFixed(1)}" text-anchor="middle" dominant-baseline="central"${ls}>` +
        rows.map((r, k) => `<tspan x="${L.x}" y="${(y0 + k * lh).toFixed(1)}">${esc(r)}</tspan>`).join('') + '</text>';
    }
  });
  // things that move, under the landmarks
  let deco = '';
  for (const [x, y, a, n] of DECOR.punts) deco += `<g class="map-punt">${punt(x, y, a, n)}</g>`;
  for (const [x, y, f] of DECOR.cows) deco += cow(x, y, f);
  deco += `<g class="map-train">${train(...DECOR.train)}</g>`;
  // the landmarks: a badge you can choose, and its name
  let lm = '';
  for (const L of LANDMARKS) {
    const q = project(L.lon, L.lat);
    const nameW = textWidth(L.name, 15, { weight: 700 });
    const side = L.labelSide || 'right';
    const [dx, dy, anchor] = side === 'left' ? [-30, 1, 'end'] : side === 'below' ? [0, 38, 'middle'] : [30, 1, 'start'];
    const hit = side === 'left' ? [-30 - nameW - 4, -26, nameW + 60, 52] : side === 'below' ? [-Math.max(26, nameW / 2 + 4), -26, Math.max(52, nameW + 8), 76] : [-26, -26, nameW + 60, 52];
    lm += `<g class="lm" data-lm="${L.id}" tabindex="0" role="button" aria-label="${esc(L.name)}. Press Enter to read about it." transform="translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})">` +
      '<circle r="23" class="lm-ring"/>' + `<g class="lm-ic">${ICONS[L.icon]}</g>` +
      `<text class="lm-name" x="${dx}" y="${dy}" text-anchor="${anchor}" dominant-baseline="central" font-size="15">${esc(L.name)}</text>` +
      `<rect class="lm-hit" x="${hit[0]}" y="${hit[1]}" width="${hit[2]}" height="${hit[3]}" fill="transparent"/></g>`;
  }
  // the insets' titles, north arrows and scale bars, and the city's
  let frames = '';
  for (const f of Object.values(FRAMES)) {
    if (f.id === 'city') continue;
    frames += boxText(f.title, [f.x, f.y - 60, f.x + f.w - 50, f.y - 32], { size: 22, min: 15, fill: '#13223b', align: 'start', pad: 0, weight: 750 }) +
      boxText(f.note, [f.x, f.y - 30, f.x + f.w - 50, f.y - 8], { size: 15, min: 11, fill: '#44546f', align: 'start', pad: 0, weight: 500 }) +
      northArrow(f.x + f.w - 22, f.y - 34, 13);
    const m = f.pxPerKm > 1000 ? 100 : f.pxPerKm > 500 ? 200 : 500;
    frames += scaleBar(f.x + 20, f.y + f.h - 20, f.pxPerKm, m, `${m} m`);
  }
  // the key, on its own card under the insets (the builder leaves room for it)
  const kw = KEY.w;
  frames += `<g class="map-key" transform="translate(${KEY.x} ${KEY.y})"><rect width="${kw}" height="${KEY.h}" rx="22" fill="rgba(19,34,59,.12)" transform="translate(0 6)"/><rect width="${kw}" height="${KEY.h}" rx="22" fill="#fbfdff"/>` +
    boxText('Cambridge', [24, 14, kw - 110, 58], { size: 40, min: 28, fill: '#13223b', align: 'start', pad: 0, weight: 800 }) +
    boxText('Twelve people, one week, all over the city', [24, 62, kw - 100, 84], { size: 16, min: 12, fill: '#44546f', align: 'start', pad: 0, weight: 500 }) +
    northArrow(kw - 52, 50, 22) +
    `<g transform="translate(24 122)">${keyRows(kw - 48)}</g>` +
    scaleBar(32, 222, FRAMES.city.pxPerKm, 500, '500 m on the city map') +
    boxText('Map data © OpenStreetMap contributors', [24, 246, kw - 24, 264], { size: 13, min: 10, fill: '#44546f', align: 'start', pad: 0, weight: 600 }) +
    boxText('Drawn from openstreetmap.org (ODbL); Hinxton traced by hand', [24, 265, kw - 24, 281], { size: 12, min: 9, fill: '#6b7a92', align: 'start', pad: 0, weight: 500 }) +
    '</g>';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="map-over" viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}" font-family="Recursive, sans-serif">` +
    `<defs>${defs}</defs><g class="map-names" aria-hidden="true">${s}</g><g class="map-deco" aria-hidden="true">${deco}</g><g class="map-frames" aria-hidden="true">${frames}</g><g class="map-lms">${lm}</g></svg>`;
}

function keyRows(w) {
  // two columns of two rows
  const cw = w / 2;
  const row = (x, y, icon, text) => `<g transform="translate(${x} ${y})">${icon}` + boxText(text, [48, -12, cw - 12, 12], { size: 15, min: 11, fill: '#13223b', align: 'start', pad: 0, weight: 600 }) + '</g>';
  return row(0, 0, '<rect x="2" y="-14" width="36" height="28" rx="5" fill="#e3ebf4" stroke="#9aaabe" stroke-width="2"/><rect x="2" y="-14" width="36" height="6" fill="#17803a"/>', 'People with work for you') +
    row(cw, 0, '<circle cx="20" cy="0" r="15" fill="#fff" stroke="#6b46c1" stroke-width="3"/><text x="20" y="1" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="800" fill="#6b46c1">i</text>', 'A place to explore') +
    row(0, 44, `<g transform="translate(20 0) scale(.62)"><circle r="23" class="lm-ring"/>${ICONS.chapel}</g>`, 'A landmark to read about') +
    row(cw, 44, '<circle cx="20" cy="0" r="14" fill="#65c9ff"/><circle cx="20" cy="-3" r="6" fill="#fff"/><path d="M11 9 q9 -9 18 0" fill="#fff"/>', 'You');
}
