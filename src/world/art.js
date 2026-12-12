/* The things in the rooms, drawn as flat vector shapes in the course's colours.
   Projection: the floor is seen from above and heights rise straight up the screen, so a box with a footprint
   w by d and a height H shows its top face (w by d) above its front face (w by H). Each sprite is drawn in local
   coordinates: the top face starts at (0, 0), the front face ends at y = d + H, and anything standing on top of it
   (a monitor, a rack of tubes) may rise above y = 0 into the headroom A.
   House style, from the Launchpad animation brief: a sequencer is a plain grey-blue box with a screen and a drawer;
   a genomics lab has pipettes, racks, a centrifuge, a thermal cycler and computers, not bubbling flasks; any double
   helix is right-handed. No logos. */
import { shade, rng } from '../core/util.js';
import { boxText, boxWidthFor, wrapText } from './text.js';

export const C = {
  ink: '#13223b', ink2: '#44546f', ink3: '#6b7a92', paper: '#fbfdff', panel: '#eef4fa', panel2: '#e2ecf6', line: '#d3dfeb',
  disc: '#65c9ff', discSoft: '#dcf2ff', link: '#0b5fa5', red: '#c8102e',
  A: '#17803a', Cb: '#1f5fd1', G: '#e08a00', T: '#c8102e', violet: '#6b46c1',
  steel: '#9cb0c6', steelD: '#7d93ab', steelDD: '#5f7590', white: '#f7f9fc', bench: '#e7edf4', benchF: '#cfd9e5', benchFF: '#b9c6d6',
  wood: '#e6d3ad', woodF: '#ccb284', woodD: '#a98a5a', screen: '#13223b', leaf: '#2f9e55', leafD: '#17803a', leafL: '#5cb87a', pot: '#c98d5a', potD: '#a8703f',
  fabric: '#4a6fa5', fabricD: '#3a5a8a', glass: '#cfeaf9'
};
const BASES = [C.A, C.Cb, C.G, C.T];

/* A double helix seen side on, with its axis upright, as every model and poster in the game draws it. It is
   right-handed: the strand in front rises from lower left to upper right (the same sums as the title screen's helix,
   where x = cx − R·sin a, the angle grows down the page and the strand with cos a > 0 is in front). Each rung is one
   base pair, coloured base by base so that A always meets T and G always meets C (the bases are the start of the
   human beta-globin gene), and the back of each strand is drawn behind the rungs, the front over them. */
const HELIX_SEQ = 'ATGGTGCATCTGACTCCTGAGGAG';
const PAIR_OF = { A: 'T', T: 'A', G: 'C', C: 'G' };
const BASE_COL = { A: C.A, C: C.Cb, G: C.G, T: C.T };
export function helixSvg(cx, top, bottom, R, { turns = 1, rungs = 8, phase = 0.6, strand = 2.2, rung = 2.2, start = 0, balls = 0, core = '' } = {}) {
  const ang = (y) => ((y - top) / (bottom - top)) * turns * Math.PI * 2 + phase;
  const xOf = (a, s) => cx - R * Math.sin(a + s * Math.PI), zOf = (a, s) => Math.cos(a + s * Math.PI);
  const col = [C.red, C.link];
  const back = [], front = [];
  const steps = Math.max(8, Math.round((bottom - top) / 3));
  for (let s = 0; s < 2; s++) for (let k = 0; k < steps; k++) {
    const y0 = top + (k * (bottom - top)) / steps, y1 = top + ((k + 1) * (bottom - top)) / steps, am = ang((y0 + y1) / 2);
    const seg = `<line x1="${xOf(ang(y0), s).toFixed(1)}" y1="${y0.toFixed(1)}" x2="${xOf(ang(y1), s).toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${col[s]}" stroke-width="${strand}" stroke-linecap="round"`;
    if (zOf(am, s) < 0) back.push(seg + ' opacity=".45"/>'); else front.push(seg + '/>');
  }
  let mid = '';
  for (let k = 0; k < rungs; k++) {
    const y = top + ((k + 0.5) * (bottom - top)) / rungs, a = ang(y);
    const xa = xOf(a, 0), xb = xOf(a, 1), m = (xa + xb) / 2, gap = Math.min(0.8, Math.abs(xb - xa) / 8) * Math.sign(xb - xa);
    const b = HELIX_SEQ[(start + k) % HELIX_SEQ.length], p = PAIR_OF[b];
    mid += `<line x1="${xa.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(m - gap).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${BASE_COL[b]}" stroke-width="${rung}"/>` +
      `<line x1="${(m + gap).toFixed(1)}" y1="${y.toFixed(1)}" x2="${xb.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${BASE_COL[p]}" stroke-width="${rung}"/>`;
    if (balls) mid += circ(xa.toFixed(1), y.toFixed(1), balls, col[0], zOf(a, 0) < 0 ? 'opacity=".6"' : '') + circ(xb.toFixed(1), y.toFixed(1), balls, col[1], zOf(a, 1) < 0 ? 'opacity=".6"' : '');
  }
  return back.join('') + core + mid + front.join('');   // core: a stand's rod up the middle, in front of the back strands
}

