/* Runs the course's labs inside the game, unchanged.

   On the course's pages a lab is a script that registers itself (LP.Labs.register(kind, fn)) and is mounted as
   fn(element, settings, api), with a few helpers on window.LP. This file gives the labs the same helpers and the same
   api, with course/ as the root of the site, so their scripts can be copied from the course as they are
   (tools/copy_labs.py). What a lab saves (api.state) goes into the saved game, so a new game starts every lab afresh.

   The game opens and closes labs many times, where the course mounts each one once, so this file also cleans up
   after a lab: OpenSeadragon's viewers are destroyed when their lab closes, and NGL's 3D stages stop drawing and give
   back their WebGL drawing contexts. NGL draws every frame until it is stopped, and a page can only keep a few WebGL
   contexts. */
import { reducedMotion, lower } from '../core/util.js';
import { game } from '../core/state.js';
import { LABS } from '../data/course.js';

export const ROOT = 'course/';

/* The course's own LP.h (assets/js/site.js), so that the labs build their pages exactly as they do there. */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}

/* Load a script once (the course's LP.load). */
const loading = {};
function load(src) {
  if (!loading[src]) loading[src] = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = src; s.async = true;
    s.onload = () => { tame(); res(); };
    s.onerror = () => { delete loading[src]; s.remove(); rej(new Error('Could not load ' + src)); };
    document.head.append(s);
  });
  return loading[src];
}

/* Every NGL stage a lab makes, so that it can be disposed of when the lab closes. */
const stages = new Set();
function tame() {
  const N = window.NGL;
  if (N && N.Stage && !N.Stage.gameTracked) {
    const Orig = N.Stage;
    const Stage = class extends Orig {
      constructor(el, params) { super(el, params); stages.add({ stage: this, el: typeof el === 'string' ? document.getElementById(el) : el }); }
    };
    Stage.gameTracked = true;
    N.Stage = Stage;
  }
}

/* Stop a stage drawing, and give its memory on the graphics card back once it has finished loading what it was
   loading. Its own dispose() is not used: a structure still on its way would arrive at a stage that had been taken to
   pieces, and fail noisily. */
function retire(stage) {
  const v = stage.viewer;
  try { if (v) { window.cancelAnimationFrame(v.frameRequest); v.animate = v.render = v.requestRender = () => {}; } } catch (e) { /* nothing to stop */ }
  try { if (stage.mouseObserver) stage.mouseObserver.dispose(); } catch (e) { /* already gone */ }
  stage.handleResize = () => {};   // the lab still listens for the window changing size
  const t0 = performance.now();
  const free = () => {
    if (stage.tasks && stage.tasks.count > 0 && performance.now() - t0 < 30000) { setTimeout(free, 500); return; }
    try { if (v && v.renderer && !v.renderer.getContext().isContextLost()) v.renderer.forceContextLoss(); } catch (e) { /* already lost */ }
    // the lab's listener for the window changing size still holds the stage: empty it, so that everything it held,
    // the drawing context with it, can be thrown away
    for (const k of Object.keys(stage)) { try { delete stage[k]; } catch (e) { /* keep it */ } }
    stage.handleResize = () => {};
  };
  setTimeout(free, 300);
}

/* What a lab saves, kept in the saved game: game.save.labs[instance][key]. Saved a moment later, not at every
   change, because the microscope saves where you are on the slide as you drag it. */
let saveTimer = 0;
const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => game.persist(), 600); };
export function flushLabSaves() { if (saveTimer) { clearTimeout(saveTimer); saveTimer = 0; game.persist(); } }
function labStore(instance) {
  return (k, v) => {
    const s = game.save;
    if (!s) return v === undefined ? null : undefined;
    const all = s.labs || (s.labs = {}), mine = all[instance] || (all[instance] = {});
    if (v === undefined) return mine[k] === undefined ? null : mine[k];
    mine[k] = v; saveSoon();
  };
}

function installLP() {
  const LP = window.LP || (window.LP = {});
  if (LP.gameHost) return LP;
  const kinds = {};
  Object.assign(LP, {
    gameHost: true, root: ROOT, h, lower, load, reducedMotion,
    config: Object.assign({ siteName: 'Launchpad for Next Generation Medicine' }, LP.config || {}),
    store: { get: (k, d) => { const v = labStore('_lp')(k); return v == null ? d : v; }, set: (k, v) => { labStore('_lp')(k, v); return true; }, del: (k) => labStore('_lp')(k, null) },
    Labs: { register(kind, fn) { kinds[kind] = fn; }, kinds }
  });
  return LP;
}

let seq = 0;

/**
 * Mount one of the course's labs (a key of LABS) into parent.
 * cfg: its settings (the course's, unless given). instance: where its state is kept in the saved game.
 * onEvent(name, value): called with every event the lab sends.
 * Returns { el, ready, failed(), show(), destroy() }: ready resolves with what the lab returned, once it is drawn.
 */
export function mountLab(key, { parent, cfg, instance, onEvent }) {
  const lab = LABS[key];
  const LP = installLP();
  const el = h('div', { class: 'lab lab-' + (lab ? lab.kind : 'missing') });
  parent.append(el);
  let emit = onEvent || (() => {}), result = null, broken = false, gone = false;
  const fail = (msg) => { broken = true; el.append(h('p', { class: 'lab-error' }, msg)); };
  const ready = (async () => {
    if (!lab) throw new Error('There is no lab ' + key + ' in the course.');
    await load(ROOT + 'assets/js/labs/common.js');
    await load(ROOT + 'assets/js/labs/' + lab.kind + '.js');
    const fn = LP.Labs.kinds[lab.kind];
    if (!fn) throw new Error('The ' + lab.kind + ' lab did not start.');
    const api = { emit: (name, value) => { if (!gone) emit(name, value); }, h, root: ROOT, slug: 'g' + (++seq), state: labStore(instance || key) };
    return (await fn(el, cfg || lab.config || {}, api)) || {};
  })().then((r) => {
    result = r;
    // the labs show their own message when they can't run (no WebGL, say), and return nothing to work with
    if (el.querySelector('.lab-error')) broken = true;
    return r;
  }).catch((e) => {
    console.error(e);
    fail(/Could not load/.test(e.message) ? 'This lab could not be loaded. Check your internet connection, then close this and try again.' : 'This lab stopped with an error: ' + e.message);
    return {};
  });
  return {
    el, ready,
    failed: () => broken,
    /** Put the lab back on screen in a new parent (it may have changed size while it was away). */
    show(newParent, onEv) {
      if (onEv) emit = onEv;
      if (newParent && el.parentElement !== newParent) newParent.append(el);
      ready.then(() => { if (!gone && result && result.onShow) { try { result.onShow(); } catch (e) { console.error(e); } } });
    },
    /** Take the lab off screen, keeping it as it is, to show it again later. */
    hide() { el.remove(); },
    destroy() {
      gone = true; el.remove();
      flushLabSaves();
      ready.finally(() => {
        const OSD = window.OpenSeadragon;
        if (OSD && OSD._viewers) for (const [vEl, v] of [...OSD._viewers]) if (vEl && el.contains(vEl)) { try { v.destroy(); } catch (e) { /* already gone */ } }
        for (const s of [...stages]) if (s.el && el.contains(s.el)) { retire(s.stage); stages.delete(s); }
        el.replaceChildren();
      });
    }
  };
}
