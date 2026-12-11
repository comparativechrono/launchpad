/* The title screen. The twelve guides ride a DNA double helix, as they do on the Launchpad home page, over a night
   skyline of Cambridge. The helix is right-handed (the strands in front rise from lower left to upper right, so x is
   R·sin of the angle with the sign flipped relative to the home page's drawing), its strands run in opposite directions, and its bases are the
   start of the human beta-globin gene (the gene behind sickle cell disease in module 5), coloured as everywhere in
   the course. The helix drawing is adapted from the website's home page (assets/js/home.js). */
import { h, rich, wordmark, reducedMotion, escapeHtml } from '../core/util.js';
import { game, storageWorks, LEVELS } from '../core/state.js';
import { CAREERS } from '../data/course.js';
import { sfx } from '../core/audio.js';
import { openSettings } from './settings.js';
import { openAbout } from './about.js';
import { toast, confirmBox } from './modal.js';

const HBB = 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGG';
const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
const BASE = { A: '#17803a', C: '#1f5fd1', G: '#e08a00', T: '#c8102e' };
export const avatarUrl = (id, size = 480) => `assets/img/avatars/${id}-${size}.webp`;

export function mount(root, { show }) {
  const has = game.hasSave();
  const p = has ? game.save.player : null;
  const level = has ? LEVELS[game.level].name : '';

  const typed = h('span', { class: 'typed', 'aria-hidden': 'true' });
  const tagline = h('p', { class: 'tagline', 'aria-label': 'Who will you become?' }, typed, h('span', { class: 'caret', 'aria-hidden': 'true' }));
  const fileIn = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  const buttons = h('div', { class: 'title-actions' },
    has ? h('button', { class: 'btn on-dark big', type: 'button', onclick: () => { sfx('open'); show('game'); } },
      h('span', null, 'Continue as ', h('b', null, p.name)), h('span', { class: 'btn-sub' }, level + ' · ' + game.save.bp.toLocaleString('en-GB') + ' bp')) : null,
    h('button', { class: 'btn ' + (has ? 'on-dark ghost' : 'on-dark big'), type: 'button', onclick: async () => {
      if (has && !(await confirmBox('Start a new game? Your saved progress in this browser will be replaced. You can download it first from the notebook.', { yes: 'Start a new game', danger: true }))) return;
      sfx('open'); game.newGame(); show('builder');
    } }, has ? 'New game' : 'Start your Launchpad week'),
    h('button', { class: 'btn on-dark ghost', type: 'button', onclick: () => fileIn.click() }, 'Load a save file'), fileIn);
  fileIn.addEventListener('change', () => {
    const f = fileIn.files && fileIn.files[0]; fileIn.value = '';
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try { if (game.load(JSON.parse(String(r.result)))) { toast('Save loaded. Welcome back, ' + game.save.player.name + '.'); show('game'); } else toast('That file isn\'t a Launchpad: Cambridge save.', { kind: 'bad' }); }
      catch (e) { toast('That file couldn\'t be read.', { kind: 'bad' }); }
    };
    r.readAsText(f);
  });

  const warn = !storageWorks ? h('p', { class: 'title-warn' }, 'This browser isn\'t keeping saved games, so your progress will be lost when you close it. Use "Download your save" in the notebook to keep it.')
    : (location.protocol === 'file:' ? h('p', { class: 'title-warn' }, 'You have opened the game as a file. Some browsers forget saved games when you do that, and the game may not load at all. Put it on a web server, or use the address on GitHub Pages.') : null);

  const text = h('div', { class: 'title-text' },
    wordmark('for Next Generation Medicine'),
    h('h1', { class: 'title-h1' }, 'Cambridge', h('span', { class: 'title-kicker' }, 'the game')),
    tagline,
    h('p', { class: 'title-lede' }, 'Spend a week in Cambridge with the twelve people from the Launchpad course. Help them with the real work of genomic medicine, in the lab, the clinic and the code, and find out how each of them got there.'),
    buttons, warn,
    h('p', { class: 'title-links' },
      h('button', { class: 'linkish', type: 'button', onclick: () => openSettings() }, 'Settings'), ' · ',
      h('button', { class: 'linkish', type: 'button', onclick: () => openAbout() }, 'About and credits'), ' · ',
      h('a', { href: 'https://nextgenmed.university', rel: 'noopener' }, 'The course')));

  const helixBox = h('div', { class: 'title-helix', 'aria-hidden': 'true' }, h('canvas'));
  const guidesList = h('ul', { class: 'visually-hidden' }, ...CAREERS.map((c) => h('li', null, c.title)));
  const sky = rich('div', skylineSvg(), { class: 'title-sky', 'aria-hidden': 'true' });
  const foot = h('footer', { class: 'title-foot' },
    h('img', { class: 'title-logo', src: 'assets/img/brand/ucam-genomic-medicine-white.png', alt: 'University of Cambridge, Department of Genomic Medicine', width: 300, height: 36 }),
    h('p', null, 'A game for ', h('a', { href: 'https://nextgenmed.university', rel: 'noopener' }, 'Launchpad for Next Generation Medicine'), '. Free, with no accounts and no tracking: your progress stays in this browser.'));

  root.append(h('div', { class: 'title-wrap' }, h('div', { class: 'title-grid' }, text, helixBox), guidesList), sky, foot);

  const stopType = typeTitle(typed, tagline, 'Who will you become?');
  const stopHelix = helix(helixBox);
  return { unmount() { stopHelix(); stopType(); } };
}