const r = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const rr = (x, y, w, h, rx, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const circ = (x, y, rad, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" ${extra}/>`;
const ell = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
/** A box: top face, then front face, with a thin highlight on the front edge of the top. */
function box(w, d, H, top, front, opts = {}) {
  const rad = opts.rx ?? 4;
  return rr(0, 0, w, d + H, rad, front) + rr(0, 0, w, d, rad, top) + r(rad, d - 2, w - 2 * rad, 2, shade(top, -0.08));
}
const shadowUnder = (w, d, H) => ell(w / 2, d + H - 1, w * 0.52, 7, 'rgba(19,34,59,.10)');

/* ---------- small things that stand on benches and desks (drawn above a surface at y = sy) ---------- */
const KIT = {
  monitor(x, sy, col = '#1f3b63', code = 'genome') {
    let screen = '';
    const R = rng(Math.round(x * 7 + sy));
    if (code === 'genome') for (let i = 0; i < 6; i++) screen += r(x + 6 + i * 8, sy - 40, 6, 4 + R() * 10, BASES[i % 4], 'opacity=".9"');
    else if (code === 'code') for (let i = 0; i < 5; i++) screen += r(x + 6 + (i % 2) * 6, sy - 44 + i * 6, 14 + R() * 26, 3, i % 3 ? '#65c9ff' : '#e08a00');
    else if (code === 'mol') screen += `<path d="M${x + 12} ${sy - 30} q 8 -14 16 0 t 16 0 t 14 -6" fill="none" stroke="#65c9ff" stroke-width="3"/>` + circ(x + 28, sy - 34, 4, '#e08a00');
    else if (code === 'chart') screen += `<path d="M${x + 6} ${sy - 20} L ${x + 18} ${sy - 26} L ${x + 30} ${sy - 24} L ${x + 44} ${sy - 42}" fill="none" stroke="#65c9ff" stroke-width="3"/>`;
    else if (code === 'table') for (let i = 0; i < 4; i++) screen += r(x + 6, sy - 46 + i * 8, 46, 2, '#9fb4cc');
    return rr(x, sy - 52, 58, 38, 3, col) + rr(x + 3, sy - 49, 52, 32, 2, '#0e1a2e') + screen + r(x + 25, sy - 14, 8, 8, C.steelD) + rr(x + 15, sy - 7, 28, 5, 2, C.steelDD);
  },
  laptop(x, sy) { return `<path d="M${x} ${sy - 4} h44 l4 6 h-52 z" fill="${C.steelD}"/>` + rr(x + 2, sy - 30, 40, 26, 2, '#33475f') + r(x + 5, sy - 27, 34, 20, '#0e1a2e') + r(x + 8, sy - 22, 18, 3, C.disc) + r(x + 8, sy - 16, 24, 3, '#e08a00'); },
  rack(x, sy, n = 6) {
    let s = rr(x, sy - 12, n * 9 + 6, 12, 2, '#dfe7f0') + r(x, sy - 4, n * 9 + 6, 4, C.benchFF);
    for (let i = 0; i < n; i++) s += rr(x + 4 + i * 9, sy - 26, 6, 18, 2, '#ffffffcc', 'stroke="#b9c6d6"') + rr(x + 3 + i * 9, sy - 30, 8, 6, 2, BASES[i % 4]);
    return s;
  },
  pipettes(x, sy) {
    let s = rr(x, sy - 6, 40, 6, 2, C.steelD) + r(x + 18, sy - 58, 4, 52, C.steelDD);
    [[4, '#1f5fd1'], [14, '#e08a00'], [26, '#17803a'], [34, '#c8102e']].forEach(([dx, c], i) => {
      s += `<path d="M${x + dx} ${sy - 50 + (i % 2) * 4} l3 0 l1 30 l-2 10 l-2 -10 z" fill="${c}"/>` + rr(x + dx - 1, sy - 56 + (i % 2) * 4, 6, 8, 2, '#e6ecf3');
    });
    return s;
  },
  cycler(x, sy) { return rr(x, sy - 34, 70, 34, 5, '#dde5ee') + r(x, sy - 8, 70, 8, '#c3cfdc') + rr(x + 6, sy - 30, 34, 16, 3, '#b2c1d2') + rr(x + 46, sy - 30, 18, 10, 2, '#0e1a2e') + r(x + 49, sy - 27, 12, 3, '#65c9ff') + circ(x + 55, sy - 16, 3, '#17803a'); },
  centrifuge(x, sy) { return ell(x + 26, sy - 6, 26, 8, '#c3cfdc') + rr(x, sy - 30, 52, 24, 10, '#e3eaf2') + ell(x + 26, sy - 30, 24, 9, '#f3f6fa', 'stroke="#b9c6d6"') + ell(x + 26, sy - 30, 9, 4, '#b9c6d6'); },
  gel(x, sy) { return rr(x, sy - 16, 66, 16, 3, '#bfe3f7', 'stroke="#8fb9d6"') + r(x + 8, sy - 13, 50, 9, '#9fd0ec') + [0, 1, 2, 3, 4].map((i) => r(x + 11 + i * 10, sy - 12, 5, 2, '#13223b')).join('') + rr(x + 70, sy - 22, 26, 22, 3, '#3a4a60') + circ(x + 77, sy - 12, 2.5, C.red) + circ(x + 89, sy - 12, 2.5, '#111'); },
  imager(x, sy) { return rr(x, sy - 44, 56, 44, 4, '#2c3a52') + rr(x + 6, sy - 38, 44, 20, 3, '#4b6b93') + r(x + 6, sy - 12, 44, 4, '#1c2638'); },
  microscope(x, sy) { return rr(x + 4, sy - 6, 34, 6, 2, '#3a4a60') + `<path d="M${x + 26} ${sy - 6} v-30 q 0 -10 -10 -12 l-6 14" fill="none" stroke="#3a4a60" stroke-width="7" stroke-linecap="round"/>` + rr(x + 6, sy - 22, 22, 5, 2, '#5f7590') + rr(x + 6, sy - 56, 10, 16, 3, '#2c3a52'); },
  plate(x, sy) { let s = rr(x, sy - 8, 42, 8, 2, '#eef2f7', 'stroke="#c3cfdc"'); for (let i = 0; i < 6; i++) s += circ(x + 5 + i * 6.4, sy - 4, 1.8, BASES[i % 4]); return s; },
  tubes(x, sy) { return [0, 1, 2].map((i) => rr(x + i * 9, sy - 22, 6, 22, 3, ['#ffe1e6', '#ffecc2', '#d9f2ff'][i], 'stroke="#b9c6d6"')).join(''); },
  flask(x, sy) { return `<path d="M${x + 8} ${sy - 30} h8 v10 l10 18 q 2 4 -3 4 h-22 q -5 0 -3 -4 l10 -18 z" fill="#e4f2fb" stroke="#9fb4cc" stroke-width="1.5"/>` + `<path d="M${x + 3} ${sy - 6} h18 l2 4 h-22 z" fill="#8fd4a8"/>`; },
  beakers(x, sy) { return rr(x, sy - 22, 16, 22, 2, '#e4f2fb', 'stroke="#9fb4cc"') + r(x + 1, sy - 10, 14, 9, '#ffd59a') + rr(x + 20, sy - 16, 14, 16, 2, '#e4f2fb', 'stroke="#9fb4cc"') + r(x + 21, sy - 8, 12, 7, '#b9e3f7'); },
  nanopore(x, sy) { return rr(x, sy - 8, 30, 8, 3, '#2c3a52') + rr(x + 4, sy - 12, 22, 5, 2, '#5f7590') + KIT.laptop(x + 36, sy); },
  papers(x, sy) { return `<g transform="rotate(-6 ${x + 20} ${sy - 4})">${r(x, sy - 6, 40, 6, '#ffffff', 'stroke="#d3dfeb"')}${r(x + 4, sy - 10, 36, 5, '#f6f8fb', 'stroke="#d3dfeb"')}</g>`; },
  mug(x, sy, c = C.red) { return rr(x, sy - 14, 12, 14, 3, c) + `<path d="M${x + 12} ${sy - 11} q 6 0 6 4 q 0 4 -6 4" fill="none" stroke="${c}" stroke-width="2"/>`; },
  tissues(x, sy) { return rr(x, sy - 12, 26, 12, 2, '#9fd0ec') + `<path d="M${x + 9} ${sy - 12} q 4 -8 8 0 z" fill="#fff"/>`; },
  phone(x, sy) { return rr(x, sy - 10, 30, 10, 3, '#2c3a52') + rr(x + 4, sy - 16, 14, 8, 3, '#3a4a60'); },
  robot(x, sy) { return rr(x, sy - 46, 96, 46, 4, '#e3eaf2', 'stroke="#c3cfdc"') + r(x + 6, sy - 40, 84, 26, '#cfeaf9') + r(x + 14, sy - 40, 6, 22, '#7d93ab') + KIT.plate(x + 30, sy - 16) + r(x + 6, sy - 12, 84, 6, '#c3cfdc'); },
  peas(x, sy) { // sweet peas in pots: purple and red flowers
    let t = '';
    [[0, '#7b3fa8'], [24, '#c8102e'], [48, '#7b3fa8']].forEach(([dx, c], i) => {
      t += `<path d="M${x + dx + 2} ${sy - 14} h16 l-2 14 h-12 z" fill="${C.pot}"/>` + `<path d="M${x + dx + 10} ${sy - 14} q -4 -14 2 -26 q 6 -8 -2 -18" fill="none" stroke="${C.leafD}" stroke-width="2"/>` +
        circ(x + dx + 6, sy - 30 - i % 2 * 4, 4.5, c) + circ(x + dx + 13, sy - 40, 4, c) + circ(x + dx + 9, sy - 50 + i % 2 * 3, 3.5, c) + ell(x + dx + 4, sy - 22, 4, 2, C.leaf);
    });
    return t;
  },
  vials(x, sy) { // a rack of fruit fly vials
    let t = rr(x, sy - 10, 64, 10, 2, '#dfe7f0') + r(x, sy - 3, 64, 3, C.benchFF);
    for (let i = 0; i < 6; i++) t += rr(x + 4 + i * 10, sy - 30, 7, 22, 2, '#ffffffcc', 'stroke="#b9c6d6"') + r(x + 4 + i * 10, sy - 14, 7, 6, '#f1d27a') + rr(x + 3.5 + i * 10, sy - 33, 8, 5, 2, '#e9dfc9');
    return t;
  },
  cathode(x, sy) { // a glass discharge tube on a wooden stand, with its green glow
    return rr(x, sy - 6, 70, 6, 2, C.woodD) + r(x + 10, sy - 22, 4, 16, C.woodD) + r(x + 56, sy - 22, 4, 16, C.woodD) +
      `<path d="M${x + 4} ${sy - 30} q 0 -8 8 -8 h34 q 18 0 20 8 q -2 8 -20 8 h-34 q -8 0 -8 -8 z" fill="#e4f7ec" stroke="#7d93ab" stroke-width="1.5"/>` +
      ell(x + 54, sy - 30, 9, 6, '#9be3b4', 'opacity=".85"') + r(x - 2, sy - 32, 8, 4, C.steelDD) + r(x + 66, sy - 32, 6, 4, C.steelDD);
  },
  notebook(x, sy) { return `<g transform="rotate(-8 ${x + 18} ${sy - 4})">${rr(x, sy - 8, 36, 8, 2, '#7a4a2e')}${r(x + 2, sy - 7, 32, 2, '#efe3cc')}</g>`; },
  model(x, sy) { // a right-handed DNA model on a stand
    return rr(x, sy - 6, 34, 6, 2, '#3a4a60') + helixSvg(x + 17, sy - 68, sy - 10, 12, { turns: 1, rungs: 8, strand: 2.2, rung: 2.2, balls: 2, core: r(x + 16, sy - 70, 2, 64, '#5f7590') });
  },
  scope(x, sy, slide = 'he') { // a teaching microscope from the side: base and lamp, arm, stage with its slide, three objectives, binocular head
    const smear = slide === 'micrometer' ? r(x + 15, sy - 32.6, 12, 1.4, '#13223b')
      : slide === 'haemo' ? r(x + 13, sy - 33, 16, 2.4, '#cfe3f5') + circ(x + 17, sy - 31.8, 0.9, '#3a6fc0') + circ(x + 23, sy - 31.8, 0.9, '#9fb4cc')
      : ell(x + 21, sy - 31.6, 7, 1.8, '#f2b8c9') + circ(x + 18, sy - 31.7, 0.9, '#7a3f9a') + circ(x + 23, sy - 31.4, 0.9, '#7a3f9a');
    return ell(x + 24, sy - 2, 24, 4, 'rgba(19,34,59,.18)') + rr(x + 2, sy - 10, 44, 10, 4, '#2c3a52') + ell(x + 20, sy - 10, 6, 2.2, '#ffe9a8') +
      `<path d="M${x + 36} ${sy - 9} V ${sy - 44} Q ${x + 36} ${sy - 60} ${x + 22} ${sy - 62}" fill="none" stroke="#3a4a60" stroke-width="9" stroke-linecap="round"/>` +
      circ(x + 37, sy - 22, 5, '#5f7590') + circ(x + 37, sy - 22, 2, '#9cb0c6') +
      rr(x + 4, sy - 30, 34, 5, 1.5, '#5f7590') + rr(x + 8, sy - 34, 26, 4, 1, '#f4fbff', 'stroke="#9fb4cc" stroke-width=".8"') + smear +
      rr(x + 10, sy - 48, 20, 6, 2, '#2c3a52') + r(x + 12, sy - 42, 3.5, 8, '#9cb0c6') + r(x + 18, sy - 42, 3.5, 6, '#9cb0c6') + r(x + 24, sy - 42, 3, 4, '#9cb0c6') +
      r(x + 12, sy - 38, 3.5, 1.6, C.red) + r(x + 18, sy - 40, 3.5, 1.6, '#e08a00') + r(x + 24, sy - 41, 3, 1.4, C.A) +
      rr(x + 9, sy - 63, 24, 14, 4, '#3a4a60') + `<path d="M${x + 14} ${sy - 62} l-7 -11 M${x + 23} ${sy - 62} l-5 -12" stroke="#2c3a52" stroke-width="5" stroke-linecap="round"/>`;
  },
  slidebox(x, sy) { // a box of glass slides, standing on edge
    let t = rr(x, sy - 12, 34, 12, 2, '#4a5d7a') + r(x + 2, sy - 12, 30, 2, '#2c3a52');
    for (let i = 0; i < 6; i++) t += r(x + 4 + i * 4.6, sy - 18, 3, 7, '#f4fbff', 'stroke="#9fb4cc" stroke-width=".6"');
    return t;
  }
};

/* ---------- furniture ---------- */
export const FURN = {
  desk({ w = 150, kit = ['monitor'], screen = 'genome', col } = {}) {
    const d = 66, H = 40, A = 62;
    let s = shadowUnder(w, d, H) + rr(6, d, 8, H, 2, C.woodD) + rr(w - 14, d, 8, H, 2, C.woodD) + rr(0, 0, w, d, 4, col || C.wood) + r(0, d - 8, w, 10, C.woodF);
    let x = 12;
    for (const k of kit) {
      if (k === 'monitor') { s += KIT.monitor(x, 30, undefined, screen); x += 66; }
      else if (k === 'laptop') { s += KIT.laptop(x, 40); x += 56; }
      else if (KIT[k]) { s += KIT[k](x, 36); x += 46; }
    }
    return { w, d, H, A, svg: s };
  },
  chair({ col = '#3a4f6e' } = {}) {
    const w = 40, d = 32, H = 30, A = 30;
    return { w, d, H, A, solid: false, svg: ell(20, d + H - 2, 18, 5, 'rgba(19,34,59,.12)') + r(18, d + 8, 4, H - 10, '#5f7590') + rr(2, 6, 36, 24, 8, col) + rr(6, -26, 28, 34, 8, shade(col, -0.15)) };
  },
  stool() { const w = 30, d = 26, H = 34; return { w, d, H, A: 0, solid: false, svg: ell(15, d + H - 2, 14, 4, 'rgba(19,34,59,.12)') + r(13, 14, 4, H + d - 16, '#7d93ab') + ell(15, 12, 14, 9, '#3a4f6e') }; },
  bench({ w = 320, kit = ['rack', 'pipettes', 'cycler'], top = C.bench, front = C.benchF, d = 70 } = {}) {
    const H = 52, A = 66;
    let s = shadowUnder(w, d, H) + rr(0, 0, w, d + H, 4, front) + rr(0, 0, w, d, 4, top) + r(0, d - 3, w, 3, C.benchFF);
    const doors = Math.max(1, Math.round(w / 80));
    for (let i = 0; i < doors; i++) { const dw = w / doors; s += rr(i * dw + 5, d + 6, dw - 10, H - 12, 3, shade(front, 0.08)) + r(i * dw + dw / 2 - 9, d + 12, 18, 3, C.benchFF); }
    let x = 14;
    for (const k of kit) {
      if (k === 'gap') { x += 40; continue; }
      if (k === 'monitor') { s += KIT.monitor(x, 34, undefined, 'genome'); x += 70; continue; }
      if (KIT[k]) { s += KIT[k](x, 40); x += ({ cycler: 82, gel: 104, robot: 108, rack: 66, pipettes: 52, centrifuge: 62, imager: 64, laptop: 58, nanopore: 90 }[k] || 46); }
    }
    return { w, d, H, A, svg: s };
  },
  sink({ w = 90 } = {}) { const d = 60, H = 52, A = 30; return { w, d, H, A, svg: box(w, d, H, C.bench, C.benchF) + rr(14, 10, w - 28, 34, 8, '#c9d6e3') + `<path d="M${w / 2} 10 v-20 q 0 -8 10 -8" fill="none" stroke="${C.steelD}" stroke-width="5" stroke-linecap="round"/>` + rr(w - 26, -16, 14, 20, 3, '#ffffff', 'stroke="#b9c6d6"') }; },
  sequencer({ kind = 'big' } = {}) { // a plain grey-blue box with a screen and a drawer
    if (kind === 'big') {
      const w = 120, d = 76, H = 112;
      return { w, d, H, A: 0, svg: shadowUnder(w, d, H) + box(w, d, H, '#b6c6d8', C.steelD) + rr(12, d + 12, 56, 34, 4, '#0e1a2e') + r(18, d + 18, 26, 4, C.disc) + r(18, d + 26, 38, 4, '#e08a00') + r(18, d + 34, 18, 4, C.A) + rr(12, d + 60, w - 24, 14, 3, C.steelDD) + r(w / 2 - 12, d + 65, 24, 4, '#c3cfdc') + circ(w - 20, d + 26, 6, C.A) };
    }
    const w = 96, d = 66, H = 80;
    return { w, d, H, A: 0, svg: shadowUnder(w, d, H) + box(w, d, H, '#c3d0de', '#9aaec4') + rr(10, d + 10, 44, 26, 4, '#0e1a2e') + [0, 1, 2, 3].map((i) => r(14 + i * 9, d + 16, 6, 14, BASES[i])).join('') + rr(10, d + 46, w - 20, 12, 3, '#7d93ab') };
  },
  freezer() { const w = 80, d = 66, H = 136; return { w, d, H, A: 0, svg: shadowUnder(w, d, H) + box(w, d, H, '#f2f5f9', '#e1e8f0') + rr(w - 16, d + 20, 6, 50, 3, C.steelD) + (() => { const dw = Math.min(w - 26, Math.max(40, boxWidthFor('−80 °C', 11, 5))); return rr(10, d + 14, dw, 18, 3, '#0e1a2e') + boxText('−80 °C', [10, d + 14, 10 + dw, d + 32], { size: 11, min: 8, fill: '#65c9ff', pad: 5 }); })() + r(0, d + 90, w, 2, C.benchFF) }; },
  fridge({ label = '4 °C' } = {}) { const w = 70, d = 62, H = 118; return { w, d, H, A: 0, svg: shadowUnder(w, d, H) + box(w, d, H, '#f2f5f9', '#e1e8f0') + r(0, d + 42, w, 2, C.benchFF) + rr(w - 14, d + 14, 5, 22, 2, C.steelD) + rr(w - 14, d + 52, 5, 40, 2, C.steelD) + boxText(label, [2, d + 18, w - 16, d + 36], { size: 10, min: 7, fill: C.ink3, align: 'start', pad: 5, baseline: d + 30 }) }; },
  fumehood({ label = 'FUME HOOD', contents = 'chem' } = {}) {
    const w = 170, d = 80, H = 150;
    const inside = contents === 'culture'
      ? [0, 1, 2].map((i) => `<path d="M${30 + i * 38} ${d + 72} h26 l4 -18 h-34 z" fill="#ffe1e6" stroke="#c9a3ab"/>` + rr(30 + i * 38, d + 50, 30, 6, 2, '#f4c9d0')).join('') + KIT.pipettes(128, d + 72)
      : KIT.flask(36, d + 72) + KIT.beakers(78, d + 72);
    return { w, d, H, A: 0, svg: shadowUnder(w, d, H) + box(w, d, H, '#dfe6ee', '#cfd9e5') + rr(10, d + 8, w - 20, 86, 3, '#9fc2d8') + rr(14, d + 12, w - 28, 62, 2, C.glass, 'opacity=".9"') +
      inside + r(10, d + 94, w - 20, 8, C.steelD) + rr(10, d + 108, w - 20, H - 116, 3, '#e6ecf3') + boxText(label, [10, 4, w - 10, 26], { size: 11, min: 8, fill: C.ink3, baseline: 18 }) };
  },
  shelf({ w = 120, books = true } = {}) {
    const d = 30, H = 130, R = rng(w * 13);
    let s = shadowUnder(w, d, H) + box(w, d, H, C.woodF, C.wood);
    for (let row = 0; row < 3; row++) {
      const y = d + 8 + row * 40;
      s += r(6, y + 32, w - 12, 4, C.woodD);
      if (books) { let x = 10; while (x < w - 16) { const bw = 6 + R() * 7, bh = 20 + R() * 10; s += r(x, y + 32 - bh, bw, bh, [C.A, C.Cb, C.G, C.T, C.violet, '#44546f', '#d3dfeb'][Math.floor(R() * 7)]); x += bw + 1.5; } }
    }
    return { w, d, H, A: 0, svg: s };
  },
  cabinet({ w = 60 } = {}) { const d = 40, H = 78; return { w, d, H, A: 0, svg: shadowUnder(w, d, H) + box(w, d, H, '#cfd9e5', '#b9c6d6') + [0, 1, 2].map((i) => rr(6, d + 6 + i * 24, w - 12, 20, 2, '#c3cfdc') + r(w / 2 - 8, d + 14 + i * 24, 16, 3, C.steelDD)).join('') }; },
  plant({ big = false } = {}) {
    const w = big ? 56 : 40, d = 36, H = 30, A = big ? 80 : 50;
    const cx = w / 2;
    let leaves = '';
    const L = big ? [[-18, -60, -30], [16, -66, 30], [-4, -78, -6], [22, -40, 50], [-24, -36, -50], [4, -52, 10]] : [[-12, -40, -30], [12, -44, 30], [0, -50, 0], [-16, -24, -60], [16, -22, 60]];
    L.forEach(([dx, dy, rot], i) => { leaves += `<ellipse cx="${cx + dx}" cy="${10 + dy}" rx="${big ? 10 : 7}" ry="${big ? 22 : 15}" fill="${[C.leaf, C.leafD, C.leafL][i % 3]}" transform="rotate(${rot} ${cx + dx} ${10 + dy})"/>`; });
    return { w, d, H, A, svg: ell(cx, d + H - 2, w * 0.45, 6, 'rgba(19,34,59,.12)') + leaves + `<path d="M${cx - w * 0.36} 4 h${w * 0.72} l-6 ${d + H - 8} h-${w * 0.72 - 12} z" fill="${C.pot}"/>` + r(cx - w * 0.38, 2, w * 0.76, 8, C.potD) };
  },
  sofa({ w = 170, col = '#4a6fa5' } = {}) { const d = 64, H = 44, A = 26; return { w, d, H, A, svg: shadowUnder(w, d, H) + rr(0, -22, w, 54, 14, shade(col, -0.12)) + rr(0, 18, w, d + H - 18, 12, col) + rr(-2, 4, 26, d + H - 8, 12, shade(col, -0.2)) + rr(w - 24, 4, 26, d + H - 8, 12, shade(col, -0.2)) + rr(28, 22, (w - 60) / 2, 34, 10, shade(col, 0.12)) + rr(32 + (w - 60) / 2, 22, (w - 60) / 2, 34, 10, shade(col, 0.12)) }; },
  armchair({ col = '#6b7fa8' } = {}) { const w = 76, d = 60, H = 44, A = 26; return { w, d, H, A, svg: shadowUnder(w, d, H) + rr(4, -22, w - 8, 50, 14, shade(col, -0.12)) + rr(0, 16, w, d + H - 16, 12, col) + rr(-2, 4, 18, d + H - 8, 9, shade(col, -0.2)) + rr(w - 16, 4, 18, d + H - 8, 9, shade(col, -0.2)) + rr(18, 22, w - 36, 32, 10, shade(col, 0.12)) }; },
  lowtable({ w = 100, kit = ['tissues'] } = {}) { const d = 50, H = 22, A = 20; let s = shadowUnder(w, d, H) + box(w, d, H, C.wood, C.woodF); let x = 12; for (const k of kit) { if (KIT[k]) { s += KIT[k](x, 30); x += 40; } } return { w, d, H, A, svg: s }; },
  table({ w = 240, d = 110, kit = [], col } = {}) { const H = 38, A = 60; let s = shadowUnder(w, d, H) + rr(10, d, 10, H, 2, C.woodD) + rr(w - 20, d, 10, H, 2, C.woodD) + rr(0, 0, w, d, 8, col || C.wood) + r(0, d - 8, w, 10, C.woodF); let x = 16; for (const k of kit) { if (k === 'gap') { x += 40; continue; } if (k === 'monitor') { s += KIT.monitor(x, 40, undefined, 'genome'); x += 70; } else if (KIT[k]) { s += KIT[k](x, 44); x += 50; } } return { w, d, H, A, svg: s }; },
  roundtable({ size = 96 } = {}) { const w = size, d = size * 0.7, H = 34, A = 20; return { w, d, H, A, svg: shadowUnder(w, d, H) + r(w / 2 - 5, d / 2, 10, H + d / 2 - 4, C.woodD) + ell(w / 2, d / 2, w / 2, d / 2, C.wood) + ell(w / 2, d / 2 + 4, w / 2 - 2, d / 2 - 4, 'none', `stroke="${C.woodF}" stroke-width="3"`) + KIT.mug(w / 2 - 6, d / 2 + 2, C.Cb) }; },
  servers({ w = 70 } = {}) {
    const d = 64, H = 150, R = rng(w * 5 + 3);
    let s = shadowUnder(w, d, H) + box(w, d, H, '#2c3a52', '#1f2b40');
    for (let i = 0; i < 10; i++) { s += r(8, d + 8 + i * 13, w - 16, 9, '#2c3a52'); for (let j = 0; j < 4; j++) if (R() > 0.4) s += circ(14 + j * 7, d + 12.5 + i * 13, 1.8, BASES[Math.floor(R() * 4)]); }
    return { w, d, H, A: 0, svg: s };
  },
  boardstand({ w = 150, lines = [] } = {}) {
    const d = 22, H = 120;
    let s = shadowUnder(w, d, H) + r(10, d + 60, 6, H - 60, C.steelD) + r(w - 16, d + 60, 6, H - 60, C.steelD) + rr(0, 0, w, 92, 4, '#ffffff', `stroke="${C.steelD}" stroke-width="4"`);
    lines.slice(0, 4).forEach((l, i) => { s += boxText(l, [0, 6 + i * 18, w, 26 + i * 18], { size: 13, min: 9, fill: [C.Cb, C.red, C.A, C.ink][i % 4], align: 'start', pad: 10, weight: 600, baseline: 22 + i * 18 }); });
    return { w, d, H, A: 0, svg: s };
  },
  lectern() { const w = 64, d = 40, H = 70; return { w, d, H, A: 10, svg: shadowUnder(w, d, H) + `<path d="M6 ${d + H} l6 -${H} h40 l6 ${H} z" fill="${C.woodF}"/>` + `<path d="M0 ${d} l6 -${d} h52 l6 ${d} z" fill="${C.wood}"/>` + KIT.laptop(10, d - 2) }; },
  seats({ w = 400, col = '#3a5a8a' } = {}) {
    const d = 46, H = 30, A = 24; const n = Math.floor(w / 40);
    let s = rr(0, 22, w, d + H - 22, 4, C.woodF) + r(0, 22, w, 8, C.wood);
    for (let i = 0; i < n; i++) s += rr(i * 40 + 4, -18, 32, 34, 8, shade(col, -0.1)) + rr(i * 40 + 4, 10, 32, 18, 6, col);
    return { w, d, H, A, svg: s };
  },
  camera() { const w = 60, d = 50, H = 100; return { w, d, H, A: 10, svg: ell(30, d + H - 2, 28, 7, 'rgba(19,34,59,.12)') + `<path d="M30 70 L 6 ${d + H - 2} M30 70 L 54 ${d + H - 2} M30 70 L 30 ${d + H - 2}" stroke="#2c3a52" stroke-width="4"/>` + rr(4, 26, 52, 32, 6, '#2c3a52') + circ(56, 42, 11, '#13223b', 'stroke="#5f7590" stroke-width="3"') + rr(10, 16, 18, 10, 2, '#3a4a60') + circ(16, 34, 3, C.red) }; },
  light() { const w = 50, d = 44, H = 120; return { w, d, H, A: 10, svg: ell(25, d + H - 2, 22, 6, 'rgba(19,34,59,.12)') + `<path d="M25 40 L 6 ${d + H - 2} M25 40 L 44 ${d + H - 2} M25 40 V ${d + H - 2}" stroke="#2c3a52" stroke-width="3.5"/>` + `<path d="M2 0 h46 l-8 40 h-30 z" fill="#3a4a60"/>` + `<path d="M8 4 h34 l-6 30 h-22 z" fill="#fff7d6"/>` }; },
  newsdesk({ w = 220 } = {}) { const d = 66, H = 50, A = 50; return { w, d, H, A, svg: shadowUnder(w, d, H) + box(w, d, H, '#e8eef5', '#1f3b63') + r(20, d + 18, w - 40, 6, C.disc) + boxText('EVENING NEWS', [20, d + 26, w - 20, d + 48], { size: 13, min: 9, align: 'start', pad: 8, baseline: d + 42 }) + KIT.laptop(20, 40) + KIT.mug(w - 40, 40, C.G) }; },
  stall({ w = 170, banner = 'DNA', col = '#6b46c1', kit = ['microscope', 'model'] } = {}) {
    const d = 66, H = 46, A = 120;
    let s = shadowUnder(w, d, H) + r(8, -110, 5, 120, C.steelD) + r(w - 13, -110, 5, 120, C.steelD) + `<path d="M0 -116 h${w} l-10 22 h-${w - 20} z" fill="${col}"/>`;
    for (let i = 0; i < Math.floor(w / 20); i++) s += `<path d="M${i * 20 + 4} -94 l8 14 l8 -14 z" fill="${[C.disc, C.G, C.A, C.T][i % 4]}"/>`;
    s += rr(14, -70, w - 28, 26, 4, '#ffffff') + boxText(banner, [14, -70, w - 14, -44], { size: 14, min: 8, fill: col, pad: 8 });
    s += box(w, d, H, '#ffffff', shade(col, 0.6));
    let x = 16; for (const k of kit) { if (KIT[k]) { s += KIT[k](x, 40); x += 56; } }
    return { w, d, H, A, svg: s };
  },
  coolbox() { const w = 60, d = 36, H = 34; return { w, d, H, A: 0, svg: shadowUnder(w, d, H) + box(w, d, H, '#f4f7fb', C.Cb) + r(0, d - 4, w, 6, '#d3dfeb') + rr(7, d + 9, w - 14, 14, 2, '#ffffff') + boxText('SAMPLES', [7, d + 9, w - 7, d + 23], { size: 8, min: 6, fill: C.Cb, pad: 3 }) }; },
  cooler() { const w = 36, d = 32, H = 92; return { w, d, H, A: 30, svg: shadowUnder(w, d, H) + box(w, d, H, '#f2f5f9', '#e1e8f0') + rr(4, -28, 28, 32, 8, '#bfe3f7', 'opacity=".9"') + r(14, d + 12, 8, 6, C.Cb) }; },
  kitchen({ w = 160 } = {}) { const d = 60, H = 54, A = 50; return { w, d, H, A, svg: shadowUnder(w, d, H) + box(w, d, H, '#f0e7d7', '#d8cbb4') + rr(14, -34, 40, 46, 5, '#2c3a52') + rr(20, -26, 28, 12, 3, '#13223b') + KIT.mug(26, 30, C.red) + KIT.mug(70, 30, C.Cb) + KIT.mug(90, 30, C.A) + rr(110, 8, 36, 26, 6, '#c9d6e3') }; },
  printer() { const w = 60, d = 46, H = 50; return { w, d, H, A: 10, svg: shadowUnder(w, d, H) + box(w, d, H, '#e3eaf2', '#cfd9e5') + r(10, -6, 40, 14, '#ffffff', 'stroke="#d3dfeb"') + r(10, d + 14, 40, 6, '#2c3a52') }; },
  bin() { const w = 26, d = 22, H = 30; return { w, d, H, A: 0, solid: false, svg: ell(13, d + H - 2, 12, 4, 'rgba(19,34,59,.12)') + `<path d="M2 6 h22 l-3 ${d + H - 8} h-16 z" fill="#7d93ab"/>` + ell(13, 6, 11, 5, '#5f7590') }; },
  reception({ w = 220 } = {}) {
    const d = 56, H = 64, A = 40;
    let s = shadowUnder(w, d, H) + box(w, d, H, '#e9eef4', '#c3d0de') + r(0, d + 10, w, 4, C.disc);
    for (let i = 0; i < 3; i++) s += rr(16 + i * 46, -6, 38, 26, 3, ['#ffffff', '#f2e9ff', '#e7f6ec'][i], 'stroke="#b9c6d6"') + r(22 + i * 46, 2, 26, 3, BASES[i]);
    s += KIT.monitor(w - 72, 34, undefined, 'table');
    return { w, d, H, A, svg: s };
  },
  model() { const w = 40, d = 34, H = 20; return { w, d, H, A: 70, svg: shadowUnder(w, d, H) + box(w, d, H, '#3a4a60', '#2c3a52') + KIT.model(3, 22) }; },
  scopebench({ w = 240, n = 1, name = '', slide = 'he', d = 70 } = {}) { // a station in a teaching lab: a microscope, its slide, a box of slides, and a card on the front saying which slide
    const H = 52, A = 80;
    let s = shadowUnder(w, d, H) + rr(0, 0, w, d + H, 4, C.benchF) + rr(0, 0, w, d, 4, C.bench) + r(0, d - 3, w, 3, C.benchFF);
    const doors = Math.max(1, Math.round(w / 80));
    for (let i = 0; i < doors; i++) { const dw = w / doors; s += rr(i * dw + 5, d + 6, dw - 10, H - 12, 3, shade(C.benchF, 0.08)); }
    const cw = Math.min(w - 16, Math.max(120, boxWidthFor(name, 11, 8) + 34)), cx = (w - cw) / 2;
    s += rr(cx, d + 13, cw, 24, 5, '#ffffff', `stroke="${C.ink}" stroke-width="1.5"`) + circ(cx + 14, d + 25, 9, C.ink) +
      boxText(String(n), [cx + 5, d + 16, cx + 23, d + 34], { size: 11, min: 8, pad: 1 }) + boxText(name, [cx + 24, d + 13, cx + cw, d + 37], { size: 11, min: 7, fill: C.ink, align: 'start', pad: 6 });
    s += KIT.papers(14, 46) + KIT.scope(w / 2 - 24, 42, slide) + KIT.slidebox(w - 56, 44);
    return { w, d, H, A, svg: s };
  },
  organbath({ w = 300, d = 70 } = {}) { // an organ bath on a bench: a strip of gut in warm, bubbling salt solution, hung from a force transducer, and the recording on a laptop
    const H = 52, A = 112;
    let s = shadowUnder(w, d, H) + rr(0, 0, w, d + H, 4, C.benchF) + rr(0, 0, w, d, 4, C.bench) + r(0, d - 3, w, 3, C.benchFF);
    for (let i = 0; i < 4; i++) s += rr(i * w / 4 + 5, d + 6, w / 4 - 10, H - 12, 3, shade(C.benchF, 0.08));
    const cw = 150, cx = (w - cw) / 2;
    s += rr(cx, d + 13, cw, 24, 5, '#ffffff', `stroke="${C.ink}" stroke-width="1.5"`) + boxText('ORGAN BATH', [cx, d + 13, cx + cw, d + 37], { size: 11, min: 8, fill: C.ink, pad: 8 });
    const bx = 30;
    s += rr(bx - 16, 38, 56, 8, 2, '#3a4a60') + r(bx - 2, -104, 5, 144, '#5f7590') + r(bx, -92, 40, 4, '#5f7590');            // a stand and its clamp
    s += rr(bx + 30, -104, 24, 15, 3, '#2c3a52') + r(bx + 34, -100, 16, 3, '#65c9ff');                                    // the force transducer
    s += `<path d="M${bx + 42} -89 V -34" stroke="#44546f" stroke-width="1.2"/>`;                                          // the thread
    s += rr(bx + 24, -60, 36, 96, 9, '#eef7fc', 'stroke="#9fb4cc" stroke-width="2"') + rr(bx + 30, -52, 24, 80, 7, '#ffffff', 'stroke="#9db6cf" stroke-width="1.5"') +
      rr(bx + 31.5, -34, 21, 60, 6, '#d6ecf8') + rr(bx + 39.5, -36, 5, 34, 2.5, '#e9a6a0', 'stroke="#b25f58" stroke-width="1"') +   // the water jacket, the bath, the solution, the tissue
      [[48, -2, 1.7], [47, -12, 1.4], [49, -20, 1.2], [47, -27, 1]].map(([dx, dy, rad]) => circ(bx + dx, dy, rad, '#ffffff', 'stroke="#8fb3cf" stroke-width=".6"')).join('');
    s += `<path d="M${bx + 60} 18 q 20 0 26 -22 M${bx + 60} -44 q 30 -4 36 -30 M${bx + 49} -54 q 0 -20 20 -22" fill="none" stroke="#8aa3bb" stroke-width="2.4"/>`;   // warm water in and out, and the gas line
    s += rr(bx + 82, -12, 26, 52, 7, '#e4f2fb', 'stroke="#9fb4cc" stroke-width="1.5"') + r(bx + 84, 6, 22, 32, '#cfe7f5') + r(bx + 89, -19, 12, 8, '#5f7590');   // a bottle of salt solution
    const lx = w - 96;
    s += `<path d="M${lx} 38 h62 l6 7 h-74 z" fill="${C.steelD}"/>` + rr(lx + 3, -2, 56, 40, 2, '#33475f') + r(lx + 6, 1, 50, 34, '#0e1a2e') +
      `<path d="M${lx + 9} 26 h8 l3 -10 l3 10 h7 l3 -16 l3 16 h7 l3 -6 l3 6 h7" fill="none" stroke="#65c9ff" stroke-width="1.6" stroke-linejoin="round"/>`;
    return { w, d, H, A, svg: s };
  },
  ecgcart() { // an ECG machine on a trolley: the trace on its screen, paper coming out of the side, and the leads in the basket
    const w = 80, d = 44, H = 66, A = 52;
    let s = ell(w / 2, d + H - 2, 36, 6, 'rgba(19,34,59,.12)') + r(10, d + H - 12, w - 20, 6, '#5f7590') + circ(14, d + H - 4, 5, '#2c3a52') + circ(w - 14, d + H - 4, 5, '#2c3a52');
    s += r(w / 2 - 3, 0, 6, d + H - 10, '#7d93ab') + rr(10, d + 2, w - 20, 22, 4, '#e3eaf2', 'stroke="#b9c6d6"');
    ['#c8102e', '#e0b400', '#17803a', '#13223b'].forEach((c, i) => { s += `<path d="M${16 + i * 13} ${d + 8} q 4 10 9 2" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`; });
    s += rr(2, -44, w - 4, 50, 6, '#e8eef5', 'stroke="#b9c6d6" stroke-width="1.5"') + rr(8, -38, w - 30, 30, 2, '#0e1a2e') +
      `<path d="M10 -20 h7 l2 -3 l2 3 h2 l3 -11 l3 15 l2 -4 h7 l2 -3 l2 3 h2 l3 -11 l3 15 l2 -4 h5" fill="none" stroke="#5cd67a" stroke-width="1.4" stroke-linejoin="round"/>` +
      r(w - 18, -36, 10, 26, '#cfd9e5') + rr(w - 16, -12, 14, 22, 1, '#fff5f3', 'stroke="#ecc4bf"') + `<path d="M${w - 15} 2 l3 -6 l2 4 l2 -8 l3 9 l2 -2" fill="none" stroke="#c8102e" stroke-width="1"/>`;
    return { w, d, H, A, svg: s };
  },
  heartmodel() { const w = 46, d = 36, H = 70, A = 34; return { w, d, H, A, svg: shadowUnder(w, d, H) + r(20, 0, 6, d + H, '#5f7590') + rr(6, d + H - 8, 34, 8, 3, '#3a4a60') + `<path d="M23 -26 c -14 -14 -30 4 -16 18 l16 16 l16 -16 c 14 -14 -2 -32 -16 -18 z" fill="#d9707f"/>` + `<path d="M8 -6 q -8 10 -2 22 q 8 4 12 -6 z M38 -6 q 8 10 2 22 q -8 4 -12 -6 z" fill="#f0a3ad"/>` }; },
  tree({ size = 1 } = {}) { const w = 110 * size, d = 50 * size, H = 20, A = 130 * size; const cx = w / 2; return { w, d, H, A, svg: ell(cx, d + H - 6, w * 0.46, 12 * size, 'rgba(19,34,59,.14)') + r(cx - 7 * size, -30 * size, 14 * size, d + H - 4 + 30 * size, '#8c6239') + circ(cx - 26 * size, -46 * size, 36 * size, '#3f8f56') + circ(cx + 24 * size, -56 * size, 40 * size, '#5aa86c') + circ(cx, -90 * size, 38 * size, '#2f7d48') + circ(cx + 6 * size, -60 * size, 30 * size, '#4f9e63') }; },
  hedge({ w = 160 } = {}) { const d = 34, H = 40, A = 10; let s = shadowUnder(w, d, H) + rr(0, -6, w, d + H + 6, 16, '#3f8f56'); for (let i = 0; i < w / 30; i++) s += circ(16 + i * 30, 2, 16, '#4f9e63'); return { w, d, H, A, svg: s }; },
  parkbench({ w = 110 } = {}) { const d = 30, H = 28, A = 26; return { w, d, H, A, svg: ell(w / 2, d + H - 2, w * 0.45, 5, 'rgba(19,34,59,.12)') + r(8, 10, 6, d + H - 12, '#3a4a60') + r(w - 14, 10, 6, d + H - 12, '#3a4a60') + rr(0, -22, w, 8, 2, '#a8703f') + rr(0, -10, w, 8, 2, '#a8703f') + rr(0, 6, w, 14, 3, '#c98d5a') }; },
  bikes({ n = 3 } = {}) {
    const w = n * 46 + 10, d = 30, H = 34, A = 0;
    let s = r(4, d + 6, w - 8, 4, '#7d93ab');
    for (let i = 0; i < n; i++) { const x = 10 + i * 46, col = [C.red, C.Cb, C.A, C.G][i % 4]; s += `<g fill="none" stroke="${col}" stroke-width="3"><circle cx="${x + 4}" cy="${d + 24}" r="10"/><circle cx="${x + 34}" cy="${d + 24}" r="10"/><path d="M${x + 4} ${d + 24} L${x + 14} ${d + 8} L${x + 28} ${d + 8} L${x + 34} ${d + 24} M${x + 14} ${d + 8} L${x + 19} ${d + 24} L${x + 28} ${d + 8}"/></g>`; }
    return { w, d, H, A, svg: s };
  },
  lamppost() { const w = 30, d = 20, H = 20, A = 150; return { w, d, H, A, svg: ell(15, d + H - 2, 12, 4, 'rgba(19,34,59,.14)') + r(12, -140, 6, d + H + 138, '#2c3a52') + rr(4, -150, 22, 14, 4, '#2c3a52') + r(8, -138, 14, 6, '#ffe9a8') }; },
  signpost({ lines = [] } = {}) {
    // A fingerpost: a board with an arrow at the start or end of its words points that way, and every board is as
    // long as its words. Only the post itself gets in your way.
    const w = 120, d = 20, H = 20, A = 110, cx = 60, bh = 22;
    let s = ell(cx, d + H - 2, 14, 4, 'rgba(19,34,59,.14)') + r(cx - 3, -100, 6, d + H + 98, '#5f7590');
    lines.forEach((l, i) => {
      const left = /^\s*←/.test(l), right = /→\s*$/.test(l), words = l.replace(/^\s*←\s*/, '').replace(/\s*→\s*$/, '');
      const y = -100 + i * 26, tip = left || right ? 12 : 0, bw = Math.max(64, boxWidthFor(words, 11, 8) + tip);
      let x0, x1, shape;
      if (left) { x1 = cx + 10; x0 = x1 - bw; shape = `<path d="M${x0} ${y + bh / 2} L${x0 + tip} ${y} H${x1} V${y + bh} H${x0 + tip} Z" fill="${C.ink}"/>`; }
      else if (right) { x0 = cx - 10; x1 = x0 + bw; shape = `<path d="M${x0} ${y} H${x1 - tip} L${x1} ${y + bh / 2} L${x1 - tip} ${y + bh} H${x0} Z" fill="${C.ink}"/>`; }
      else { x0 = cx - bw / 2; x1 = cx + bw / 2; shape = rr(x0, y, bw, bh, 3, C.ink); }
      s += shape + boxText(words, [x0 + (left ? tip : 0), y, x1 - (right ? tip : 0), y + bh], { size: 11, min: 8, pad: 8 });
    });
    return { w, d, H, A, svg: s, foot: { x: cx - 8, w: 16 } };
  },
  tent({ w = 220, col = '#0b5fa5', label = '' } = {}) {
    const d = 120, H = 10, A = 90;
    let s = ell(w / 2, d + H, w * 0.5, 12, 'rgba(19,34,59,.12)') + `<path d="M0 ${d} L ${w * 0.1} -70 L ${w * 0.9} -70 L ${w} ${d} Z" fill="#ffffff" stroke="${col}" stroke-width="3"/>`;
    for (let i = 0; i < 6; i++) s += `<path d="M${w * 0.1 + i * w * 0.8 / 6} -70 l${w * 0.8 / 12} 18 l${w * 0.8 / 12} -18 z" fill="${i % 2 ? col : C.disc}"/>`;
    s += `<path d="M${w * 0.35} ${d} L ${w * 0.4} 10 h ${w * 0.2} L ${w * 0.65} ${d} z" fill="${shade(col, 0.75)}"/>`;
    if (label) s += rr(w * 0.14, -36, w * 0.72, 30, 4, col) + boxText(label, [w * 0.14, -36, w * 0.86, -6], { size: 15, min: 9, pad: 9 });
    return { w, d, H, A, svg: s };
  },
  punt({ w = 200, flip = false, vertical = false, seed = 1 } = {}) { // a Cambridge punt: the till (the deck you stand on) at one end
    if (vertical) { // lying across the river, seen from above: long, narrow, the till at the far end
      const ww = 54, d = w, H = 10, R = rng(seed * 31);
      let t = ell(ww / 2, d + H, ww * 0.55, 6, 'rgba(13,60,100,.18)') + rr(0, 0, ww, d + H, 8, '#8f6730') + rr(0, 0, ww, d, 8, '#b98a4a') + rr(6, 6, ww - 12, d - 12, 5, '#a7793f');
      for (let y = 44; y < d - 30; y += 42) t += r(6, y, ww - 12, 10, '#c9a06a');
      t += rr(0, 0, ww, 40, 8, '#c9a06a') + r(0, 38, ww, 2, '#8f6730');
      if (R() > 0.5) t += rr(14, d - 70, 26, 18, 3, ['#c8102e', '#1f5fd1', '#e08a00'][Math.floor(R() * 3)]);   // a cushion
      return { w: ww, d, H, A: 6, svg: t };
    }
    const d = 46, H = 14, A = 10;
    const till = flip ? 0 : w - 46;
    let t = ell(w / 2, d + H + 2, w * 0.5, 6, 'rgba(13,60,100,.18)') + rr(0, 0, w, d + H, 6, '#8f6730') + rr(0, 0, w, d, 6, '#b98a4a') + rr(6, 6, w - 12, d - 12, 4, '#a7793f');
    for (let x = 40; x < w - 50; x += 44) t += r(x, 6, 12, d - 12, '#c9a06a');
    t += rr(till, 0, 46, d, 6, '#c9a06a') + r(till + (flip ? 44 : 0), 0, 2, d, '#8f6730');
    for (let x = 4; x < w - 4; x += 16) t += r(x, d + 4, 8, 2, 'rgba(255,255,255,.25)');
    return { w, d, H, A, svg: t };
  },
  pole() { const w = 160, d = 14, H = 2, A = 0; return { w, d, H, A, solid: false, flat: true, svg: rr(0, 4, w, 6, 3, '#c9a06a') + r(0, 4, 10, 6, '#8f6730') }; },
  parapet({ w = 200, col = '#e3d6bb' } = {}) { const d = 16, H = 26, A = 0; return { w, d, H, A, svg: rr(0, 0, w, d + H, 3, shade(col, -0.18)) + rr(0, 0, w, d, 3, col) + r(0, d + 8, w, 2, shade(col, -0.25)) }; },
  stumps() { // a wicket: three stumps and two bails
    const w = 30, d = 10, H = 44, A = 4;
    return { w, d, H, A, foot: { x: 2, w: 26 }, svg: ell(15, d + H - 2, 14, 3, 'rgba(19,34,59,.12)') + [3, 13, 23].map((x) => rr(x, 2, 4, d + H - 4, 2, '#f3e6c8', 'stroke="#c9b48c" stroke-width="1"')).join('') + rr(2, -1, 12, 3, 1.5, '#d9c7a4') + rr(16, -1, 12, 3, 1.5, '#d9c7a4') };
  },
  scoreboard({ lines = ['TOTAL 142', 'WKTS 6', 'OVERS 31'] } = {}) {
    const w = 170, d = 20, H = 130, A = 0;
    let t = shadowUnder(w, d, H) + r(16, d + 70, 8, H - 70, C.woodD) + r(w - 24, d + 70, 8, H - 70, C.woodD) + rr(0, 0, w, 100, 4, '#2f5d3a') + rr(0, 0, w, 10, 4, '#244a2e');
    lines.slice(0, 3).forEach((l, i) => { t += boxText(l, [8, 18 + i * 26, w - 8, 40 + i * 26], { size: 15, min: 10, fill: '#ffffff', align: 'start', pad: 8, weight: 700, baseline: 35 + i * 26 }); });
    return { w, d, H, A, svg: t };
  },
  deckchair({ col = '#1f5fd1' } = {}) { const w = 46, d = 34, H = 26, A = 30; return { w, d, H, A, solid: false, svg: ell(23, d + H - 2, 20, 4, 'rgba(19,34,59,.12)') + `<path d="M6 ${d + H} L14 -20 M40 ${d + H} L32 -20" stroke="${C.woodD}" stroke-width="3"/>` + `<path d="M12 -18 h22 l4 ${d + 8} h-30 z" fill="${col}"/>` + `<path d="M12 -8 h22 M11 4 h24 M10 16 h26" stroke="#ffffff" stroke-width="3" opacity=".8"/>` }; },
  vitrine({ w = 170, items = ['notebook', 'notebook'], label = '' } = {}) { // a museum's glass display case
    const d = 56, H = 74, A = 40;
    let t = shadowUnder(w, d, H) + r(8, d + 30, 8, H - 30, C.steelDD) + r(w - 16, d + 30, 8, H - 30, C.steelDD) + rr(0, 0, w, d + 30, 4, C.woodF) + rr(0, 0, w, d, 4, C.wood);
    let x = 16; for (const k of items) { if (KIT[k]) { t += KIT[k](x, d - 10); x += k === 'cathode' ? 84 : k === 'peas' ? 76 : k === 'vials' ? 74 : 46; } }
    t += rr(2, -34, w - 4, d + 30, 6, 'rgba(207,234,249,.35)', `stroke="#9fc2d8" stroke-width="2"`) + r(10, -28, 30, 3, '#ffffff', 'opacity=".8"');
    if (label) t += rr(w / 2 - 50, d + 6, 100, 18, 3, '#13223b') + boxText(label, [w / 2 - 50, d + 6, w / 2 + 50, d + 24], { size: 10, min: 7, pad: 5 });
    return { w, d, H, A, svg: t };
  },
  bigmodel() { // a tall model of the double helix, in rods and coloured plates, turning to the right
    const w = 70, d = 50, H = 30, A = 170;
    const t = shadowUnder(w, d, H) + box(w, d, H, '#3a4a60', '#2c3a52') +
      helixSvg(w / 2, -152, 14, 24, { turns: 1.7, rungs: 18, strand: 4, rung: 4.5, balls: 3.2, core: r(w / 2 - 2, -160, 4, 170, '#7d93ab') });
    return { w, d, H, A, svg: t };
  },
  monolith({ lines = ['CAMBRIDGE', 'RULES', '1848'] } = {}) { // a granite stone with carved words
    const w = 90, d = 30, H = 100, A = 0;
    let t = shadowUnder(w, d, H) + rr(0, 0, w, d + H, 6, '#8d97a3') + rr(0, 0, w, d, 6, '#aab3bd');
    lines.slice(0, 4).forEach((l, i) => { t += boxText(l, [6, d + 16 + i * 20, w - 6, d + 34 + i * 20], { size: 12, min: 8, fill: '#f2f4f7', weight: 800, ls: 1, baseline: d + 30 + i * 20 }); });
    return { w, d, H, A, svg: t };
  },
  flowers({ w = 160 } = {}) { const d = 40, H = 10, A = 20, R = rng(w * 3); let t = rr(0, 0, w, d + H, 8, '#8a6a46') + rr(0, 0, w, d, 8, '#6f9a52'); for (let i = 0; i < w / 9; i++) { const x = 6 + R() * (w - 12), y = 4 + R() * (d - 8); t += circ(x, y - 4, 4, ['#e08a00', '#c8102e', '#ffffff', '#7b3fa8', '#f2c94c'][Math.floor(R() * 5)]); } return { w, d, H, A, svg: t }; },
  doormat({ w = 120 } = {}) { return { w, d: 40, H: 0, A: 0, solid: false, flat: true, svg: rr(0, 0, w, 40, 6, '#b9c6d6') + rr(6, 6, w - 12, 28, 4, '#a5b5c8') }; },

  /* ---- gardens ---- */
  bed({ w = 300, d = 64, plant = 'mixed', seed = 1 } = {}) { // a raised bed with a wooden edge, planted
    const H = 14, A = 70, R = rng(w * 11 + d + seed * 101);
    let t = shadowUnder(w, d, H) + rr(0, 0, w, d + H, 5, '#8f6a45') + rr(0, 0, w, d, 5, '#b48a5a') + rr(5, 5, w - 10, d - 10, 3, '#6e5034');
    const n = Math.max(3, Math.round(w / 34));
    for (let i = 0; i < n; i++) {
      const x = 16 + i * ((w - 32) / Math.max(1, n - 1)), y = d * 0.55 + (R() - 0.5) * d * 0.25;
      t += PLANT[plant] ? PLANT[plant](x, y, R, i) : PLANT.mixed(x, y, R, i);
    }
    return { w, d, H, A, svg: t };
  },
  wigwam({ col = '#7b3fa8' } = {}) { // canes tied at the top, with sweet peas climbing them
    const w = 80, d = 40, H = 8, A = 130, R = rng(w + col.length * 7);
    let t = ell(40, d, 34, 9, '#6e5034');
    for (const x of [10, 26, 54, 70]) t += `<path d="M${x} ${d - 4} L40 -118" stroke="#c9a06a" stroke-width="3"/>`;
    for (let i = 0; i < 18; i++) { const k = R(), y = d - 10 - k * 118, x = 40 + (R() - 0.5) * 2 * (34 * (1 - k)); t += ell(x, y, 6, 3, C.leaf, `transform="rotate(${(R() - 0.5) * 80} ${x} ${y})"`); if (i % 2) t += circ(x + 3, y - 3, 4, [col, '#c8102e', '#f4a6c8', '#ffffff'][i % 4]); }
    return { w, d, H, A, svg: t };
  },
  plantlabel() { const w = 30, d = 10, H = 30, A = 0; return { w, d, H, A, solid: false, svg: r(13, 6, 3, d + H - 6, '#5f7590') + rr(2, -6, 26, 14, 2, '#13223b') + r(6, -2, 14, 2, '#ffffff') + r(6, 2, 10, 2, '#9fb4cc') }; },
  fountain({ size = 1 } = {}) { // a round lily pond with a bronze bowl in the middle
    const w = 240 * size, d = 130 * size, H = 16, A = 96 * size, cx = w / 2, cy = d / 2;
    let t = ell(cx, cy + H, w / 2, d / 2, '#8d97a3') + ell(cx, cy, w / 2, d / 2, '#c9ced6') + ell(cx, cy + 3, w / 2 - 12, d / 2 - 10, '#7fcaf0') + ell(cx, cy + 6, w / 2 - 22, d / 2 - 18, '#8fd3f7');
    for (const [dx, dy] of [[-0.3, 0.1], [0.28, 0.2], [-0.12, 0.3], [0.34, -0.1]]) t += circ(cx + dx * w, cy + dy * d, 10 * size, '#3f8f56') + `<path d="M${cx + dx * w} ${cy + dy * d} l8 -6" stroke="#7fcaf0" stroke-width="3"/>`;
    t += circ(cx - 0.3 * w + 6, cy + 0.1 * d - 4, 4, '#f4a6c8');
    t += r(cx - 5, cy - 50 * size, 10, 50 * size, '#8a6a3a') + `<path d="M${cx - 36 * size} ${cy - 54 * size} q ${36 * size} ${22 * size} ${72 * size} 0 q -8 -10 -36 -10 q -28 0 -36 10 z" fill="#a8803f" stroke="#7a5a2a" stroke-width="2"/>`;
    for (const k of [-1, 1]) t += `<path d="M${cx} ${cy - 60 * size} q ${k * 30 * size} ${-30 * size} ${k * 60 * size} ${40 * size}" fill="none" stroke="#d8f1fd" stroke-width="3" opacity=".9"/>`;
    return { w, d, H, A, svg: t };
  },
  bamboo({ size = 1 } = {}) { // a grove of bamboo: tall green canes with knots, and leaves at the top
    const w = 110 * size, d = 44 * size, H = 8, A = 230 * size, R = rng(Math.round(w * 3));
    let t = ell(w / 2, d, w / 2, 10 * size, 'rgba(19,34,59,.14)');
    for (let i = 0; i < 9; i++) {
      const x = 10 + R() * (w - 20), top = -A + 20 + R() * 60, col = ['#4f9e63', '#5cb87a', '#3f8f56'][i % 3];
      t += r(x, top, 5 * size, d - top, col);
      for (let y = top + 30; y < d - 6; y += 34) t += r(x - 1, y, 5 * size + 2, 3, '#2f7d48');
      for (let k = 0; k < 3; k++) { const yy = top + 10 + k * 26; t += ell(x + 14, yy, 14, 3.5, '#5cb87a', `transform="rotate(${-20 + k * 14} ${x + 14} ${yy})"`) + ell(x - 10, yy + 12, 13, 3.5, '#3f8f56', `transform="rotate(${24 - k * 10} ${x - 10} ${yy + 12})"`); }
    }
    return { w, d, H, A, svg: t, foot: { x: 8, w: w - 16 } };
  },
  rockery({ w = 200, seed = 3 } = {}) { // rocks with alpine plants in the cracks
    const d = 70, H = 26, A = 30, R = rng(w * 5 + seed);
    let t = shadowUnder(w, d, H);
    for (let i = 0; i < Math.round(w / 40); i++) {
      const x = 6 + i * (w - 40) / Math.max(1, Math.round(w / 40) - 1), y = 10 + R() * 26, rw = 40 + R() * 24, rh = 26 + R() * 22;
      t += `<path d="M${x} ${y + rh} l${rw * 0.15} ${-rh} l${rw * 0.6} ${-rh * 0.2} l${rw * 0.25} ${rh * 1.2} z" fill="${['#aab3bd', '#9aa4af', '#b9c1ca'][i % 3]}" stroke="#7d8793" stroke-width="1.5"/>`;
      t += circ(x + rw * 0.8, y + rh + 2, 7, ['#c8102e', '#f2c94c', '#ffffff', '#9b5fc8'][i % 4], 'opacity=".9"') + circ(x + rw * 0.9, y + rh + 4, 6, '#5cb87a');
    }
    return { w, d, H, A, svg: t };
  },
  reeds({ w = 140 } = {}) { // a reed bed, standing in water
    const d = 30, H = 0, A = 110, R = rng(w * 9);
    let t = '';
    for (let i = 0; i < w / 7; i++) { const x = 4 + R() * (w - 8), top = -A + 10 + R() * 40; t += `<path d="M${x} ${d} q ${(R() - 0.5) * 16} ${(top - d) / 2} ${(R() - 0.5) * 10} ${top - d}" stroke="${['#8a9a4a', '#a8b35a', '#6f8a3a'][i % 3]}" stroke-width="2.5" fill="none"/>`; if (i % 3 === 0) t += ell(x + (R() - 0.5) * 6, top + 6, 3, 9, '#8c6239'); }
    return { w, d, H, A, solid: false, svg: t };
  },
  lilypads({ w = 160, d = 60 } = {}) { const R = rng(w * 7 + d); let t = ''; for (let i = 0; i < w / 30; i++) { const x = 16 + R() * (w - 32), y = 10 + R() * (d - 20), rad = 9 + R() * 12; t += circ(x, y, rad, '#3f8f56') + `<path d="M${x} ${y} l${rad} ${-rad * 0.3}" stroke="#7fcaf0" stroke-width="3"/>`; if (i % 3 === 0) t += circ(x - 3, y - 3, 4, '#f4a6c8'); } return { w, d, H: 0, A: 0, solid: false, flat: true, svg: t }; },
  bigleaf({ w = 160, kind = 'tropical' } = {}) { // a glasshouse bed: big tropical leaves, or cacti from dry places
    const d = 60, H = 16, A = kind === 'cacti' ? 120 : 150, R = rng(w * 13 + kind.length);
    let t = shadowUnder(w, d, H) + rr(0, 0, w, d + H, 6, kind === 'cacti' ? '#c9a87a' : '#6e5034') + rr(0, 0, w, d, 6, kind === 'cacti' ? '#e8d2a6' : '#7a5a3a');
    if (kind === 'cacti') {
      for (let i = 0; i < w / 40; i++) {
        const x = 18 + i * 38 + R() * 8, base = d * 0.6;
        if (i % 3 === 1) t += ell(x, base - 14, 16, 18, '#5f9e6a') + `<path d="M${x} ${base - 32} v36 M${x - 9} ${base - 28} v30 M${x + 9} ${base - 28} v30" stroke="#3f7d4c" stroke-width="1.5"/>` + circ(x, base - 33, 4, '#f2c94c');
        else { const hh = 60 + R() * 50; t += rr(x - 9, base - hh, 18, hh, 9, '#4f9e63') + `<path d="M${x} ${base - hh + 4} v${hh - 6}" stroke="#2f7d48" stroke-width="1.5"/>`; if (i % 2) t += rr(x + 7, base - hh * 0.6, 16, 8, 4, '#4f9e63') + rr(x + 17, base - hh * 0.6 - 22, 8, 26, 4, '#4f9e63'); }
      }
    } else {
      for (let i = 0; i < w / 36; i++) {
        const x = 16 + i * 34 + R() * 10, base = d * 0.6, hh = 70 + R() * 70, rot = (R() - 0.5) * 50;
        t += `<path d="M${x} ${base} q ${rot / 4} ${-hh / 2} ${rot / 3} ${-hh}" stroke="#2f7d48" stroke-width="3" fill="none"/>`;
        t += `<ellipse cx="${x + rot / 3}" cy="${base - hh}" rx="${18 + R() * 10}" ry="${30 + R() * 14}" fill="${['#2f9e55', '#17803a', '#5cb87a'][i % 3]}" transform="rotate(${rot} ${x + rot / 3} ${base - hh})"/>`;
        t += `<path d="M${x + rot / 3} ${base - hh - 24} v48" stroke="#9cd3ad" stroke-width="1.5" transform="rotate(${rot} ${x + rot / 3} ${base - hh})"/>`;
      }
    }
    return { w, d, H, A, svg: t };
  },
  palm({ size = 1 } = {}) { const w = 140 * size, d = 50 * size, H = 10, A = 250 * size, cx = w / 2; let t = ell(cx, d, 30 * size, 9, 'rgba(19,34,59,.14)') + rr(cx - 8 * size, -A + 60 * size, 16 * size, A - 60 * size + d, 6, '#9a7a4a'); for (let y = -A + 70 * size; y < d; y += 18) t += r(cx - 8 * size, y, 16 * size, 3, '#7a5a2a'); for (let k = 0; k < 8; k++) { const a = -Math.PI + k * Math.PI / 7; t += `<path d="M${cx} ${-A + 60 * size} q ${Math.cos(a) * 50 * size} ${-30 * size} ${Math.cos(a) * 90 * size} ${Math.sin(a) * -40 * size + 20 * size}" stroke="${k % 2 ? '#2f9e55' : '#17803a'}" stroke-width="${9 * size}" fill="none" stroke-linecap="round"/>`; } return { w, d, H, A, svg: t, foot: { x: cx - 14 * size, w: 28 * size } }; },
  potbench({ w = 260, bags = true } = {}) { // greenhouse staging: seed trays, pots, labels, and paper bags over the flowers being crossed
    const d = 60, H = 50, A = 70, R = rng(w * 17);
    let t = shadowUnder(w, d, H) + r(8, d, 8, H, C.woodD) + r(w - 16, d, 8, H, C.woodD) + rr(0, 0, w, d, 4, '#c9a06a') + r(0, d - 6, w, 8, '#a98a5a') + r(6, d + H - 16, w - 12, 6, '#a98a5a');
    let x = 12;
    while (x < w - 50) {
      if (R() > 0.45) { t += rr(x, 18, 46, 22, 2, '#2c3a52') + [0, 1, 2, 3, 4].map((k) => circ(x + 6 + k * 9, 24, 3, '#5cb87a')).join(''); x += 54; }
      else { t += `<path d="M${x} 22 h22 l-3 20 h-16 z" fill="${C.pot}"/>` + `<path d="M${x + 11} 22 q -4 -22 4 -40" stroke="${C.leafD}" stroke-width="2" fill="none"/>` + circ(x + 15, -18, 5, ['#7b3fa8', '#c8102e', '#ffffff'][Math.floor(R() * 3)]); if (bags && R() > 0.4) t += `<path d="M${x + 6} -8 h18 l-3 -26 h-12 z" fill="#efe3cc" stroke="#c9b48c"/>`; t += rr(x + 2, 26, 8, 12, 1, '#ffffff'); x += 30; }
    }
    return { w, d, H, A, svg: t };
  },
  shed({ w = 200, col = '#6b8f5e' } = {}) { const d = 70, H = 110, A = 46; return { w, d, H, A, svg: shadowUnder(w, d, H) + `<path d="M-8 ${d} L${w / 2} ${-40} L${w + 8} ${d} z" fill="#7a4a2e"/>` + r(0, d, w, H, col) + [0, 1, 2, 3, 4, 5, 6].map((k) => r(k * w / 7, d, 2, H, shade(col, -0.2))).join('') + r(w * 0.6, d + 30, 50, H - 30, shade(col, -0.25)) + rr(w * 0.12, d + 22, 50, 34, 2, '#cfeaff', `stroke="${shade(col, -0.3)}" stroke-width="4"`) }; },
  wheelbarrow() { const w = 90, d = 36, H = 26, A = 10; return { w, d, H, A, solid: false, svg: `<path d="M8 4 h60 l-10 ${d} h-40 z" fill="#2f6f9e"/>` + `<path d="M16 6 q 24 -8 46 0" fill="#7a5a3a"/>` + circ(70, d + 12, 12, '#2c3a52') + circ(70, d + 12, 4, '#9cb0c6') + `<path d="M8 4 l-8 -8 M22 ${d} l-4 ${H}" stroke="#5f7590" stroke-width="4" stroke-linecap="round"/>` }; },
  platform({ w = 260, d = 150 } = {}) { // a raised wooden viewing platform, reached by a ramp, with a rail
    const H = 56, A = 40;
    let t = shadowUnder(w, d, H) + rr(0, 0, w, d + H, 8, '#8f6730') + rr(0, 0, w, d, 8, '#c9a06a');
    for (let x = 12; x < w; x += 18) t += r(x, 4, 3, d - 8, '#b98a4a');
    t += `<path d="M6 -26 H${w - 6} M6 -26 V${d - 4} M${w - 6} -26 V${d - 4} M6 -10 H${w - 6}" stroke="#5f7590" stroke-width="4" fill="none"/>`;
    return { w, d, H, A, svg: t };
  },
  sundial() { const w = 34, d = 22, H = 46, A = 6; return { w, d, H, A, svg: shadowUnder(w, d, H) + r(9, d - 2, 16, H, '#cfc6b4') + r(7, d + H - 8, 20, 8, '#b9ad96') + ell(17, d - 2, 16, 7, '#e3dccb', 'stroke="#b9ad96" stroke-width="2"') + `<path d="M17 ${d - 2} l8 -12 v12 z" fill="#8a7a5a"/>` }; },
  sightscreen() { const w = 220, d = 26, H = 120, A = 0; return { w, d, H, A, svg: shadowUnder(w, d, H) + rr(0, 0, w, d + H, 4, '#e8edf2') + rr(0, 0, w, d, 4, '#ffffff') + r(10, d + H - 10, 30, 10, '#2c3a52') + r(w - 40, d + H - 10, 30, 10, '#2c3a52') }; },
  drinks() { // a folding table at the boundary: water, squash, cups, and a tub of salty snacks
    const w = 140, d = 52, H = 42, A = 48;
    return { w, d, H, A, svg: shadowUnder(w, d, H) + r(10, d, 5, H, '#7d93ab') + r(w - 15, d, 5, H, '#7d93ab') + rr(0, 0, w, d, 4, '#ffffff', 'stroke="#d3dfeb"') + r(0, d - 4, w, 6, '#d3dfeb') +
      rr(10, -30, 24, 40, 4, '#bfe3f7', 'stroke="#8fb9d6"') + rr(14, -36, 16, 8, 2, '#2f6f9e') + rr(40, -24, 22, 34, 4, '#ffb547', 'stroke="#d99a2b"') + rr(44, -30, 14, 7, 2, '#c8102e') +
      [0, 1, 2].map((k) => `<path d="M${70 + k * 14} 6 h10 l-2 14 h-6 z" fill="#ffffff" stroke="#b9c6d6"/>`).join('') + rr(110, 0, 24, 18, 3, '#e08a00') + boxText('SALT', [110, 2, 134, 16], { size: 7, min: 5, pad: 2 }) };
  },
  kitbag() { const w = 110, d = 34, H = 26, A = 40; return { w, d, H, A, solid: false, svg: shadowUnder(w, d, H) + rr(0, 0, w, d + H, 12, '#1f3b63') + r(10, d - 2, w - 20, 4, '#65c9ff') + `<path d="M20 4 L58 -36 M34 4 L70 -34" stroke="#e6d3ad" stroke-width="7" stroke-linecap="round"/>` + `<path d="M58 -36 L66 -44 M70 -34 L78 -42" stroke="#2c3a52" stroke-width="4" stroke-linecap="round"/>` }; },
  longtable({ w = 600 } = {}) { // a dining-hall table with a bench each side
    const d = 96, H = 34, A = 22;
    let t = shadowUnder(w, d, H) + rr(0, -6, w, 14, 3, C.woodF) + rr(0, d - 8, w, 14 + H - 6, 3, C.woodF) + rr(10, 14, w - 20, d - 28, 4, C.wood) + r(10, d - 18, w - 20, 6, C.woodF);
    for (let x = 30; x < w - 30; x += 60) t += ell(x, 30, 10, 6, '#ffffff', 'stroke="#d3dfeb"') + ell(x + 26, 58, 10, 6, '#ffffff', 'stroke="#d3dfeb"') + r(x + 12, 40, 3, 10, '#9cb0c6');
    return { w, d, H, A, svg: t };
  },
  readtable({ w = 260 } = {}) { // a library table with green lamps and open books
    const d = 76, H = 36, A = 50;
    let t = shadowUnder(w, d, H) + rr(8, d, 10, H, 2, C.woodD) + rr(w - 18, d, 10, H, 2, C.woodD) + rr(0, 0, w, d, 5, '#8a5a32') + r(0, d - 8, w, 10, '#6e4524');
    for (let x = 30; x < w - 40; x += 110) t += r(x + 18, -24, 3, 40, '#c9a06a') + `<path d="M${x + 4} -26 h34 l-6 -14 h-22 z" fill="#17803a"/>` + `<path d="M${x + 44} 30 l26 -4 l26 4 v14 l-26 -4 l-26 4 z" fill="#ffffff" stroke="#d3dfeb"/>`;
    return { w, d, H, A, svg: t };
  },
  dresser({ w = 160, label = '' } = {}) { // a document case on legs: an archive box and papers under glass
    const d = 56, H = 70, A = 30;
    let t = shadowUnder(w, d, H) + r(8, d + 20, 8, H - 20, C.woodD) + r(w - 16, d + 20, 8, H - 20, C.woodD) + rr(0, 0, w, d + 20, 4, C.woodF) + rr(0, 0, w, d, 4, C.wood) +
      `<g transform="rotate(-4 ${w / 2} ${d / 2})">${r(w / 2 - 44, 10, 40, 30, '#f6efdc', 'stroke="#c9b48c"')}${r(w / 2 + 4, 10, 40, 30, '#f6efdc', 'stroke="#c9b48c"')}${[0, 1, 2, 3].map((k) => r(w / 2 - 40, 16 + k * 6, 32, 2, '#9a8a6a') + r(w / 2 + 8, 16 + k * 6, 32, 2, '#9a8a6a')).join('')}</g>` +
      rr(2, -20, w - 4, d + 20, 6, 'rgba(207,234,249,.32)', 'stroke="#9fc2d8" stroke-width="2"');
    if (label) t += rr(w / 2 - 54, d + 2, 108, 16, 3, '#13223b') + boxText(label, [w / 2 - 54, d + 2, w / 2 + 54, d + 18], { size: 9, min: 6, pad: 4 });
    return { w, d, H, A, svg: t };
  }
};

/* Plants for the garden beds, drawn standing in a bed at (x, y): leaves first, then flowers. */
const PLANT = {
  mixed(x, y, R, i) { const c = ['#e08a00', '#c8102e', '#ffffff', '#7b3fa8', '#f2c94c', '#f4a6c8'][Math.floor(R() * 6)]; return ell(x, y - 8, 12, 8, C.leaf) + `<path d="M${x} ${y - 8} v-34" stroke="${C.leafD}" stroke-width="2"/>` + circ(x, y - 44, 6, c) + circ(x - 7, y - 32, 5, c) + circ(x + 7, y - 30, 4, c); },
  hoary(x, y) { return PLANT.stock(x, y, true); },
  smooth(x, y) { return PLANT.stock(x, y, false); },
  stock(x, y, hairy) { // a stock: hoary (grey-green, downy leaves) or glabrous (smooth, bright green), with purple flowers
    const leaf = hairy ? '#a9b8a3' : '#3f9e55';
    let t = ell(x - 8, y - 6, 9, 5, leaf) + ell(x + 8, y - 8, 9, 5, leaf) + ell(x, y - 14, 7, 6, leaf) + `<path d="M${x} ${y - 14} v-30" stroke="${C.leafD}" stroke-width="2.5"/>`;
    if (hairy) t += [[-10, -7], [-5, -4], [6, -9], [10, -6], [0, -16]].map(([dx, dy]) => circ(x + dx, y + dy, 1.2, '#ffffff')).join('');
    return t + [0, 1, 2, 3].map((k) => circ(x + (k % 2 ? 4 : -4), y - 26 - k * 6, 4, '#7b3fa8')).join('');
  },
  stocks(x, y, R, i) { return PLANT.stock(x, y, i % 4 !== 3); },   // a family of stocks: about three hoary to one glabrous
  biscutella(x, y, R, i) { const hairy = i % 4 !== 1, leaf = hairy ? '#a9b8a3' : '#3f9e55'; return ell(x, y - 6, 12, 6, leaf) + `<path d="M${x} ${y - 6} v-30" stroke="${C.leafD}" stroke-width="2"/>` + [[-5, -36], [3, -40], [6, -32], [-2, -30]].map(([dx, dy]) => circ(x + dx, y + dy, 3, '#f2c94c')).join(''); },
  snapdragons(x, y, R, i) { // snapdragons: most flowers two-lipped, a few round and symmetrical (peloric)
    const peloric = i % 4 === 2, c = ['#e0457b', '#c8102e', '#f4a6c8'][i % 3];
    let t = ell(x - 6, y - 6, 7, 4, C.leaf) + ell(x + 6, y - 8, 7, 4, C.leaf) + `<path d="M${x} ${y - 6} v-46" stroke="${C.leafD}" stroke-width="2.5"/>`;
    for (let k = 0; k < 4; k++) t += peloric ? circ(x, y - 20 - k * 9, 5, c) + circ(x, y - 20 - k * 9, 2, '#f2c94c') : `<path d="M${x} ${y - 16 - k * 9} q 9 -2 7 -8 q -6 -1 -7 4 q -1 -5 -7 -4 q -2 6 7 8 z" fill="${c}"/>`;
    return t;
  },
  roses(x, y, R) { let t = ell(x, y - 14, 16, 14, '#2f7d48'); for (let k = 0; k < 5; k++) t += circ(x - 10 + R() * 20, y - 26 + R() * 18, 5, '#ffffff', 'stroke="#e6e9ee"'); return t; },
  foxgloves(x, y) { let t = ell(x, y - 6, 11, 6, C.leaf) + `<path d="M${x} ${y - 6} v-58" stroke="${C.leafD}" stroke-width="2.5"/>`; for (let k = 0; k < 6; k++) t += ell(x + (k % 2 ? 4 : -4), y - 22 - k * 7, 4, 5, '#ffffff', 'stroke="#d3dfeb"'); return t; },
  alpine(x, y, R) { const c = ['#9b5fc8', '#f2c94c', '#ffffff', '#c8102e'][Math.floor(R() * 4)]; return ell(x, y - 6, 13, 7, '#5cb87a') + [-6, 0, 6].map((dx) => circ(x + dx, y - 10 - Math.abs(dx) * 0.3, 3, c)).join(''); },
  rosesfox(x, y, R, i) { return i % 2 ? PLANT.foxgloves(x, y) : PLANT.roses(x, y, R); },   // white roses, with white foxgloves among them in June
  family(x, y, R, i) { return (i % 3 === 0 ? PLANT.alpine(x, y, R) : PLANT.mixed(x, y, R, i)) + (i % 4 === 0 ? r(x + 10, y - 10, 2, 12, '#5f7590') + r(x + 6, y - 16, 12, 7, '#13223b') : ''); }
};

/** Return a furniture sprite description, filled in from its type. */
export function furniture(item) {
  const f = FURN[item.t];
  if (!f) throw new Error('Unknown furniture ' + item.t);
  const out = f(item);
  return Object.assign({ A: 0, solid: true }, out);
}

/* ---------- the room itself: floor, walls, windows and the things hung on the back wall ---------- */
const FLOORS = {
  lino(w, h, f) { let s = r(0, 0, w, h, f.a); for (let y = 0; y < h; y += 80) for (let x = ((y / 80) % 2) * 40; x < w; x += 80) s += r(x, y, 40, 40, f.b, 'opacity=".55"'); return s; },
  tiles(w, h, f) { let s = r(0, 0, w, h, f.a); for (let x = 0; x < w; x += 60) s += r(x, 0, 1.5, h, f.b); for (let y = 0; y < h; y += 60) s += r(0, y, w, 1.5, f.b); return s; },
  wood(w, h, f) { const R = rng(w + h); let s = r(0, 0, w, h, f.a); for (let y = 0; y < h; y += 28) { s += r(0, y, w, 1.5, f.b); let x = -R() * 160; while (x < w) { s += r(x, y, 1.5, 28, f.b); x += 140 + R() * 80; } } return s; },
  carpet(w, h, f) { let s = r(0, 0, w, h, f.a); for (let y = 12; y < h; y += 24) for (let x = 12 + ((y / 24) % 2) * 12; x < w; x += 24) s += circ(x, y, 1.6, f.b); return s; },
  paving(w, h, f) { const R = rng(w * 3 + h); let s = r(0, 0, w, h, f.a); for (let y = 0; y < h; y += 50) { s += r(0, y, w, 2, f.b); for (let x = (y / 50) % 2 * 35; x < w; x += 70) s += r(x, y, 2, 50, f.b); } for (let i = 0; i < 40; i++) s += r(R() * w, R() * h, 70, 50, f.c || f.b, 'opacity=".25"'); return s; },
  grass(w, h, f) { const R = rng(w * 7 + h); let s = r(0, 0, w, h, f.a); for (let i = 0; i < (w * h) / 2600; i++) { const x = R() * w, y = R() * h; s += `<path d="M${x} ${y} l3 -9 l3 9 M${x + 5} ${y} l3 -7 l2 7" stroke="${f.b}" stroke-width="2" fill="none"/>`; } return s; }
};

const WALL_ITEMS = {
  window(it, wallH) {
    const w = it.w || 180, y = 26, hh = wallH - 60;
    return rr(it.x - 6, y - 6, w + 12, hh + 16, 4, '#ffffff') + r(it.x, y, w, hh, '#cfeaff') +
      `<path d="M${it.x} ${y + hh - 16} q ${w * 0.18} -22 ${w * 0.35} -6 q ${w * 0.2} -26 ${w * 0.4} -4 q ${w * 0.12} -10 ${w * 0.25} 2 V ${y + hh} H ${it.x} Z" fill="#b6d6ec"/>` +
      ell(it.x + w * 0.3, y + 20, 22, 7, '#ffffff', 'opacity=".9"') + r(it.x + w / 2 - 2, y, 4, hh, '#ffffff') + r(it.x, y + hh / 2 - 2, w, 4, '#ffffff') + r(it.x - 10, y + hh + 6, w + 20, 6, '#e6edf5');
  },
  door(it, wallH) {
    const w = it.w || 90, top = wallH - 128;
    return r(it.x - 8, top - 8, w + 16, 136, '#c3cfdc') + r(it.x, top, w, 128, it.col || '#7d93ab') + r(it.x + w / 2 - 1, top, 2, 128, shade(it.col || '#7d93ab', -0.2)) +
      rr(it.x + 12, top + 18, w / 2 - 22, 34, 3, '#cfeaff') + rr(it.x + w / 2 + 10, top + 18, w / 2 - 22, 34, 3, '#cfeaff') + r(it.x + w / 2 - 10, top + 70, 6, 16, '#e8eef4') + r(it.x + w / 2 + 4, top + 70, 6, 16, '#e8eef4') +
      (it.label ? (() => { const bw = Math.max(w + 20, boxWidthFor(it.label, 11, 8)), bx = it.x + w / 2 - bw / 2; return rr(bx, top - 34, bw, 22, 4, C.ink) + boxText(it.label, [bx, top - 34, bx + bw, top - 12], { size: 11, min: 9, pad: 8 }); })() : '');
  },
  poster(it, wallH) {
    const w = it.w || 70, hh = it.h || 90, y = it.y || 30, x = it.x;
    const title = it.title ? wrapText(it.title, 9, w - 10) : null, more = title && title.lines.length > 1 ? 11 : 0;
    let s = rr(x, y, w, hh + more, 3, '#ffffff', 'stroke="#d3dfeb" stroke-width="2"');
    const k = it.kind || 'helix';
    if (k === 'helix') s += helixSvg(x + w / 2, y + 9, y + (it.title ? 70 : 84), 16, { turns: 1, rungs: it.title ? 8 : 9, strand: 2.2, rung: 2.4, balls: 2.2 });
    else if (k === 'cell') { const cy = y + (title ? hh / 2 - 6 : hh / 2), ry = hh * (title ? 0.3 : 0.36); s += ell(x + w / 2, cy, w * 0.38, ry, '#e2f3e7', 'stroke="#17803a" stroke-width="2"') + circ(x + w / 2, cy, 11, '#9cd3ad'); }
    else if (k === 'codons') { for (let i = 0; i < 4; i++) s += `<path d="M${x + w / 2} ${y + hh / 2} L ${x + w / 2 + 26 * Math.cos(i * Math.PI / 2)} ${y + hh / 2 + 26 * Math.sin(i * Math.PI / 2)} A 26 26 0 0 1 ${x + w / 2 + 26 * Math.cos((i + 1) * Math.PI / 2)} ${y + hh / 2 + 26 * Math.sin((i + 1) * Math.PI / 2)} Z" fill="${BASES[i]}"/>`; s += circ(x + w / 2, y + hh / 2, 10, '#fff'); }
    else if (k === 'chart') s += `<path d="M${x + 10} ${y + hh - 14} H ${x + w - 8} M${x + 10} ${y + hh - 14} V ${y + 12}" stroke="${C.ink}" stroke-width="2"/><path d="M${x + 12} ${y + hh - 18} Q ${x + w / 2} ${y + hh - 22} ${x + w - 12} ${y + 16}" fill="none" stroke="${C.red}" stroke-width="3"/>`;
    else if (k === 'family') s += `<path d="M${x + 20} ${y + 24} h30 M${x + 35} ${y + 24} v20 M${x + 22} ${y + 44} h26 M${x + 22} ${y + 44} v12 M${x + 48} ${y + 44} v12" stroke="${C.ink}" stroke-width="2"/>` + r(x + 13, y + 17, 14, 14, '#fff', `stroke="${C.ink}" stroke-width="2"`) + circ(x + 50, y + 24, 7, '#fff', `stroke="${C.ink}" stroke-width="2"`) + r(x + 15, y + 56, 14, 14, C.ink) + circ(x + 48, y + 63, 7, '#fff', `stroke="${C.ink}" stroke-width="2"`) + circ(x + 48, y + 63, 2.5, C.ink);
    else if (k === 'table') { for (let i = 0; i < 5; i++) s += r(x + 8, y + 14 + i * 13, w - 16, 3, i ? '#b9c6d6' : C.link); }
    else if (k === 'hands') ['WASH', 'YOUR', 'HANDS'].forEach((wd, i) => { s += boxText(wd, [x, y + 12 + i * 16, x + w, y + 30 + i * 16], { size: 12, min: 8, fill: C.Cb, align: 'start', pad: 8, baseline: y + 26 + i * 16 }); });
    else if (k === 'xray') { for (let i = -4; i <= 4; i++) { if (!i) continue; const yy = y + hh / 2 - 6 + i * 7, dx = Math.abs(i) * 4.2; s += ell(x + w / 2 - dx, yy, 2.4, 1.6, '#13223b') + ell(x + w / 2 + dx, yy, 2.4, 1.6, '#13223b'); } s += ell(x + w / 2, y + 10, 8, 2, '#13223b') + ell(x + w / 2, y + hh - 22, 8, 2, '#13223b'); }
    else if (k === 'peas') { s += circ(x + 22, y + 26, 8, '#7b3fa8') + circ(x + 30, y + 20, 7, '#9b5fc8') + `<path d="M${x + 26} ${y + 34} q 2 16 -4 30" stroke="${C.leafD}" stroke-width="2" fill="none"/>` + ell(x + 50, y + 30, 8, 4, '#f1d27a') + circ(x + 50, y + 48, 4.5, '#f1d27a'); }
    else if (k === 'punnett') { const gx = x + w / 2 - 22, gy = y + 16; s += r(gx, gy, 44, 44, '#fff', `stroke="${C.ink}" stroke-width="2"`) + `<path d="M${gx + 22} ${gy} v44 M${gx} ${gy + 22} h44" stroke="${C.ink}" stroke-width="2"/>` + r(gx + 3, gy + 3, 16, 16, C.Cb, 'opacity=".55"') + r(gx + 25, gy + 3, 16, 16, C.Cb, 'opacity=".55"') + r(gx + 3, gy + 25, 16, 16, C.Cb, 'opacity=".55"') + r(gx + 25, gy + 25, 16, 16, C.T, 'opacity=".55"'); }
    else if (k === 'atom') { s += `<g fill="none" stroke="${C.Cb}" stroke-width="2"><ellipse cx="${x + w / 2}" cy="${y + hh / 2 - 4}" rx="24" ry="9"/><ellipse cx="${x + w / 2}" cy="${y + hh / 2 - 4}" rx="24" ry="9" transform="rotate(60 ${x + w / 2} ${y + hh / 2 - 4})"/><ellipse cx="${x + w / 2}" cy="${y + hh / 2 - 4}" rx="24" ry="9" transform="rotate(-60 ${x + w / 2} ${y + hh / 2 - 4})"/></g>` + circ(x + w / 2, y + hh / 2 - 4, 4, C.red); }
    else if (k === 'molecule') s += `<path d="M${x + 16} ${y + 60} l14 -10 l14 8 l14 -12" stroke="${C.ink}" stroke-width="3" fill="none"/>` + circ(x + 16, y + 60, 6, C.red) + circ(x + 30, y + 50, 6, C.ink3) + circ(x + 44, y + 58, 6, C.Cb) + circ(x + 58, y + 46, 6, C.ink3);
    if (title) title.lines.forEach((l, i) => { s += boxText(l, [x, y + hh - 16 + i * 11, x + w, y + hh - 3 + i * 11], { size: title.size, min: 6, fill: C.ink2, align: 'start', pad: 5, baseline: y + hh - 6 + i * 11 }); });
    return s;
  },
  board(it) {
    const w = it.w || 220, hh = it.h || 96, y = it.y || 24;
    let s = rr(it.x - 5, y - 5, w + 10, hh + 10, 4, C.steelD) + r(it.x, y, w, hh, '#ffffff');
    (it.lines || []).forEach((l, i) => { s += boxText(l.replace(/^ +/, (m) => '\u00a0'.repeat(m.length)), [it.x, y + 8 + i * 19, it.x + w - (it.helix ? 50 : 0), y + 27 + i * 19], { size: 14, min: 9, fill: [C.Cb, C.red, C.A, C.ink][i % 4], align: 'start', pad: 12, weight: 600, baseline: y + 22 + i * 19 }); });
    if (it.helix) s += helixSvg(it.x + w - 40, y + 10, y + 86, 14, { turns: 0.9, rungs: 7, strand: 2, rung: 2 });
    return s + r(it.x + 10, y + hh + 2, w - 20, 5, '#b9c6d6');
  },
  notice(it) {
    const w = it.w || 120, hh = 80, y = 34, R = rng(it.x);
    let s = rr(it.x, y, w, hh, 3, '#d9b98a', 'stroke="#b08d5c" stroke-width="3"');
    for (let i = 0; i < 5; i++) s += `<rect x="${it.x + 8 + (i % 3) * (w / 3 - 2)}" y="${y + 8 + Math.floor(i / 3) * 34}" width="${w / 3 - 12}" height="28" fill="${['#ffffff', '#fff3d6', '#dcf2ff', '#e2f3e7', '#eee8fb'][i]}" transform="rotate(${(R() - 0.5) * 8} ${it.x + 20} ${y + 20})"/>` + circ(it.x + 20 + (i % 3) * (w / 3 - 2), y + 11 + Math.floor(i / 3) * 34, 2.5, C.red);
    return s;
  },
  clock(it) { const y = it.y || 40; return circ(it.x, y, 18, '#ffffff', `stroke="${C.ink}" stroke-width="3"`) + `<path d="M${it.x} ${y} V ${y - 11} M${it.x} ${y} L ${it.x + 8} ${y + 4}" stroke="${C.ink}" stroke-width="2.5" stroke-linecap="round"/>`; },
  screen(it, wallH) {
    const w = it.w || 300, hh = it.h || wallH - 40, y = it.y || 14;
    let s = rr(it.x - 4, y - 4, w + 8, hh + 8, 4, '#2c3a52') + r(it.x, y, w, hh, it.bg || '#ffffff');
    if (it.content === 'epidemic') s += `<path d="M${it.x + 20} ${y + hh - 16} H ${it.x + w - 14} M${it.x + 20} ${y + hh - 16} V ${y + 14}" stroke="${C.ink}" stroke-width="2"/><path d="M${it.x + 22} ${y + hh - 18} C ${it.x + w * 0.3} ${y + hh - 20} ${it.x + w * 0.4} ${y + 16} ${it.x + w * 0.55} ${y + 18} S ${it.x + w * 0.8} ${y + hh - 20} ${it.x + w - 16} ${y + hh - 18}" fill="none" stroke="${C.red}" stroke-width="4"/>`;
    if (it.content === 'zoom') { [[0.12, 30, C.ink3], [0.32, 22, C.A], [0.52, 16, C.Cb], [0.72, 10, C.G]].forEach(([f, rad, c]) => { s += circ(it.x + w * f, y + hh / 2 + 4, rad, 'none', `stroke="${c}" stroke-width="3"`); }); s += boxText('From body to base pair', [it.x, y + hh - 24, it.x + w, y + hh], { size: 13, min: 9, fill: C.ink, align: 'start', pad: 14, baseline: y + hh - 8 }); }
    if (it.content === 'genome') { for (let i = 0; i < 18; i++) s += r(it.x + 14 + i * ((w - 28) / 18), y + (it.title ? 32 : 20) + (i % 5) * (it.title ? 10 : 12), (w - 28) / 18 - 3, 8, BASES[i % 4]); s += r(it.x + 14, y + hh - 22, w - 28, 6, '#9fb4cc'); }
    if (it.content === 'protein') { const py = y + hh / 2 + (it.title ? 12 : 0); s += `<path d="M${it.x + 30} ${py} c 20 -40 40 40 60 0 s 40 -40 60 0 s 40 40 60 0" fill="none" stroke="#7d93ab" stroke-width="10" stroke-linecap="round"/>` + circ(it.x + w * 0.6, py - 6, 12, C.G); }
    if (it.content === 'histology') { // a slide of liver on the projector: pink cells, purple nuclei, and a vein
      const R = rng(it.x * 3 + 7), top = y + (it.title ? 30 : 8), bottom = y + hh - 8;
      s += r(it.x + 6, top, w - 12, bottom - top, '#f7d6e0');
      for (let i = 0; i < Math.round(w * 0.22); i++) { const px = it.x + 12 + R() * (w - 24), py = top + 5 + R() * (bottom - top - 10); s += circ(px, py, 1.8 + R() * 1.8, R() > 0.25 ? '#7a3f9a' : '#a56bc8', 'opacity=".85"'); }
      s += ell(it.x + w * 0.64, (top + bottom) / 2, 18, 12, '#fff7fa', 'stroke="#e6a6bb" stroke-width="3"');
    }
    if (it.content === 'chart') { // a falling bar chart, as on a teaching slide
      const n = 6, bw = (w - 48) / n;
      [0.8, 0.55, 0.4, 0.28, 0.18, 0.1].forEach((f, i) => { const bh = f * (hh - 46); s += r(it.x + 26 + i * bw, y + hh - 16 - bh, bw - 10, bh, [C.Cb, C.A, C.G, C.red, C.violet, C.ink3][i]); });
      s += `<path d="M${it.x + 18} ${y + hh - 15} H ${it.x + w - 16}" stroke="${C.ink}" stroke-width="2"/>`;
    }
    if (it.title) s += boxText(it.title, [it.x, y, it.x + w, y + 26], { size: 13, min: 9, fill: C.ink, align: 'start', pad: 12, baseline: y + 20 });
    return s;
  },
  plaque(it) { // a round plaque on the wall, its words fitted inside
    const rad = it.r || 40, cx = it.x + rad, cy = (it.y || 22) + rad, col = it.col || '#1f4f8f';
    let t = circ(cx, cy + 2, rad, 'rgba(19,34,59,.18)') + circ(cx, cy, rad, col) + circ(cx, cy, rad - 4, 'none', 'stroke="#ffffff" stroke-width="1.5" opacity=".7"');
    const lines = it.lines || [], lh = 11, top = cy - (lines.length * lh) / 2;
    lines.forEach((l, i) => { const half = Math.sqrt(Math.max(0, (rad - 8) ** 2 - (top + i * lh + lh / 2 - cy) ** 2)); t += boxText(l, [cx - half, top + i * lh, cx + half, top + (i + 1) * lh], { size: i === 0 ? 10 : 8.5, min: 6, pad: 1, weight: i === 0 ? 800 : 600 }); });
    return t;
  },
  banner(it) { const w = it.w || 260, y = it.y || 18; return `<path d="M${it.x} ${y} h${w} v30 l-12 8 h-${w - 24} l-12 -8 z" fill="${it.col || C.violet}"/>` + boxText(it.text || '', [it.x, y, it.x + w, y + 30], { size: 15, min: 10, align: 'start', pad: 16, baseline: y + 21 }); },
  sign(it) { // keeps its width if the words fit at 10 px or more, and grows if they don't
    const y = it.y || 30, t = it.text || '', w = Math.max(it.w || 160, Math.min(boxWidthFor(t, 10, 10), boxWidthFor(t, 12, 10)));
    return rr(it.x, y, w, 28, 5, it.col || C.ink) + boxText(t, [it.x, y, it.x + w, y + 28], { size: 12, min: 10, align: 'start', pad: 10, baseline: y + 19 });
  },
  shelfwall(it) { const w = it.w || 160, y = it.y || 40, R = rng(it.x); let s = r(it.x, y + 36, w, 5, C.woodD); let x = it.x + 6; while (x < it.x + w - 12) { const bw = 6 + R() * 6, bh = 18 + R() * 14; s += r(x, y + 36 - bh, bw, bh, [C.A, C.Cb, C.G, C.T, C.violet, '#44546f'][Math.floor(R() * 6)]); x += bw + 1.5; } return s; },
  chapel(it, wallH) { // a long late-Gothic chapel across the river: tall windows, buttresses, four corner turrets
    const w = it.w || 560, x = it.x, base = wallH - 16, top = 60, col = it.col || '#e8dcc4', dark = shade(col, -0.18);
    let t = r(x, top, w, base - top, col) + r(x, top - 10, w, 12, dark);
    const n = Math.max(4, Math.round(w / 70));
    for (let i = 0; i < n; i++) { const wx = x + 26 + i * ((w - 52) / n); t += `<path d="M${wx + 8} ${base - 14} V ${top + 34} q 14 -22 28 0 V ${base - 14} Z" fill="#9fc2d8" stroke="${dark}" stroke-width="2"/>` + r(wx + 21, top + 24, 2, base - top - 38, dark); }
    for (let i = 0; i <= n; i++) t += r(x + 18 + i * ((w - 52) / n), top - 6, 8, base - top + 6, dark);
    for (const tx of [x - 6, x + w - 18]) t += r(tx, top - 40, 24, base - top + 40, shade(col, -0.08)) + `<path d="M${tx} ${top - 40} l12 -26 l12 26 Z" fill="${dark}"/>` + r(tx + 9, top - 20, 6, 16, '#9fc2d8');
    return t;
  },
  panes(it, wallH) { // the inside of a glasshouse wall: teak glazing bars, sky and leaves beyond
    const w = it.w || 1000, x0 = it.x, R = rng(x0 + w * 3);
    let t = r(x0, 0, w, wallH, '#dff1f6');
    for (let x = x0 + 10; x < x0 + w; x += 40 + R() * 30) t += ell(x, wallH - 40 - R() * 60, 26 + R() * 20, 40 + R() * 30, ['#9cd3ad', '#7fc495', '#b6dfc0'][Math.floor(R() * 3)], 'opacity=".6"');
    for (let x = x0; x <= x0 + w; x += 36) t += r(x, 0, 3, wallH, '#8a5a32');
    for (const y of [40, wallH * 0.55]) t += r(x0, y, w, 4, '#8a5a32');
    return t + r(x0, wallH - 24, w, 24, '#b07a4a');
  },
  treeline(it, wallH) { // trees along the far edge of an outdoor scene
    const w = it.w || 600, R = rng(it.x * 3 + w);
    let t = '';
    for (let x = it.x; x < it.x + w; x += 46 + R() * 30) { const rad = 34 + R() * 30, y = wallH - 30 - R() * 40; t += circ(x, y, rad, ['#3f8f56', '#5aa86c', '#2f7d48', '#4f9e63'][Math.floor(R() * 4)]); }
    return t + r(it.x, wallH - 40, w, 40, '#4f9e63');
  },
  glasshouse(it, wallH) { // a long glasshouse range: teak frames and glass, plants showing through, a taller house in the middle
    const w = it.w || 1400, x0 = it.x, base = wallH - 10, top = 70, R = rng(x0 + w);
    const teak = '#8a5a32', glass = '#cfe9f2';
    let t = r(x0, base - 22, w, 22, '#b07a4a');   // the low wall the glass stands on
    t += `<path d="M${x0} ${top + 40} L${x0 + w} ${top + 40} L${x0 + w} ${base - 22} L${x0} ${base - 22} Z" fill="${glass}"/>`;
    for (let x = x0 + 12; x < x0 + w - 12; x += 34 + R() * 20) { const hh = 40 + R() * 70; t += ell(x, base - 22 - hh / 2, 16 + R() * 14, hh / 2, ['#5cb87a', '#2f9e55', '#3f8f56'][Math.floor(R() * 3)], 'opacity=".75"'); }
    for (let x = x0; x <= x0 + w; x += 28) t += r(x, top + 40, 3, base - 22 - top - 40, teak);
    t += r(x0, top + 40, w, 4, teak) + r(x0, (top + 40 + base - 22) / 2, w, 3, teak);
    t += `<path d="M${x0 - 6} ${top + 42} L${x0 + 30} ${top + 18} H${x0 + w - 30} L${x0 + w + 6} ${top + 42} Z" fill="${glass}" stroke="${teak}" stroke-width="4"/>`;
    const cx = x0 + w / 2, cw = Math.min(260, w * 0.22);   // the taller central house
    t += r(cx - cw / 2, top - 10, cw, base - 22 - top + 10, glass) + `<path d="M${cx - cw / 2 - 8} ${top - 8} L${cx} ${top - 60} L${cx + cw / 2 + 8} ${top - 8} Z" fill="${glass}" stroke="${teak}" stroke-width="4"/>`;
    for (let x = cx - cw / 2; x <= cx + cw / 2; x += 26) t += r(x, top - 10, 3, base - 22 - top + 10, teak);
    t += r(cx - cw / 2, top - 10, cw, 4, teak) + ell(cx, top + 40, cw * 0.36, 50, '#2f9e55', 'opacity=".7"');
    return t;
  },
  gatehouse(it, wallH) { // a red-brick gateway in the "Queen Anne" style, with an arch and open iron gates
    const w = it.w || 300, x0 = it.x, col = it.col || '#c9775c', trim = '#f4efe6', base = wallH;
    let t = r(x0, 20, w, base - 20, col) + `<path d="M${x0 - 6} 24 h${w + 12} v-10 h-${w + 12} z" fill="${trim}"/>`;
    t += `<path d="M${x0 + w / 2 - 50} 14 h100 v-14 h-16 v-10 h-68 v10 h-16 z" fill="${col}"/>`;   // a little gable on top
    for (const k of [0, 1]) t += r(x0 + 20 + k * (w - 70), 50, 30, 48, '#cfeaff', `stroke="${trim}" stroke-width="4"`) + r(x0 + 33 + k * (w - 70), 50, 3, 48, trim);
    const ax = x0 + w / 2, aw = 96, at = 70;
    t += `<path d="M${ax - aw / 2 - 8} ${base} V${at + 40} a${aw / 2 + 8} ${aw / 2 + 8} 0 0 1 ${aw + 16} 0 V${base} Z" fill="${trim}"/>` + `<path d="M${ax - aw / 2} ${base} V${at + 44} a${aw / 2} ${aw / 2} 0 0 1 ${aw} 0 V${base} Z" fill="#b6d6ec"/>`;
    t += `<path d="M${ax - aw / 2} ${base} V${at + 44} a${aw / 2} ${aw / 2} 0 0 1 ${aw} 0 V${base} Z" fill="#cfe6c4" opacity=".7"/>`;   // the garden, seen through the arch
    for (const k of [-1, 1]) { const gx = ax + k * (aw / 2 - 2); t += `<path d="M${gx} ${base} V${at + 70} q ${-k * 18} -10 ${-k * 30} 6 V${base}" fill="none" stroke="#2c3a52" stroke-width="3"/>` + circ(gx - k * 15, at + 92, 7, 'none', 'stroke="#2c3a52" stroke-width="2.5"') + circ(gx - k * 15, at + 92, 2.5, '#e08a00'); }
    return t;
  },
  vault(it, wallH, room) { // a barrel-vaulted ceiling: a painted arch with panels, as in a college library or hall
    const W = room.w, col = it.col || '#3d6fb5';
    let t = `<path d="M0 0 H${W} V${wallH * 0.42} Q ${W / 2} ${-wallH * 0.1} 0 ${wallH * 0.42} Z" fill="${col}"/>`;
    const n = Math.max(6, Math.round(W / 150));
    for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n, y = wallH * 0.12 + Math.abs(x - W / 2) / (W / 2) * wallH * 0.18; t += rr(x - 26, y - 18, 52, 36, 4, shade(col, 0.25), `stroke="#e8c96a" stroke-width="2"`) + (it.marks ? MARKS[i % MARKS.length](x, y) : circ(x, y, 8, '#e8c96a')); }
    return t + r(0, wallH * 0.42 - 6, W, 6, '#e8c96a');
  },
  bookwall(it, wallH) { // bookcases built into the wall, floor to cornice
    const w = it.w || 300, x0 = it.x, top = it.y || wallH * 0.44, R = rng(x0 * 7 + w);
    let t = r(x0, top, w, wallH - top, '#6e4524');
    for (let y = top + 8; y < wallH - 16; y += 30) { t += r(x0 + 4, y + 26, w - 8, 4, '#4a2e17'); let x = x0 + 8; while (x < x0 + w - 12) { const bw = 5 + R() * 6, bh = 16 + R() * 9; t += r(x, y + 26 - bh, bw, bh, ['#7a2e2e', '#1f3b63', '#2f5d3a', '#8a6a3a', '#44546f', '#a8803f'][Math.floor(R() * 6)]); x += bw + 1; } }
    return t;
  },
  archwindow(it, wallH) { // a tall window with a round top, looking out on a garden
    const w = it.w || 110, x = it.x, top = it.y || 24, hh = wallH - top - 30;
    return `<path d="M${x - 6} ${top + hh + 6} V${top + w / 2} a${w / 2 + 6} ${w / 2 + 6} 0 0 1 ${w + 12} 0 V${top + hh + 6} Z" fill="#ffffff"/>` + `<path d="M${x} ${top + hh} V${top + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V${top + hh} Z" fill="#cfeaff"/>` +
      `<path d="M${x} ${top + hh} V${top + hh - 34} q ${w * 0.3} -26 ${w * 0.6} -8 q ${w * 0.2} -14 ${w * 0.4} -2 V${top + hh} Z" fill="#7fbf7f"/>` + circ(x + w * 0.3, top + hh - 46, 16, '#4f9e63') + r(x + w / 2 - 2, top + 6, 4, hh - 6, '#ffffff') + r(x, top + hh * 0.55, w, 4, '#ffffff') + r(x - 10, top + hh + 6, w + 20, 6, '#e6edf5');
  },
  painting(it) { // a landscape in a gilt frame
    const w = it.w || 120, hh = it.h || 86, y = it.y || 30, x = it.x;
    return rr(x - 6, y - 6, w + 12, hh + 12, 3, '#c9a24a') + r(x, y, w, hh, '#cfe6f5') + `<path d="M${x} ${y + hh} V${y + hh * 0.6} q ${w * 0.25} -${hh * 0.25} ${w * 0.5} -4 q ${w * 0.25} -${hh * 0.2} ${w * 0.5} 6 V${y + hh} Z" fill="#7fae5e"/>` + circ(x + w * 0.75, y + hh * 0.28, 9, '#ffe9a8');
  },
  lift(it, wallH) { // lift doors in a steel frame, a floor number above them, and a call button beside; shorter on a low wall
    const w = it.w || 110, x = it.x, hh = Math.min(140, wallH - 48), top = wallH - hh, by = top + Math.round(hh * 0.42);
    return r(x - 12, top - 12, w + 24, hh + 12, '#b9c6d6') + r(x, top, w, hh, '#d9e2eb') + r(x + w / 2 - 1, top, 2, hh, '#8a9bb0') + r(x + 6, top + 6, w / 2 - 9, hh - 12, '#e6ecf2') + r(x + w / 2 + 3, top + 6, w / 2 - 9, hh - 12, '#e6ecf2') +
      rr(x + w / 2 - 30, top - 38, 60, 24, 4, '#0e1a2e') + boxText(String(it.level ?? ''), [x + w / 2 - 30, top - 38, x + w / 2 + 30, top - 14], { size: 14, min: 9, fill: '#ffb547', pad: 4, weight: 800 }) +
      rr(x + w + 18, by, 18, 34, 4, '#c3cfdc') + circ(x + w + 27, by + 10, 4, '#ffffff', `stroke="${C.ink3}"`) + circ(x + w + 27, by + 24, 4, '#ffffff', `stroke="${C.ink3}"`);
  },
  facade(it, wallH) { // for outdoor scenes: the front of a building along the top edge
    const w = it.w || 400, hh = wallH, col = it.col || '#e8dcc6', frame = it.trim || shade(col, -0.25);
    let s = '';
    if (it.gables) for (let x = it.x + 20; x < it.x + w - 100; x += 210) s += `<path d="M${x} 40 h110 v-16 h-14 v-12 h-14 v-10 h-26 v10 h-14 v12 h-14 v16 z" fill="${col}"/>`;   // Dutch gables on the roofline
    if (it.cupola) { const cx = it.x + w / 2; s += r(cx - 16, 0, 32, 34, '#f4efe6') + `<path d="M${cx - 22} 2 q 22 -30 44 0 z" fill="#6f8f9e"/>` + r(cx - 2, -22, 4, 14, '#6f8f9e'); }
    if (it.chimneys) for (let x = it.x + 60; x < it.x + w - 40; x += 240) s += r(x, it.gables ? 4 : -20, 18, 40, shade(col, -0.12)) + r(x - 3, it.gables ? 0 : -24, 24, 6, shade(col, -0.25));
    s += r(it.x, it.gables ? 40 : 0, w, hh - (it.gables ? 40 : 0), col) + r(it.x, hh - 14, w, 14, shade(col, -0.15));
    const rows = it.storeys || 1;
    for (let k = 0; k < rows; k++) { const wy = 52 + k * Math.min(66, (hh - 80) / rows); for (let x = it.x + 24; x < it.x + w - 40; x += 70) s += r(x, wy, 40, Math.min(48, (hh - 80) / rows - 12), '#cfeaff', `stroke="${frame}" stroke-width="4"`) + r(x + 18.5, wy, 3, Math.min(48, (hh - 80) / rows - 12), frame); }
    if (it.label) { const lw = Math.max(160, boxWidthFor(it.label, 12, 14, { ls: 1 })), lx = it.x + w / 2 - lw / 2; s += rr(lx, 8, lw, 26, 4, C.ink) + boxText(it.label, [lx, 8, lx + lw, 34], { size: 12, min: 9, pad: 14, ls: 1, baseline: 26 }); }
    return s;
  }
};

const MARKS = [
  (x, y) => `<path d="M${x} ${y - 10} v20 M${x - 8} ${y + 4} q 8 10 16 0 M${x - 6} ${y - 6} h12" stroke="#e8c96a" stroke-width="2.5" fill="none"/>`,          // an anchor
  (x, y) => circ(x, y + 2, 7, 'none', 'stroke="#e8c96a" stroke-width="2.5"') + `<path d="M${x} ${y - 12} v8 M${x - 4} ${y - 8} h8" stroke="#e8c96a" stroke-width="2.5"/>`,   // an orb and cross
  (x, y) => `<path d="M${x - 10} ${y + 6} l4 -14 l6 8 l6 -8 l4 14 z" fill="#e8c96a"/>`,                                                                                     // a crown
  (x, y) => `<path d="M${x - 9} ${y + 8} q 9 -26 18 0 M${x - 4} ${y + 8} q 4 -12 8 0" stroke="#e8c96a" stroke-width="2.5" fill="none"/>`                                   // a dolphin's arch
];

/** The background of a room, as one SVG string: floor, walls, windows and wall items. */
export function roomBackground(room) {
  const { w, h } = room;
  const wallH = room.wallH ?? 150, side = room.outdoor ? 0 : 18;
  const f = room.floor || { kind: 'lino', a: '#e9eff5', b: '#dde6ef' };
  const wall = room.wall || { a: '#dbe7f2', b: '#c7d6e6' };
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="room-bg" aria-hidden="true">`;
  s += `<g transform="translate(0 ${wallH})">${FLOORS[f.kind](w, h - wallH, f)}</g>`;
  for (const z of room.zones || []) { // painted areas on the floor: rugs, a stage, a path, a river, a bridge
    if (z.kind === 'water') {
      const R = rng(z.x + z.y * 7);
      s += (z.rx ? rr(z.x - 6, z.y - 6, z.w + 12, z.h + 12, z.rx + 6, '#b9a77c') + rr(z.x, z.y, z.w, z.h, z.rx, '#8fd3f7') : r(z.x, z.y, z.w, z.h, '#8fd3f7') + r(z.x, z.y, z.w, 10, '#6cc1ee', 'opacity=".6"'));
      for (let i = 0; i < (z.w * z.h) / 5200; i++) { const wx = z.x + R() * (z.w - 60), wy = z.y + 18 + R() * (z.h - 30); s += `<path class="ripple" d="M${wx.toFixed(0)} ${wy.toFixed(0)} q 10 -6 20 0 t 20 0" fill="none" stroke="#d8f1fd" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>`; }
      continue;
    }
    if (z.kind === 'gravel' || z.kind === 'soil') { // a gravel path, or dug earth
      const R = rng(z.x * 3 + z.y), base = z.col || (z.kind === 'soil' ? '#8a6a46' : '#ece3cf'), dot = shade(base, z.kind === 'soil' ? -0.2 : -0.12);
      s += rr(z.x, z.y, z.w, z.h, z.rx ?? 14, base);
      for (let i = 0; i < (z.w * z.h) / 900; i++) s += circ(z.x + 6 + R() * (z.w - 12), z.y + 6 + R() * (z.h - 12), 1.6, dot);
      continue;
    }
    if (z.kind === 'meadow') { // long grass, mown round: you can't walk through it
      const R = rng(z.x + z.y * 5);
      s += rr(z.x, z.y, z.w, z.h, z.rx ?? 10, '#a9cf8f');
      for (let i = 0; i < (z.w * z.h) / 380; i++) { const x = z.x + 4 + R() * (z.w - 8), y = z.y + 10 + R() * (z.h - 12); s += `<path d="M${x} ${y} l2 -12 M${x + 4} ${y} l-1 -10 M${x + 7} ${y} l3 -11" stroke="${['#6f9a52', '#7fae5e', '#5f8a46'][i % 3]}" stroke-width="2" fill="none"/>`; }
      continue;
    }
    if (z.kind === 'boardwalk') { // planks over water, with posts
      s += r(z.x, z.y, z.w, z.h, '#c9a06a') + r(z.x, z.y + z.h, z.w, 8, '#8f6730');
      if (z.w >= z.h) for (let x = z.x + 14; x < z.x + z.w; x += 16) s += r(x, z.y, 2, z.h, '#b48a5a');
      else for (let y = z.y + 14; y < z.y + z.h; y += 16) s += r(z.x, y, z.w, 2, '#b48a5a');
      continue;
    }
    if (z.kind === 'mound') { s += ell(z.x + z.w / 2, z.y + z.h / 2 + 8, z.w / 2, z.h / 2, 'rgba(19,34,59,.10)') + ell(z.x + z.w / 2, z.y + z.h / 2, z.w / 2, z.h / 2, z.col || '#b9dcaa') + ell(z.x + z.w * 0.42, z.y + z.h * 0.4, z.w * 0.3, z.h * 0.26, '#cfe8c2', 'opacity=".8"'); continue; }
    if (z.kind === 'path') { s += `<path d="M${z.points.map((q) => q.join(' ')).join(' L')}" fill="none" stroke="${z.col || '#e8e2d2'}" stroke-width="${z.width || 56}" stroke-linecap="butt" stroke-linejoin="round"/>`; continue; }   // a path at an angle, across a park
    if (z.kind === 'rope') { s += ell(z.x + z.w / 2, z.y + z.h / 2, z.w / 2, z.h / 2, 'none', `stroke="${z.col || '#ffffff'}" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" opacity=".9"`); continue; }
    if (z.kind === 'bridge') {
      s += rr(z.x, z.y, z.w, z.h, 4, z.col || '#e3d6bb') + r(z.x, z.y + z.h, z.w, 10, shade(z.col || '#e3d6bb', -0.3));
      for (let y = z.y + 24; y < z.y + z.h - 4; y += 26) s += r(z.x + 4, y, z.w - 8, 2, shade(z.col || '#e3d6bb', -0.1));   // the deck's stone slabs
      continue;
    }
    s += rr(z.x, z.y, z.w, z.h, z.rx ?? 10, z.col, z.stroke ? `stroke="${z.stroke}" stroke-width="3" stroke-dasharray="${z.dash || ''}"` : '');
    if (z.label) { const by = z.labelBottom ? z.y + z.h - 12 : z.y + 22; s += boxText(z.label, [z.x, by - 14, z.x + z.w, by + 4], { size: 12, min: 8, fill: z.labelCol || C.ink3, align: 'start', pad: 12, ls: 2, baseline: by }); }
  }
  if (room.outdoor) {
    s += r(0, 0, w, wallH, wall.sky || '#cfeaff');
  } else {
    s += r(0, 0, w, wallH, wall.a) + r(0, wallH - 12, w, 12, wall.b) + r(0, 0, w, 10, shade(wall.a, -0.08));
  }
  for (const it of room.wallItems || []) if (WALL_ITEMS[it.t]) s += WALL_ITEMS[it.t](it, wallH, room);
  for (const lbl of room.labels || []) s += boxText(lbl.t, [lbl.x - 6, lbl.y - 14, Math.min(w - 18, lbl.x + (lbl.w || 420)), lbl.y + 4], { size: 12, min: 8, fill: 'rgba(19,34,59,.38)', align: 'start', pad: 6, ls: 3, baseline: lbl.y });
  if (!room.outdoor) {
    const wallTop = shade(wall.b, -0.3);
    // the side walls, with openings where a side exit leads on
    for (const sx of [0, w - side]) {
      const holes = (room.exits || []).filter((e) => e.side === (sx ? 'right' : 'left')).map((e) => [e.y - e.h / 2, e.y + e.h / 2]).sort((a, b) => a[0] - b[0]);
      let y = 0;
      for (const [a, b] of holes) { if (a > y) s += r(sx, y, side, a - y, wallTop); s += r(sx, a, side, b - a, shade(f.a, -0.06)); y = b; }
      if (y < h) s += r(sx, y, side, h - y, wallTop);
    }
    // the near wall is drawn low, with gaps where the doors are
    let x = 0;
    const gaps = (room.exits || []).filter((e) => !e.side).map((e) => [e.x - e.w / 2, e.x + e.w / 2]).sort((a, b) => a[0] - b[0]);
    for (const [a, b] of gaps) { if (a > x) s += r(x, h - 18, a - x, 18, wallTop); x = b; }
    if (x < w) s += r(x, h - 18, w - x, 18, wallTop);
  }
  return s + '</svg>';
}

