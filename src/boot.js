/* Loading the game, with a bar that says how much has arrived.

   The game is about eighty files with no build step: sixty-odd small modules, three fonts, the map and some
   portraits. On a slow connection they take a few seconds to arrive, and with nothing moving on the screen players
   think the game has crashed. So index.html shows a loading screen straight away, and this file fills its bar.

   src/preload.json (made by tools/build_preload.mjs) lists the files each screen needs, with their sizes, so the bar
   can say how much has arrived: it goes by how much of each comes over the network, so that it moves steadily. They
   are fetched here, all at once, and when the game then imports its modules the browser already has them. The title screen's files come first. The rest arrive while the player is on the
   title screen, so the game is usually ready by the time they start; if they're quicker than the network, the
   loading screen comes back until it is. The labs (labs/host.js) load their files the same way, with a bar of their
   own (ui/labpop.js).

   If the list can't be had, or a file can't be fetched, the game starts anyway: the bar is a help, not a gate. */

const loadingEl = typeof document !== 'undefined' ? document.getElementById('loading') : null;
const TEXT = { title: 'Loading the game', builder: 'Loading', quiz: 'Loading', game: 'Loading Cambridge' };
const STALL = 20000;   // ms with nothing arriving, after which whoever is waiting stops waiting and goes on without
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- the list of files ---------- */
let manifest = null, manifestPromise = null;
/** src/preload.json, once: { screens, groups, course }. Resolves to null if it can't be had. */
export function loadManifest() {
  if (!manifestPromise) manifestPromise = fetch('src/preload.json', { credentials: 'same-origin' })
    .then((r) => (r.ok ? r.json() : null)).then((m) => (manifest = m), () => null);
  return manifestPromise;
}
/** One of the labs' files (a path in course/), to preload from root: [path, size, size over the network]. */
export const courseFile = (root, path) => [root + path, ...((manifest && manifest.course && manifest.course[path]) || [0, 0])];

/* ---------- fetching, with progress ---------- */
const files = new Map();     // path -> { size, wire, got, done, promise, subs }: each file is fetched once
function want(path, size, wire, priority) {
  const known = files.get(path);
  if (known) return known;
  const f = { size: size || 0, wire: wire || size || 0, got: 0, done: false, subs: new Set() };
  const tell = () => { for (const s of f.subs) s(); };
  const opts = { credentials: 'same-origin' };
  if (priority) opts.priority = priority;
  f.promise = fetch(path, opts).then((r) => {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    // a size the list didn't know: the server's, if it isn't sending the file compressed
    if (!f.size && !r.headers.get('content-encoding')) f.size = f.wire = +r.headers.get('content-length') || 0;
    if (!r.body || !r.body.getReader) return r.arrayBuffer().then((b) => { f.got += b.byteLength; tell(); });
    const reader = r.body.getReader();
    const pump = () => reader.read().then((x) => { if (x.done) return null; f.got += x.value.byteLength; tell(); return pump(); });
    return pump();
  }).then(() => { f.done = true; tell(); }, (e) => {
    // not fatal: whatever needs the file asks for it again, and can say what went wrong
    console.warn('Launchpad: could not fetch ' + path + ' in advance (' + e.message + ')');
    f.done = true; files.delete(path); tell();
  });
  files.set(path, f);
  return f;
}

/**
 * Fetch files, telling onProgress(0 to 1) as they arrive. list: [[path, size, size over the network]] or [path].
 * Resolves when every one has arrived or failed, or when nothing has arrived for a while (the connection may have
 * died: then whatever needs the files can try for itself). priority: 'high' when someone is waiting, 'low' when not.
 */
export function preload(list, onProgress, priority) {
  const fs = list.map((x) => (Array.isArray(x) ? want(x[0], x[1], x[2], priority) : want(x, 0, 0, priority)));
  const weight = (f) => f.wire || 20000;   // a file of unknown size counts as an average one
  const total = fs.reduce((a, f) => a + weight(f), 0);
  return new Promise((resolve) => {
    let stall = 0;
    const finish = () => { clearTimeout(stall); for (const f of fs) f.subs.delete(report); resolve(); };
    function report() {
      clearTimeout(stall);
      stall = setTimeout(finish, STALL);
      if (!onProgress) return;
      let got = 0;
      for (const f of fs) got += f.done ? weight(f) : f.size ? weight(f) * Math.min(f.got / f.size, 0.98) : 0;
      onProgress(total ? Math.min(1, got / total) : 1);
    }
    for (const f of fs) f.subs.add(report);
    report();
    Promise.all(fs.map((f) => f.promise)).then(() => { report(); finish(); });
  });
}
/** Have all these files arrived? */
const arrived = (list) => list.every(([p]) => { const f = files.get(p); return f && f.done; });

