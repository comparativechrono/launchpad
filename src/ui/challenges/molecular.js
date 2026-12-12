/* Hands-on steps with molecules: build the other strand, make mRNA from a template, read codons, read a gel,
   and find things in a sequence (a changed base, or every PAM). Bases are coloured as everywhere in the course:
   A green, C blue, G orange, T and U red. */
import { h, rich, seqHtml, shuffled } from '../../core/util.js';
import { sfx } from '../../core/audio.js';
import { mcqStep } from './questions.js';

const COMP = { A: 'T', T: 'A', C: 'G', G: 'C' };
const TO_RNA = { A: 'U', T: 'A', C: 'G', G: 'C' };

/* The standard genetic code (mRNA codons), with three-letter amino acid names. */
export const CODE = (() => {
  const b = 'UCAG', aa = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  const three = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', '*': 'Stop', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly' };
  const m = {}; let k = 0;
  for (const x of b) for (const y of b) for (const z of b) m[x + y + z] = three[aa[k++]];
  return m;
})();
export const AA_NAMES = { Phe: 'phenylalanine', Leu: 'leucine', Ser: 'serine', Tyr: 'tyrosine', Stop: 'stop', Cys: 'cysteine', Trp: 'tryptophan', Pro: 'proline', His: 'histidine', Gln: 'glutamine', Arg: 'arginine', Ile: 'isoleucine', Met: 'methionine', Thr: 'threonine', Asn: 'asparagine', Lys: 'lysine', Val: 'valine', Ala: 'alanine', Asp: 'aspartic acid', Glu: 'glutamic acid', Gly: 'glycine' };

function verdict() { return h('p', { class: 'verdict', role: 'status', 'aria-live': 'polite' }); }

/** Build the complementary strand (DNA), or the mRNA copied from a template strand (rna: true). */
function strand(step, api) {
  const tpl = step.template.toUpperCase(), n = tpl.length, rna = !!step.rna;
  const want = [...tpl].map((c) => (rna ? TO_RNA[c] : COMP[c]));
  const keysSet = rna ? 'ACGU' : 'ACGT';
  let pos = 0, misses = 0;
  const v = verdict();
  const hb = h('p', { class: 'readout' });
  const grid = h('div', { class: 'strands', role: 'img', 'aria-label': 'The template strand and the strand you are building' });
  const top = h('div', { class: 'strand-row top' }), bot = h('div', { class: 'strand-row bottom' }), bonds = h('div', { class: 'strand-row bonds', 'aria-hidden': 'true' });
  grid.append(h('span', { class: 'end e5' }, rna ? '3′' : '5′'), top, h('span', { class: 'end e3' }, rna ? '5′' : '3′'), h('span'), bonds, h('span'), h('span', { class: 'end e3 b' }, rna ? '5′' : '3′'), bot, h('span', { class: 'end e5 b' }, rna ? '3′' : '5′'));
  function draw() {
    top.innerHTML = [...tpl].map((c) => `<span class="nt ${c}">${c}</span>`).join('');
    bot.innerHTML = want.map((c, i) => (i < pos ? `<span class="nt ${c}">${c}</span>` : `<span class="nt empty${i === pos ? ' cur' : ''}">·</span>`)).join('');
    // the hydrogen bonds of each finished pair, drawn as dashed lines in a box the same width as a base, so that they
    // line up with their pair: three between G and C, two between A and T (none for mRNA, which doesn't stay paired)
    bonds.innerHTML = [...tpl].map((c, i) => `<span class="hb">${i < pos && !rna ? '<i></i>'.repeat(c === 'G' || c === 'C' ? 3 : 2) : ''}</span>`).join('');
    const done = want.slice(0, pos);
    if (!rna) { const n3 = done.filter((c) => c === 'G' || c === 'C').length, n2 = done.length - n3; hb.textContent = `Hydrogen bonds so far: ${n2 * 2 + n3 * 3} (${n2} A–T pairs with two, ${n3} G–C pairs with three).`; }
    else hb.textContent = `${pos} of ${n} bases copied.`;
    const cur = bot.querySelector('.cur');
    if (cur && grid.scrollWidth > grid.clientWidth) grid.scrollLeft = Math.max(0, cur.offsetLeft - grid.clientWidth / 2);
  }
  const keys = h('div', { class: 'base-keys' }, ...[...keysSet].map((b) => h('button', { type: 'button', class: 'basekey ' + b, 'aria-label': 'Add ' + b, onclick: () => put(b) }, b)));
  function put(b) {
    if (pos >= n) return;
    if (b === want[pos]) {
      pos++; sfx('click');
      v.className = 'verdict ok';
      v.textContent = rna ? `${b} pairs with ${tpl[pos - 1]} on the template.` : `${b} pairs with ${tpl[pos - 1]}: ${b === 'G' || b === 'C' ? 'three' : 'two'} hydrogen bonds.`;
      draw();
      if (pos === n) { sfx('right'); v.textContent = step.doneText || (rna ? 'Done. Read the mRNA from left to right, 5′ to 3′.' : 'Complete. The new strand runs 3′ to 5′, the opposite direction to the template.'); keys.hidden = true; api.done(misses === 0); }
    } else {
      misses++; sfx('wrong'); if (misses === 1) api.miss();
      v.className = 'verdict no';
      v.textContent = rna && b === 'T' ? 'RNA has uracil (U) instead of thymine (T).' : `${b} can't pair with ${tpl[pos]}: their shapes and hydrogen-bonding groups don't match. Try again.`;
    }
  }
  const onKey = (e) => { const k = e.key.toUpperCase(); if (keysSet.includes(k) && k.length === 1 && !e.target.closest('input,textarea')) { e.preventDefault(); put(k); } };
  api.el.addEventListener('keydown', onKey);
  api.el.tabIndex = -1;
  api.el.append(rich('div', step.text, { class: 'q-text' }), grid, keys, hb, v);
  draw();
  setTimeout(() => keys.querySelector('button').focus(), 60);
}