/** Interior walls are sprites, so that people can walk behind them. */
export function wallSprite(wl, room) {
  const wall = room.wall || { a: '#dbe7f2', b: '#c7d6e6' };
  // a wall can have its own colour (a stone parapet on a bridge); outdoors there is no wall colour to borrow
  const a = wl.col || wall.a || '#e3d6bb', b = wl.col ? shade(wl.col, -0.15) : wall.b || '#c9b48c';
  const H = wl.H ?? 90, top = wl.col ? shade(wl.col, 0.08) : shade(b, -0.3);
  if (wl.glass) return { w: wl.w, d: wl.h, H, A: 0, svg: r(0, 0, wl.w, wl.h, '#9fc2d8') + r(0, wl.h, wl.w, H, '#cfeaf9', 'opacity=".55"') + r(0, wl.h, wl.w, 3, '#9fc2d8') + r(0, wl.h + H - 3, wl.w, 3, '#9fc2d8') };
  let balls = '';   // stone balls along the top, as on Clare Bridge
  if (wl.balls) for (let i = 0; i < wl.balls; i++) { const y = 10 + (i * (wl.h - 20)) / Math.max(1, wl.balls - 1); balls += circ(wl.w / 2, y - 7, 7, shade(a, 0.05), `stroke="${b}" stroke-width="1.5"`) + r(wl.w / 2 - 3, y - 2, 6, 5, b); }
  return { w: wl.w, d: wl.h, H, A: wl.balls ? 16 : 0, svg: r(0, 0, wl.w, wl.h, top) + r(0, wl.h, wl.w, H, a) + r(0, wl.h + H - 8, wl.w, 8, b) + balls };
}