/* ---------- the loading screen ---------- */
const bar = loadingEl && loadingEl.querySelector('.loading-bar i');
const pct = loadingEl && loadingEl.querySelector('.loading-pc');
const label = loadingEl && loadingEl.querySelector('.loading-t');
let booting = !!loadingEl, hideTimer = 0;
function setBar(p) {
  if (!loadingEl) return;
  const n = Math.floor(p * 100);
  bar.style.width = n + '%';
  pct.textContent = n + '%';
  loadingEl.setAttribute('aria-valuenow', String(n));
  loadingEl.setAttribute('aria-valuetext', n + '% loaded');
}
function showLoading(text) {
  if (!loadingEl || loadingEl.classList.contains('failed')) return;
  clearTimeout(hideTimer);
  label.textContent = text;
  loadingEl.setAttribute('aria-label', text);
  loadingEl.hidden = false;
  loadingEl.classList.remove('gone');
}
function hideLoading() {
  if (!loadingEl || loadingEl.hidden || loadingEl.classList.contains('failed')) return;
  booting = false;
  loadingEl.classList.add('gone');
  hideTimer = setTimeout(() => { loadingEl.hidden = true; }, 350);
}
const isUp = () => !!loadingEl && !loadingEl.hidden && !loadingEl.classList.contains('gone');

/** Something the game needs could not be had: say so, with a way to try again, instead of a bar that never ends. */
export function loadFailed() {
  if (!loadingEl) return;
  showLoading('The game could not load. Check your internet connection, then try again.');
  loadingEl.classList.add('failed');
  loadingEl.removeAttribute('aria-valuenow');
  loadingEl.removeAttribute('aria-valuetext');
  if (!loadingEl.querySelector('.loading-again')) {
    const again = document.createElement('button');
    again.type = 'button'; again.className = 'loading-again'; again.textContent = 'Try again';
    again.addEventListener('click', () => location.reload());
    loadingEl.querySelector('.loading-in').append(again);
    again.focus();
  }
}

/* ---------- screens ---------- */
/** The files a screen needs, from the list. */
async function screenFiles(screen) {
  const m = await loadManifest();
  if (!m || !m.screens || !m.screens[screen]) return [];
  return m.screens[screen].flatMap((g) => m.groups[g] || []);
}

/**
 * Make sure a screen's files have arrived before it is shown. If they take more than a moment, the loading screen
 * comes up with its bar (at the start of the game it is up already).
 */
export async function screenReady(screen) {
  const list = await screenFiles(screen);
  if (!list.length || arrived(list)) return;
  const text = TEXT[screen] || 'Loading';
  let up = booting, last = 0;
  if (up) showLoading(text);
  const timer = up ? 0 : setTimeout(() => { up = true; showLoading(text); setBar(last); }, 250);
  await preload(list, (p) => { last = p; if (up) setBar(p); }, 'high');
  clearTimeout(timer);
}

/** A screen has been put on the page: take the loading screen away once its pictures are ready to draw (the map). */
export function screenShown(root) {
  if (!isUp()) return;
  setBar(1);
  const imgs = root ? [...root.querySelectorAll('img')].filter((i) => i.loading !== 'lazy') : [];
  const ready = Promise.all(imgs.map((i) => (i.decode ? i.decode() : i.complete ? Promise.resolve()
    : new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); })).catch(() => null)));
  Promise.race([ready, sleep(4000)]).then(() => requestAnimationFrame(hideLoading));
}

/** While the player looks at the first screen, fetch what the others need: first the screen they are likely to
    go to next (first), then the rest. */
let restStarted = false;
export async function loadTheRest(first) {
  if (restStarted) return;
  restStarted = true;
  const m = await loadManifest();
  if (!m) return;
  const order = new Set([...((first && m.screens[first]) || []), ...Object.keys(m.groups)]);
  for (const g of order) await preload(m.groups[g] || [], null, 'low');
}

/* ---------- starting the game ---------- */
// The stylesheets are in the page, so the browser fetches them itself; the game's first screen needs them in place.
const styled = () => Promise.all([...document.querySelectorAll('link[rel="stylesheet"]')].filter((l) => !l.sheet)
  .map((l) => new Promise((r) => { l.addEventListener('load', r, { once: true }); l.addEventListener('error', r, { once: true }); })));

if (loadingEl) {
  (async () => {
    setBar(0);
    await loadManifest();
    // the title screen's files, or the game's if it is to open straight into it (?continue, for testing)
    await screenReady(new URLSearchParams(location.search).has('continue') ? 'game' : 'title');
    await Promise.race([styled(), sleep(STALL)]);
  })().catch((e) => console.error(e)).then(() => {
    // Until now the page has been in the computer's own font (index.html), because Safari fetches a page's font as
    // soon as it has the stylesheet, even with no words to show, and so would fetch it twice, alongside the bar.
    document.documentElement.classList.remove('booting');
    return import('./main.js');
  }).catch((e) => { console.error(e); loadFailed(); });
}
