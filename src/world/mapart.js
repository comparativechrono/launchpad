/* The map of Cambridge: an illustration, not a survey. North is up; the river Cam comes in from Grantchester in the
   south-west, runs along the Backs behind the colleges and turns east past Jesus Green and Midsummer Common.
   The Biomedical Campus is to the south down Hills Road, the Science Park to the north up Milton Road, and the
   Genome Campus at Hinxton is ten miles south, so it sits in the corner at the end of a long road.
   Drawn in the course's palette: water in the disc blue, parks in the biology green's soft tint. */
import { rng } from '../core/util.js';
import { boxText, boxWidthFor } from './text.js';

export const MAP_W = 2400, MAP_H = 1600;
const RIVER = 'M 60 1600 C 220 1460 420 1320 540 1160 C 620 1050 680 940 700 840 C 716 760 740 680 800 610 C 860 548 960 530 1080 520 C 1200 510 1300 470 1440 440 C 1620 400 1820 330 2020 290 C 2160 262 2300 248 2400 240';

const T = (x, y, s, size = 22, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" ${extra}>${s}</text>`;

function tree(x, y, s = 1, c = '#5aa86c') {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="16" rx="16" ry="5" fill="rgba(19,34,59,.12)"/><rect x="-2.5" y="2" width="5" height="14" fill="#8c6239"/><circle cx="-7" cy="-2" r="11" fill="${c}"/><circle cx="7" cy="-4" r="12" fill="#4f9e63"/><circle cx="0" cy="-12" r="11" fill="#3f8f56"/></g>`;
}
function block(x, y, w, h, c = '#dfe6ef', roof = '#c9d4e2') {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="${Math.min(10, h / 3)}" rx="3" fill="${roof}"/>`;
}
function blocks(x0, y0, x1, y1, seed, c, roof) {
  const R = rng(seed); let s = '';
  for (let y = y0; y < y1; y += 46) for (let x = x0; x < x1; x += 54) if (R() > 0.22) s += block(x + R() * 8, y + R() * 8, 32 + R() * 14, 26 + R() * 12, c, roof);
  return s;
}
function punt(x, y, rot) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-26 0 q26 -8 52 0 l-6 7 q-20 -5 -40 0 z" fill="#b98a4a" stroke="#8f6730" stroke-width="1.5"/><line x1="18" y1="-2" x2="26" y2="-28" stroke="#7a5a2e" stroke-width="2.5"/><circle cx="2" cy="-2" r="4" fill="#c8102e"/><circle cx="-10" cy="-1" r="3.5" fill="#1f5fd1"/></g>`;
}
function cow(x, y, f = 1) {
  return `<g transform="translate(${x} ${y}) scale(${f} 1)"><ellipse cx="0" cy="10" rx="14" ry="3" fill="rgba(19,34,59,.12)"/><rect x="-12" y="-6" width="22" height="13" rx="5" fill="#fff" stroke="#44546f" stroke-width="1.5"/><circle cx="-4" cy="-1" r="3.5" fill="#13223b"/><rect x="8" y="-9" width="9" height="8" rx="3" fill="#fff" stroke="#44546f" stroke-width="1.5"/><path d="M-10 7 v5 M-4 7 v5 M4 7 v5 M8 7 v5" stroke="#44546f" stroke-width="2"/></g>`;
}
function bike(x, y, c = '#c8102e') {
  return `<g transform="translate(${x} ${y})" fill="none" stroke="${c}" stroke-width="2.2"><circle cx="-8" cy="0" r="5.5"/><circle cx="8" cy="0" r="5.5"/><path d="M-8 0 L-2 -9 L6 -9 L8 0 M-2 -9 L1 0 L6 -9"/></g>`;
}