function typeTitle(out, el, text) {
  let alive = true;
  if (reducedMotion()) { out.textContent = text; el.classList.add('done'); return () => {}; }
  el.classList.add('typing');
  let i = 0;
  const step = () => {
    if (!alive) return;
    out.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(step, text[i - 1] === ' ' ? 110 : 62);
    else setTimeout(() => { el.classList.remove('typing'); el.classList.add('done'); }, 450);
  };
  setTimeout(step, 400);
  return () => { alive = false; };
}

function helix(box) {
  const canvas = box.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const beads = CAREERS.map((c, i) => {
    const el = h('div', { class: 'bead' }, h('img', { src: avatarUrl(c.id, 160), alt: '', width: 160, height: 160, decoding: 'async' }));
    box.append(el);
    return { el, strand: i % 2, frac: (i + 0.5) / CAREERS.length };
  });
  let W = 0, H = 0, dpr = 1, t = 0.6, last = 0, raf = 0, alive = true;
  const still = reducedMotion();
  function resize() {
    const r = box.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  const geom = () => { const R = Math.min(W * 0.28, 140), top = 30, bottom = H - 30; return { R, top, bottom, turns: Math.max(1.6, (bottom - top) / 260), cx: W / 2 }; };
  const angleAt = (g, y) => ((y - g.top) / (g.bottom - g.top)) * g.turns * Math.PI * 2 + t;
  function draw() {
    if (!W) return;
    const g = geom();
    ctx.clearRect(0, 0, W, H);
    const prims = [];
    for (let y = g.top; y < g.bottom; y += 4) for (let s = 0; s < 2; s++) {
      const a0 = angleAt(g, y) + s * Math.PI, a1 = angleAt(g, y + 4) + s * Math.PI;
      prims.push({ z: Math.cos((a0 + a1) / 2), kind: 'seg', s, x0: g.cx - g.R * Math.sin(a0), y0: y, x1: g.cx - g.R * Math.sin(a1), y1: y + 4 });
    }
    const n = Math.floor((g.bottom - g.top) / 15);
    for (let k = 0; k <= n; k++) {
      const y = g.top + k * 15, a = angleAt(g, y), b = HBB[k % HBB.length];
      prims.push({ z: -0.05, kind: 'rung', y, xa: g.cx - g.R * Math.sin(a), xb: g.cx - g.R * Math.sin(a + Math.PI), za: Math.cos(a), ba: b, bb: PAIR[b] });
    }
    prims.sort((p, q) => p.z - q.z);
    ctx.lineCap = 'round';
    for (const p of prims) {
      if (p.kind === 'seg') {
        const d = (p.z + 1) / 2;
        ctx.strokeStyle = p.s ? `rgba(101,201,255,${0.22 + 0.78 * d})` : `rgba(232,64,88,${0.22 + 0.78 * d})`;
        ctx.lineWidth = 3 + 5 * d;
        ctx.beginPath(); ctx.moveTo(p.x0, p.y0); ctx.lineTo(p.x1, p.y1); ctx.stroke();
      } else {
        const mid = (p.xa + p.xb) / 2;
        ctx.globalAlpha = 0.3 + 0.45 * (1 - Math.abs(p.za)); ctx.lineWidth = 3.2;
        ctx.strokeStyle = BASE[p.ba]; ctx.beginPath(); ctx.moveTo(p.xa, p.y); ctx.lineTo(mid, p.y); ctx.stroke();
        ctx.strokeStyle = BASE[p.bb]; ctx.beginPath(); ctx.moveTo(mid, p.y); ctx.lineTo(p.xb, p.y); ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    const size = Math.max(48, Math.min(84, W / 4.6));
    for (const b of beads) {
      const y = g.top + b.frac * (g.bottom - g.top), a = angleAt(g, y) + b.strand * Math.PI;
      const d = (Math.cos(a) + 1) / 2, x = g.cx - (g.R + size * 0.18) * Math.sin(a), sc = 0.62 + 0.42 * d;
      b.el.style.width = b.el.style.height = size + 'px';
      b.el.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) scale(${sc})`;
      b.el.style.zIndex = String(Math.round(d * 100));
      b.el.style.opacity = String(0.3 + 0.7 * d);
    }
  }
  function frame(now) {
    if (!alive) return;
    if (!last) last = now;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    t += dt * 0.3;
    draw();
    raf = requestAnimationFrame(frame);
  }
  const ro = new ResizeObserver(resize); ro.observe(box);
  resize();
  if (!still) raf = requestAnimationFrame(frame);
  return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); };
}

/* A night skyline: King's College Chapel, Great St Mary's, college roofs and trees along the Backs, the river with
   a punt, and a cyclist going home along the bank. Flat shapes in shades of the Launchpad navy. */
function skylineSvg() {
  const win = (x, y, w = 5, hgt = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${hgt}" rx="1" fill="#65c9ff" opacity=".55"/>`;
  let wins = '';
  [[120, 128], [134, 128], [148, 128], [430, 124], [444, 124], [610, 132], [624, 132], [1050, 128], [1064, 128], [1240, 126], [1254, 126], [860, 134], [874, 134]].forEach(([x, y]) => { wins += win(x, y); });
  return `<svg viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
  <g fill="#1a2c4a">
    <path d="M0 170 L0 120 Q 60 96 120 112 Q 170 90 230 110 L 230 170 Z"/>
    <path d="M1180 170 L1180 118 Q 1240 92 1310 108 Q 1380 96 1440 112 L1440 170 Z"/>
    <circle cx="300" cy="118" r="34"/><circle cx="336" cy="110" r="28"/><circle cx="1120" cy="116" r="32"/><circle cx="1150" cy="124" r="26"/>
  </g>
  <g fill="#20365a">
    <path d="M90 170 V122 h96 v48 Z"/><path d="M84 124 l54 -22 l54 22 Z"/>
    <path d="M400 170 V118 h70 v52 Z"/><path d="M396 120 l39 -18 l39 18 Z"/>
    <!-- King's College Chapel: a long hall with a pinnacled tower at each corner -->
    <path d="M560 170 V86 h230 v84 Z"/>
    <path d="M552 170 V58 h18 v112 Z M780 170 V58 h18 v112 Z"/>
    <path d="M552 58 l4 -16 l2 0 l1 -8 l1 8 l2 0 l4 16 Z M780 58 l4 -16 l2 0 l1 -8 l1 8 l2 0 l4 16 Z"/>
    <path d="M560 86 l12 -10 h206 l12 10 Z"/>
    <g fill="#2a4470">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${584 + i * 25} 150 v-46 q 7 -10 14 0 v46 Z"/>`).join('')}</g>
    <!-- Great St Mary's tower -->
    <path d="M910 170 V70 h44 v100 Z"/><path d="M906 70 h52 v-8 h-52 Z"/><path d="M906 62 l4 -12 h4 l-1 12 Z M950 62 l4 -12 h4 l-1 12 Z"/>
    <path d="M1000 170 V114 h120 v56 Z"/><path d="M996 116 l64 -24 l64 24 Z"/>
    <path d="M1240 170 V116 h80 v54 Z"/>
  </g>
  ${wins}
  <path d="M0 170 H1440 V220 H0 Z" fill="#0f1c31"/>
  <path d="M0 182 H1440" stroke="#65c9ff" stroke-opacity=".25" stroke-width="2" stroke-dasharray="3 14"/>
  <g class="sky-punt" fill="#2a4470"><path d="M640 190 h120 l-10 8 h-100 Z"/><path d="M748 190 l12 -46" stroke="#2a4470" stroke-width="3"/></g>
  <g class="sky-bike" fill="none" stroke="#65c9ff" stroke-opacity=".7" stroke-width="2.4">
    <circle cx="0" cy="166" r="8"/><circle cx="26" cy="166" r="8"/><path d="M0 166 L10 152 L22 152 L26 166 M10 152 L14 166 L22 152 M20 148 h6"/>
    <circle cx="14" cy="138" r="4" fill="#65c9ff" fill-opacity=".7" stroke="none"/><path d="M14 142 L12 152"/>
  </g>
  <g fill="#ffffff">${[[80, 30], [220, 54], [360, 20], [520, 42], [700, 16], [880, 36], [1010, 22], [1160, 46], [1300, 18], [1400, 40], [640, 60], [1240, 70]].map(([x, y], i) => `<circle class="star s${i % 3}" cx="${x}" cy="${y}" r="${1.2 + (i % 3) * 0.4}"/>`).join('')}</g>
</svg>`;
}
export { escapeHtml };