/** Translate mRNA, codon by codon, choosing each amino acid (the codon table is a button away). */
function codons(step, api) {
  const cods = step.mrna.replace(/\s+/g, '').match(/.{3}/g);
  let i = 0, misses = 0;
  const v = verdict();
  const row = h('div', { class: 'codon-row' });
  const choices = h('div', { class: 'codon-choices' });
  const table = codonTable();
  table.hidden = true;
  const tblBtn = h('button', { class: 'btn ghost small', type: 'button', onclick: () => { table.hidden = !table.hidden; tblBtn.textContent = table.hidden ? 'Show the codon table' : 'Hide the codon table'; } }, 'Show the codon table');
  function draw() {
    row.innerHTML = '';
    cods.forEach((c, k) => row.append(h('div', { class: 'codon' + (k === i ? ' cur' : '') + (k < i ? ' done' : '') }, rich('span', seqHtml(c), { class: 'seq' }), h('span', { class: 'aa' }, k < i ? CODE[c] : '?'))));
    choices.innerHTML = '';
    if (i >= cods.length) return;
    const right = CODE[cods[i]];
    const pool = shuffled([...new Set(Object.values(CODE))].filter((x) => x !== right)).slice(0, 3);
    for (const a of shuffled([right, ...pool])) choices.append(h('button', { type: 'button', class: 'btn ghost small', onclick: () => pick(a) }, a === 'Stop' ? 'Stop' : `${a} (${AA_NAMES[a]})`));
  }
  function pick(a) {
    const right = CODE[cods[i]];
    if (a === right) {
      sfx('click'); v.className = 'verdict ok'; v.textContent = `${cods[i]} codes for ${AA_NAMES[a]}.`;
      i++; draw();
      if (i === cods.length) { sfx('right'); v.textContent = step.doneText || 'Translated.'; api.done(misses === 0); }
      else choices.querySelector('button').focus();
    } else { misses++; if (misses === 1) api.miss(); sfx('wrong'); v.className = 'verdict no'; v.textContent = `Not ${a}. Find ${cods[i]} in the codon table: first base on the left, second along the top, third on the right.`; table.hidden = false; tblBtn.textContent = 'Hide the codon table'; }
  }
  api.el.append(rich('div', step.text, { class: 'q-text' }), row, choices, v, tblBtn, table);
  draw();
}
export function codonTable() {
  const b = 'UCAG';
  const t = h('table', { class: 'codon-table' }, h('caption', { class: 'small muted' }, 'The genetic code: mRNA codons and the amino acids they code for'));
  t.append(h('tr', null, h('th', null, '1st'), ...[...b].map((x) => h('th', null, '2nd: ' + x)), h('th', null, '3rd')));
  for (const x of b) for (const z of b) {
    t.append(h('tr', null, z === 'U' ? h('th', { rowspan: 4 }, x) : null, ...[...b].map((y) => h('td', null, rich('span', seqHtml(x + y + z), { class: 'seq' }), ' ' + CODE[x + y + z])), h('th', null, z)));
  }
  return h('div', { class: 'codon-wrap' }, t);
}