export function mapSvg() {
  const R = rng(7);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}" class="map-art" aria-hidden="true" font-family="Recursive, sans-serif" font-weight="700">`;
  // land, and a soft grid of fields beyond the city
  s += `<rect width="${MAP_W}" height="${MAP_H}" fill="#eef3e8"/>`;
  for (let i = 0; i < 26; i++) { const x = R() * MAP_W, y = R() * MAP_H; s += `<rect x="${x}" y="${y}" width="${140 + R() * 160}" height="${90 + R() * 120}" rx="10" fill="${R() > 0.5 ? '#e6eedf' : '#e9efe2'}" transform="rotate(${(R() - 0.5) * 20} ${x} ${y})"/>`; }
  // the city: built-up areas
  s += `<path d="M 600 470 C 900 380 1300 380 1650 520 C 1800 700 1780 1100 1700 1300 C 1500 1420 1100 1380 860 1260 C 680 1120 560 820 600 470 Z" fill="#e6ebf1"/>`;
  s += `<path d="M 1150 1300 C 1350 1280 1650 1300 1720 1420 C 1740 1540 1560 1600 1250 1600 C 1150 1520 1120 1400 1150 1300 Z" fill="#e6ebf1"/>`;
  s += `<path d="M 1000 120 C 1150 70 1380 90 1420 200 C 1440 320 1300 380 1120 360 C 1000 330 960 200 1000 120 Z" fill="#e8edf2"/>`;
  // parks and commons
  const park = (d, label, lx, ly, size = 20) => `<path d="${d}" fill="#d5ead0" stroke="#bfdcb6" stroke-width="3"/>` + (label ? T(lx, ly, label, size, 'fill="#4f7f5a" letter-spacing="1"') : '');
  s += park('M 560 640 C 640 600 700 640 720 700 L 700 1000 C 650 1040 560 1010 540 960 Z', 'The Backs', 560, 900, 20);
  s += park('M 990 450 L 1160 440 L 1170 510 L 1000 525 Z', 'Jesus Green', 1000, 490, 18);
  s += park('M 1190 480 C 1300 455 1420 430 1520 430 L 1540 520 C 1430 540 1310 560 1200 560 Z', 'Midsummer Common', 1250, 525, 20);
  s += `<rect x="1150" y="890" width="180" height="140" fill="#d5ead0" stroke="#bfdcb6" stroke-width="3"/><path d="M1150 890 L1330 1030 M1330 890 L1150 1030" stroke="#efe9da" stroke-width="7"/>` + T(1160, 1056, 'Parker\'s Piece', 20, 'fill="#4f7f5a"');
  s += park('M 1060 690 L 1150 685 L 1155 750 L 1065 755 Z', '', 0, 0);
  s += park('M 610 1060 C 700 1040 760 1080 760 1160 L 640 1220 C 590 1180 580 1110 610 1060 Z', 'Coe Fen', 630, 1150, 17);
  s += park('M 200 1300 C 320 1240 460 1260 500 1320 L 380 1520 C 280 1520 200 1440 200 1300 Z', 'Grantchester Meadows', 210, 1400, 18);
  // the river and its banks
  s += `<path d="${RIVER}" fill="none" stroke="#bfe6fb" stroke-width="58" stroke-linecap="round"/>`;
  s += `<path d="${RIVER}" fill="none" stroke="#7fcff8" stroke-width="40" stroke-linecap="round"/>`;
  s += `<path class="map-ripple" d="${RIVER}" fill="none" stroke="#ffffff" stroke-opacity=".8" stroke-width="3" stroke-dasharray="4 26"/>`;
  s += T(330, 1200, 'River Cam', 24, 'fill="#1f6fa5" transform="rotate(-42 330 1200)" letter-spacing="2"');
  s += T(1700, 352, 'River Cam', 22, 'fill="#1f6fa5" transform="rotate(-12 1700 352)" letter-spacing="2"');
  // roads: a white fill over a soft outline
  const roads = [
    ['M 960 760 L 1110 830 L 1240 900 L 1330 1020 L 1430 1180 L 1500 1340 L 1530 1600', 22, 'Hills Road', 1450, 1250, 64],
    ['M 1330 1020 L 1500 1070 L 1700 1130 L 1950 1200', 18, 'Mill Road', 1580, 1080, 17],
    ['M 960 760 L 940 900 L 900 1080 L 860 1300 L 820 1600', 18, 'Trumpington Road', 830, 1380, -78],
    ['M 960 760 L 930 640 L 880 540 L 920 460 L 1040 340 L 1140 250 L 1220 160', 20, 'Milton Road', 1010, 330, -44],
    ['M 1110 660 L 1300 640 L 1600 660 L 1900 700 L 2400 760', 18, 'Newmarket Road', 1700, 670, 5],
    ['M 880 540 L 700 430 L 480 300 L 200 140', 16, 'Huntingdon Road', 420, 260, 32],
    ['M 1430 1180 L 1600 1250', 16, '', 0, 0, 0],
    ['M 1530 1500 L 1800 1520 L 2050 1500 L 2400 1520', 18, 'to Hinxton · 10 miles', 1760, 1500, 1],
    ['M 960 760 L 1110 660 L 1200 600 L 1300 640', 14, '', 0, 0, 0]
  ];
  for (const [d, w] of roads) s += `<path d="${d}" fill="none" stroke="#d3dfeb" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (const [d, w] of roads) s += `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (const [, , label, x, y, rot] of roads) if (label) s += T(x, y, label, 15, `fill="#6b7a92" transform="rotate(${rot} ${x} ${y})" letter-spacing="1"`);
  s += `<path d="M 1530 1500 L 2400 1520" stroke="#c3cfdc" stroke-width="2" stroke-dasharray="10 10" fill="none"/>`;
  // bridges over the river
  for (const [x, y, rot] of [[800, 610, -40], [700, 840, -10], [1080, 520, 85], [640, 1000, -20]]) s += `<rect x="${x - 26}" y="${y - 9}" width="52" height="18" rx="4" fill="#efe6d4" stroke="#c9b48c" stroke-width="2" transform="rotate(${rot} ${x} ${y})"/>`;
  // the railway, with sleepers
  const RAIL = 'M 1760 0 C 1720 300 1660 700 1640 1000 C 1626 1200 1610 1400 1620 1600';
  s += `<path d="${RAIL}" fill="none" stroke="#7d8ca3" stroke-width="7"/><path d="${RAIL}" fill="none" stroke="#eef3e8" stroke-width="3" stroke-dasharray="10 12"/>`;
  // the city centre
  s += blocks(780, 640, 1060, 960, 11, '#dfe5ee', '#c7d1df');
  s += blocks(1080, 760, 1300, 880, 13, '#dfe5ee', '#c7d1df');
  s += blocks(1180, 1060, 1420, 1260, 17, '#e2e7ef', '#ccd5e2');
  s += blocks(1000, 940, 1140, 1160, 19, '#e2e7ef', '#ccd5e2');
  s += blocks(1360, 700, 1600, 860, 23, '#e2e7ef', '#ccd5e2');
  s += blocks(640, 420, 860, 560, 29, '#e2e7ef', '#ccd5e2');
  // King's College Chapel by the Backs
  s += `<g transform="translate(760 790)"><rect x="-56" y="-16" width="112" height="32" fill="#e8dcc4" stroke="#c9b48c" stroke-width="2"/><rect x="-62" y="-22" width="12" height="44" fill="#d9c7a4"/><rect x="50" y="-22" width="12" height="44" fill="#d9c7a4"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${-44 + i * 16}" y="-8" width="6" height="16" rx="3" fill="#9fc2d8"/>`).join('')}</g>`;
  s += T(700, 760, 'King\'s', 15, 'fill="#8a7650"');
  // Market Square
  s += `<rect x="900" y="720" width="70" height="48" fill="#efe6d4" stroke="#d8c9a8" stroke-width="2"/>${[0, 1, 2].map((i) => `<rect x="${906 + i * 21}" y="728" width="16" height="12" fill="${['#c8102e', '#17803a', '#1f5fd1'][i]}" opacity=".75"/>`).join('')}`;
  // the station
  s += `<g transform="translate(1588 1252)"><rect x="-46" y="-20" width="92" height="40" rx="4" fill="#d8dfe8" stroke="#9aaabe" stroke-width="2"/><path d="M-46 -20 l46 -18 l46 18 z" fill="#9aaabe"/></g>` + T(1530, 1300, 'Cambridge station', 16, 'fill="#44546f"');
  // the Biomedical Campus, with the hospital's chimney
  s += blocks(1200, 1340, 1680, 1580, 37, '#e3e9f1', '#c3cfde');
  s += `<rect x="1408" y="1380" width="22" height="120" fill="#b9c4d2"/><rect x="1404" y="1374" width="30" height="10" fill="#9aaabe"/><circle cx="1424" cy="1356" r="12" fill="#ffffff" opacity=".7"/><circle cx="1440" cy="1336" r="15" fill="#ffffff" opacity=".55"/>`;
  s += T(1230, 1590, 'Cambridge Biomedical Campus', 18, 'fill="#44546f" letter-spacing="1"');
  // the Science Park
  s += blocks(1030, 140, 1380, 330, 41, '#e4eaf2', '#c3cfde');
  s += `<ellipse cx="1290" cy="300" rx="44" ry="20" fill="#9fd8f7"/>`;
  s += T(1040, 120, 'Cambridge Science Park', 18, 'fill="#44546f" letter-spacing="1"');
  // the Genome Campus, far to the south
  s += `<path d="M 1960 1380 C 2100 1340 2300 1360 2380 1420 L 2380 1600 L 1980 1600 C 1940 1520 1930 1440 1960 1380 Z" fill="#dcead6" stroke="#bfdcb6" stroke-width="3"/>`;
  s += block(2020, 1400, 70, 40, '#e8eef5', '#c3cfde') + block(2120, 1390, 90, 50, '#f0e8da', '#d9c9ad') + block(2230, 1420, 70, 40, '#e8eef5', '#c3cfde');
  s += T(1990, 1580, 'Genome Campus, Hinxton', 18, 'fill="#44546f" letter-spacing="1"');
  { // the road sign to Hinxton, as long as its words, pointing down the road
    const bw = boxWidthFor('10 miles south', 13, 9) + 12, x0 = -14;
    s += `<g transform="translate(1900 1470)"><rect x="-4" y="-40" width="6" height="44" fill="#5f7590"/><path d="M${x0} -52 H${x0 + bw - 12} L${x0 + bw} -41 L${x0 + bw - 12} -30 H${x0} Z" fill="#13223b"/>` +
      boxText('10 miles south', [x0, -52, x0 + bw - 12, -30], { size: 13, min: 10, pad: 9 }) + '</g>';
  }
  // trees
  const treeAt = [[600, 700], [640, 780], [580, 860], [660, 940], [1010, 470], [1120, 470], [1230, 520], [1380, 500], [1480, 470], [1160, 1000], [1320, 900], [1300, 1010],
    [260, 1360], [330, 1420], [420, 1340], [640, 1120], [700, 1180], [1080, 700], [1140, 730], [2040, 1480], [2160, 1500], [2280, 1480], [1100, 280], [1340, 180], [1980, 1440]];
  for (const [x, y] of treeAt) s += tree(x, y, 0.9 + R() * 0.5);
  // cows on Midsummer Common, punts on the river, bikes everywhere
  s += cow(1300, 505) + cow(1380, 495, -1) + cow(1450, 470);
  s += `<g class="map-punt">${punt(760, 700, -70)}</g>` + punt(640, 1060, -50) + punt(1240, 486, -8);
  s += bike(1000, 850) + bike(1250, 950, '#1f5fd1') + bike(1460, 1210, '#17803a') + bike(980, 640, '#e08a00') + bike(1520, 1100, '#c8102e');
  // a compass
  s += `<g transform="translate(2260 120)"><circle r="44" fill="#ffffff" stroke="#d3dfeb" stroke-width="3"/><path d="M0 -34 L10 0 L0 34 L-10 0 Z" fill="#13223b"/><path d="M0 -34 L10 0 L-10 0 Z" fill="#c8102e"/>${T(-8, -48, 'N', 18, 'fill="#13223b"')}</g>`;
  return s + '</svg>';
}