/* ---------- people who are not guides ---------- */
/** A simple figure with no face, as the course draws patients, visitors and other staff. The hair is one of a few
    styles: short, a bob, a bun, long, or curly; a room can choose one for each person, or leave it to chance. */
export const HAIR_STYLES = ['short', 'bob', 'bun', 'long', 'curly'];
export function extraSvg(col, coat = false, hair = '#44546f', seed = 1, style = null) {
  const R = rng(seed * 97 + 11);
  const skin = ['#f3d2b8', '#e0a372', '#c68642', '#8d5524', '#6c4f34'][Math.floor(R() * 5)];
  const hs = HAIR_STYLES.includes(style) ? style : HAIR_STYLES[Math.floor(R() * HAIR_STYLES.length)];
  const cap = '<path d="M128 112 q 52 -70 104 0 q -52 -26 -104 0 z" fill="HAIR"/>';
  // behind the body: long hair falling down the back, or a halo of curls behind the head
  const back = hs === 'long' ? '<path d="M110 150 Q 108 58 180 56 Q 252 58 250 150 L 256 300 Q 216 314 180 300 Q 144 314 104 300 Z" fill="HAIR"/>' : '';
  const halo = hs === 'curly' ? '<ellipse cx="180" cy="126" rx="84" ry="78" fill="HAIR"/>' : '';
  // in front of the head
  const front = hs === 'short' ? cap
    : hs === 'bob' ? '<path d="M126 120 q 54 -86 108 0 v 70 q -10 10 -16 0 v -56 q -38 -24 -76 0 v 56 q -6 10 -16 0 z" fill="HAIR"/>'
      : hs === 'bun' ? '<circle cx="180" cy="76" r="22" fill="HAIR"/><path d="M128 112 q 52 -64 104 0 q -52 -22 -104 0 z" fill="HAIR"/>'
        : hs === 'long' ? '<path d="M120 140 Q 124 62 180 60 Q 236 62 240 140 Q 214 98 180 96 Q 146 98 120 140 Z" fill="HAIR"/>' +
          '<path d="M122 128 Q 106 222 116 320 Q 131 332 146 320 Q 136 232 146 148 Z" fill="HAIR"/><path d="M238 128 Q 254 222 244 320 Q 229 332 214 320 Q 224 232 214 148 Z" fill="HAIR"/>'
          : '<path d="M118 138 Q 120 62 180 60 Q 240 62 242 138 Q 216 104 180 102 Q 144 104 118 138 Z" fill="HAIR"/>';
  const body = coat ? '#f4f6f9' : col[0];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 540" class="av av-full extra" aria-hidden="true"><g class="av-body">` +
    `<g class="av-legs"><g class="av-leg av-leg-l" style="transform-origin:160px 362px"><rect x="146" y="350" width="28" height="140" rx="13" fill="${col[1]}"/><path d="M136 492 q0 -15 16 -15 h14 q16 0 16 15 v7 h-46z" fill="#2c3142"/></g>` +
    `<g class="av-leg av-leg-r" style="transform-origin:200px 362px"><rect x="186" y="350" width="28" height="140" rx="13" fill="${col[1]}"/><path d="M184 492 q0 -15 16 -15 h14 q16 0 16 15 v7 h-46z" fill="#2c3142"/></g></g>` +
    back.replace(/HAIR/g, hair) +
    `<g class="av-arm av-arm-l" style="transform-origin:102px 292px"><path d="M102 286 C 80 300 74 340 76 384 L 98 386 C 98 352 104 322 118 306 Z" fill="${body}"/><circle cx="87" cy="394" r="16" fill="${skin}"/></g>` +
    `<g class="av-arm av-arm-r" style="transform-origin:258px 292px"><path d="M258 286 C 280 300 286 340 284 384 L 262 386 C 262 352 256 322 242 306 Z" fill="${body}"/><circle cx="273" cy="394" r="16" fill="${skin}"/></g>` +
    `<path d="M96 300 Q 180 236 264 300 L 270 ${coat ? 430 : 372} Q 180 ${coat ? 444 : 386} 90 ${coat ? 430 : 372} Z" fill="${body}"/>` +
    (coat ? '<path d="M176 290 h8 v150 h-8z" fill="#e3e9f0"/>' : '') +
    halo.replace(/HAIR/g, hair) +
    `<rect x="160" y="210" width="40" height="44" fill="${skin}"/><ellipse cx="180" cy="150" rx="62" ry="72" fill="${skin}"/>` +
    front.replace(/HAIR/g, hair) + '</g></svg>';
}
