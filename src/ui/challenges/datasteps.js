/* Steps with data and chance: write a SQL query, build a Boolean filter over a family's variants, and fill in a
   genetic diagram (a Punnett square). */
import { h, rich, put, shuffled } from '../../core/util.js';
import { sfx } from '../../core/audio.js';

function verdict() { return h('p', { class: 'verdict', role: 'status', 'aria-live': 'polite' }); }

/** SQL, checked step by step like a database would complain (from Datascape: Cambridge's workstation tasks). */
function sql(step, api) {
  let tries = 0, solved = false;
  const ta = h('textarea', { class: 'sql-in', spellcheck: 'false', 'aria-label': 'Your SQL query', placeholder: step.placeholder || 'SELECT …', rows: 4 });
  const v = verdict();
  const out = h('div', { class: 'sql-out' });
  const model = step.model ? h('pre', { class: 'sql-model', hidden: true }, step.model) : null;
  const go = h('button', { class: 'btn small', type: 'button' }, 'Run the query');
  const show = h('button', { class: 'btn ghost small', type: 'button', hidden: true, onclick: () => { model.hidden = false; show.hidden = true; if (!solved) { solved = true; api.done(false); } } }, 'Show me a query that works');
  go.addEventListener('click', () => {
    if (solved) return;
    const q = ta.value.trim();
    if (!q) { v.className = 'verdict no'; v.textContent = 'Type a query first.'; return; }
    tries++;
    const bad = step.checks.find((c) => !new RegExp(c.re, 'i').test(q));
    out.innerHTML = '';
    if (bad) { sfx('wrong'); api.miss(); v.className = 'verdict no'; v.textContent = bad.msg; out.append(h('pre', { class: 'sql-err' }, 'ERROR: ' + bad.msg)); if (tries >= 2 && model) show.hidden = false; return; }
    solved = true; sfx('right');
    v.className = 'verdict ok'; v.textContent = tries === 1 ? 'It runs, first time.' : 'It runs.';
    if (step.result) out.append(h('table', { class: 'sql-table' }, h('tr', null, ...step.result.cols.map((c) => h('th', null, c))), ...step.result.rows.map((r) => h('tr', null, ...r.map((c) => h('td', null, c))))));
    if (step.explain) out.append(rich('div', step.explain, { class: 'note good' }));
    go.hidden = true; show.hidden = true; ta.readOnly = true;
    api.done(tries === 1);
  });
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go.click(); } });
  put(api.el, rich('div', step.text, { class: 'q-text' }),
    step.schema ? h('pre', { class: 'sql-schema', 'aria-label': 'The tables' }, step.schema.join('\n')) : null,
    ta, h('div', { class: 'q-actions' }, go, show, v), out, model);
  setTimeout(() => ta.focus(), 60);
}

/** The family-trio filter from module 10: tick conditions until a short list is left that still holds the cause. */
function filter(step, api) {
  const rows = step.rows;
  const genesBoth = new Set(rows.filter((r) => r.inh === 'mat').map((r) => r.gene).filter((g) => rows.some((r) => r.gene === g && r.inh === 'pat')));
  const recessive = (r) => r.inh === 'hom' || genesBoth.has(r.gene);
  const INH = { dn: 'new in the child', mat: 'from the mother', pat: 'from the father', hom: 'two copies, one from each parent' };
  const opts = { dn: false, rec: false, panel: false };
  let tries = 0, solved = false;
  const keep = (r) => {
    const parts = [];
    if (opts.dn || opts.rec) parts.push((opts.dn && r.inh === 'dn') || (opts.rec && recessive(r)));
    if (opts.panel) parts.push(r.panel);
    return parts.every(Boolean);
  };
  const expr = h('p', { class: 'filter-expr mono' });
  const tbl = h('div', { class: 'filter-tbl' });
  const v = verdict();
  const box = h('fieldset', { class: 'filter-box' }, h('legend', null, 'Keep a variant if…'),
    ...[['dn', 'de_novo', 'it is new in the child: neither parent has it'], ['rec', 'recessive', 'the child has two variant copies of the gene, one from each parent'], ['panel', 'in_panel', 'the gene is on the NHS panel for the child\'s condition']].map(([k, code, label]) => {
      const inp = h('input', { type: 'checkbox' });
      inp.addEventListener('change', () => { opts[k] = inp.checked; sfx('click'); draw(); });
      return h('label', { class: 'filter-opt' }, inp, h('code', null, code), h('span', null, label));
    }));
  function draw() {
    const t = []; if (opts.dn && opts.rec) t.push('(de_novo OR recessive)'); else if (opts.dn) t.push('de_novo'); else if (opts.rec) t.push('recessive');
    if (opts.panel) t.push('in_panel');
    expr.textContent = 'keep if ' + (t.join(' AND ') || 'TRUE');
    const left = rows.filter(keep);
    tbl.innerHTML = '';
    tbl.append(h('table', null, h('tr', null, h('th', null, 'Gene'), h('th', null, 'Change'), h('th', null, 'Inheritance'), h('th', null, 'Panel')),
      ...left.map((r) => h('tr', null, h('td', null, h('code', null, r.gene)), h('td', null, r.csq), h('td', null, INH[r.inh] + (r.inh !== 'hom' && genesBoth.has(r.gene) ? ' (the other parent gave a second variant)' : '')), h('td', null, r.panel ? 'yes' : '')))));
    v.className = 'verdict'; v.textContent = `${left.length} of ${rows.length} variants left.`;
  }
  const go = h('button', { class: 'btn small', type: 'button', onclick: () => {
    if (solved) return; tries++;
    const left = rows.filter(keep);
    if (left.length <= 3 && left.some((r) => r.gene === step.cause)) { solved = true; sfx('right'); v.className = 'verdict ok'; v.textContent = `${left.length} left, and the cause is still among them: a short list a clinical scientist can review by hand.`; go.hidden = true; if (step.explain) api.el.append(rich('div', step.explain, { class: 'note good' })); api.done(tries === 1); }
    else if (!left.length) { sfx('wrong'); api.miss(); v.className = 'verdict no'; v.textContent = 'Nothing left: that filter is too strict, and the real cause has been thrown away.'; }
    else if (!left.some((r) => r.gene === step.cause)) { sfx('wrong'); api.miss(); v.className = 'verdict no'; v.textContent = 'The list is short, but a filter like that can throw away the real cause. Think about both ways a child can get a condition that neither parent has.'; }
    else { sfx('wrong'); api.miss(); v.className = 'verdict no'; v.textContent = `Still ${left.length} variants: too many to check by hand. Add another condition.`; }
  } }, 'Send the short list');
  api.el.append(rich('div', step.text, { class: 'q-text' }), box, expr, h('div', { class: 'q-actions' }, go, v), tbl);
  draw();
}

