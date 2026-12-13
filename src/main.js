/* Launchpad: Cambridge. Starts the game and moves between its screens: the title, the character creator,
   the careers quiz and the game itself (the map, the places and the notebook). */
import { game, applySettings } from './core/state.js';
import { bus } from './core/util.js';
import { screenReady, screenShown, loadTheRest, loadFailed } from './boot.js';

const app = document.getElementById('app');
let current = null, asked = 0;

const SCREENS = {
  title: () => import('./ui/title.js'),
  builder: () => import('./ui/builder.js'),
  quiz: () => import('./ui/quiz.js'),
  game: () => import('./ui/game.js')
};

export async function show(name, opts = {}) {
  const ticket = ++asked;
  let mod;
  try {
    await screenReady(name);   // with the loading bar, if the screen's files are still on their way (boot.js)
    mod = await SCREENS[name]();
  } catch (e) {
    // a file that would not come (the connection went, say): better to say so than to do nothing
    console.error(e);
    loadFailed();
    return;
  }
  if (ticket !== asked) return;   // another screen was asked for while this one loaded (a second click): that one wins
  if (current && current.unmount) current.unmount();
  app.innerHTML = '';
  app.className = 'screen-' + name;
  const root = document.createElement('div');
  root.className = 'screen ' + name;
  app.append(root);
  current = mod.mount(root, Object.assign({ show }, opts)) || {};
  window.scrollTo(0, 0);
  screenShown(root);
  bus.emit('screen', name);
}

async function boot() {
  applySettings();
  // boot.js has fetched the fonts already: have them ready before the first screen, so that its words don't jump
  const fonts = document.fonts && document.fonts.load
    ? Promise.all(["800 1em 'Recursive'", "1em 'Atkinson Hyperlegible Next'"].map((f) => document.fonts.load(f))).catch(() => null) : null;
  await Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]);
  // Open straight into the game with ?continue, which is handy when testing.
  const q = new URLSearchParams(location.search);
  if (q.has('continue') && game.hasSave()) await show('game', { room: q.get('room') || null, zoom: +q.get('zoom') || null });
  else await show('title');
  // the other screens' files, while the player reads the first one: the game's first for someone with a game to go
  // back to, the character creator's for someone new
  loadTheRest(game.hasSave() ? 'game' : 'builder');
}

// Links to other sites open in a new tab, so that the game stays where the player left it. The game's own links say
// so (outLink in core/util.js); this catches the rest, such as the sources and licences in the course's labs.
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || a.target || a.hasAttribute('download') || !/^https?:$/.test(a.protocol) || a.origin === location.origin) return;
  a.target = '_blank';
  a.rel = (a.rel + ' noopener').trim();
});

window.addEventListener('error', (e) => { console.error('Launchpad error:', e.message); });
boot().catch((e) => { console.error(e); loadFailed(); });