/** A gel: lanes with bands placed by size (on a log scale, as on a real gel), then a question about it. */
export function gelSvg({ ladder = [1000, 750, 500, 300, 200, 100], lanes = [] }) {
  const all = [{ label: 'Ladder', bands: ladder, ladder: true }, ...lanes];
  const W = 84 + all.length * 64, Hh = 260;
  const y = (bp) => 40 + (Math.log10(1100) - Math.log10(bp)) / (Math.log10(1100) - Math.log10(80)) * (Hh - 70);
  // the gel runs from the negative electrode (top, by the wells) to the positive one (bottom): DNA is negatively
  // charged, so it moves down, the small pieces furthest; the ladder's sizes are written beside it
  let s = `<svg viewBox="0 0 ${W} ${Hh + 56}" class="gel" role="img" aria-label="A gel with ${all.length} lanes"><rect x="20" y="16" width="${W - 30}" height="${Hh - 10}" rx="8" fill="#1b2a49"/>`;
  s += `<text x="${W - 14}" y="12" font-size="11" fill="#13223b" text-anchor="end">− electrode</text><text x="${W - 14}" y="${Hh + 20}" font-size="11" fill="#13223b" text-anchor="end">+ electrode</text>`;
  all.forEach((lane, i) => {
    const x = 62 + i * 64;
    s += `<rect x="${x}" y="26" width="40" height="8" rx="2" fill="#0e1a2e"/>`;
    for (const bp of lane.bands) s += `<rect x="${x}" y="${y(bp) - 3}" width="40" height="6" rx="2" fill="#65c9ff" opacity="${lane.ladder ? 0.7 : 0.95}"/>` + (lane.ladder ? `<text x="${x - 4}" y="${y(bp) + 4}" font-size="10" fill="#b9c6d8" text-anchor="end">${bp}</text>` : '');
    s += `<text x="${x + 20}" y="${Hh + 42}" font-size="12" font-weight="700" fill="#13223b" text-anchor="middle">${lane.label}</text>`;
  });
  return s + '</svg>';
}
function gel(step, api) {
  api.el.append(rich('div', step.text, { class: 'q-text' }), rich('div', gelSvg(step), { class: 'gel-wrap' }));
  const sub = h('div'); api.el.append(sub);
  mcqStep(Object.assign({ type: 'mcq' }, step.ask), Object.assign({}, api, { el: sub }));
}

/** Tap places in a sequence: a changed base, or every PAM. Targets are start positions; width is how many bases. */
function tap(step, api) {
  const seq = step.seq, w = step.width || 1, targets = new Set(step.targets), found = new Set();
  let misses = 0, finished = false;
  const v = verdict();
  const wrap = h('div', { class: 'tapseq' });
  if (step.ref) wrap.append(h('div', { class: 'tap-label' }, step.refLabel || 'Reference'), rich('div', [...step.ref].map((c) => `<span class="nt ${c}">${c}</span>`).join(''), { class: 'tap-row ref seq' }));
  if (step.ref) wrap.append(h('div', { class: 'tap-label' }, step.seqLabel || 'Patient'));
  // one sequence on its own wraps onto more lines, so that every base is in view; two sequences to compare stay on
  // one line each, so that each base sits under its partner, and scroll sideways together if they are too long
  const row = h('div', { class: 'tap-row seq' + (step.ref ? '' : ' wrap'), role: 'group', 'aria-label': 'The sequence: choose a base' });
  [...seq].forEach((c, i) => row.append(h('button', { type: 'button', class: 'nt ' + c, 'aria-label': `Base ${i + 1}: ${c}`, onclick: () => hit(i) }, c)));
  wrap.append(row);
  const count = h('p', { class: 'readout' });
  const upd = () => { count.textContent = step.countText ? step.countText(found.size, targets.size) : `Found ${found.size} of ${targets.size}.`; };
  function hit(i) {
    if (finished) return;
    let t = null;
    for (const s of targets) if (i >= s && i < s + w) t = s;
    if (t !== null && !found.has(t)) {
      found.add(t); sfx('click');
      for (let k = t; k < t + w; k++) row.children[k].classList.add('hit');
      v.className = 'verdict ok'; v.textContent = step.hitText ? step.hitText(t) : 'Yes.';
      upd();
      if (found.size === targets.size) { finished = true; sfx('right'); if (step.doneText) { v.textContent = step.doneText; } api.done(misses === 0); }
    } else if (t === null) {
      misses++; if (misses === 1) api.miss(); sfx('wrong');
      row.children[i].classList.add('miss'); setTimeout(() => row.children[i].classList.remove('miss'), 600);
      v.className = 'verdict no'; v.textContent = step.missText || 'Not there. Look again.';
    }
  }
  const more = h('p', { class: 'small muted', hidden: true }, 'Scroll sideways to see the whole sequence.');
  api.el.append(rich('div', step.text, { class: 'q-text' }), wrap, more, count, v);
  upd();
  requestAnimationFrame(() => { more.hidden = wrap.scrollWidth <= wrap.clientWidth + 1; });
}

export const MOLECULAR_STEPS = { strand, codons, gel, tap };