/** A genetic diagram: fill each box of a Punnett square with the genotype a child would get. */
function punnett(step, api) {
  const [m1, m2] = step.mum, [d1, d2] = step.dad;
  const norm = (a, b) => [a, b].sort((x, y) => (x === x.toUpperCase() ? -1 : 1) - (y === y.toUpperCase() ? -1 : 1) || x.localeCompare(y)).join('');
  const cells = [[d1, m1], [d1, m2], [d2, m1], [d2, m2]].map(([a, b]) => norm(a, b));
  const choices = [...new Set([norm(m1, d1), norm(m1, m1.toUpperCase() === m1 ? m1.toLowerCase() : m1.toUpperCase()), norm(m1.toLowerCase(), m1.toLowerCase()), norm(m1.toUpperCase(), m1.toUpperCase()), ...cells])];
  const picks = [null, null, null, null];
  let misses = 0, solved = false;
  const v = verdict();
  const grid = h('div', { class: 'punnett', role: 'grid', 'aria-label': 'Punnett square' });
  grid.append(h('div', { class: 'pc corner' }, h('span', null, step.dadLabel || 'Father'), h('span', null, step.mumLabel || 'Mother')),
    h('div', { class: 'pc head' }, m1), h('div', { class: 'pc head' }, m2));
  const cellEls = [];
  [[d1, 0], [d2, 2]].forEach(([g, base]) => {
    grid.append(h('div', { class: 'pc head' }, g));
    for (let k = 0; k < 2; k++) {
      const idx = base + k;
      const seg = h('div', { class: 'pc-choices' }, ...shuffled(choices).map((c) => h('button', { type: 'button', class: 'seg-b', 'aria-pressed': 'false', onclick: (e) => {
        if (solved) return; picks[idx] = c; for (const x of seg.children) x.setAttribute('aria-pressed', String(x === e.currentTarget)); cellEls[idx].classList.remove('right', 'wrong'); sfx('click');
      } }, c)));
      const cell = h('div', { class: 'pc cell' }, seg);
      cellEls[idx] = cell; grid.append(cell);
    }
  });
  const go = h('button', { class: 'btn small', type: 'button', onclick: () => {
    if (solved) return;
    if (picks.some((p) => !p)) { v.className = 'verdict no'; v.textContent = 'Fill in all four boxes first.'; return; }
    let right = 0;
    picks.forEach((p, i) => { const ok = p === cells[i]; if (ok) right++; cellEls[i].classList.toggle('right', ok); cellEls[i].classList.toggle('wrong', !ok); });
    if (right === 4) {
      solved = true; sfx('right'); v.className = 'verdict ok';
      v.textContent = step.doneText || 'Right: each box is one of four equally likely outcomes.';
      cellEls.forEach((c, i) => { c.innerHTML = ''; put(c, h('b', null, cells[i]), step.meaning ? h('span', { class: 'small' }, step.meaning[cells[i]] || '') : null); });
      go.hidden = true; api.done(misses === 0);
    } else { misses++; if (misses === 1) api.miss(); sfx('wrong'); v.className = 'verdict no'; v.textContent = `${right} of 4 right. Each child gets one allele from each parent: read along the row and down the column.`; }
  } }, 'Check');
  api.el.append(rich('div', step.text, { class: 'q-text' }), grid, h('div', { class: 'q-actions' }, go, v));
}

export const DATA_STEPS = { sql, filter, punnett };
