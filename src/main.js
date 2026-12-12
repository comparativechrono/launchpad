/* Launchpad: Cambridge. Starts the game and moves between its screens: the title, the character creator,
   the careers quiz and the game itself (the map, the places and the notebook). */
import { game, applySettings } from './core/state.js';
import { bus } from './core/util.js';

const app = document.getElementById('app');
let current = null;

const SCREENS = {
  title: () => import('./ui/title.js'),
  builder: () => import('./ui/builder.js'),
  quiz: () => import('./ui/quiz.js'),
  game: () => import('./ui/game.js')
};

export async function show(name, opts = {}) {
  const mod = await SCREENS[name]();
  if (current && current.unmount) current.unmount();
  app.innerHTML = '';
  app.className = 'screen-' + name;
  const root = document.createElement('div');
  root.className = 'screen ' + name;
  app.append(root);
  current = mod.mount(root, Object.assign({ show }, opts)) || {};
  window.scrollTo(0, 0);
  bus.emit('screen', name);
}

async function boot() {
  applySettings();
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  await Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1500))]);
  // Open straight into the game with ?continue, which is handy when testing.
  const q = new URLSearchParams(location.search);
  if (q.has('continue') && game.hasSave()) show('game', { room: q.get('room') || null, zoom: +q.get('zoom') || null });
  else show('title');
}

window.addEventListener('error', (e) => { console.error('Launchpad error:', e.message); });
boot();
