/* Writes src/preload.json: the files each screen of the game needs, with their sizes, so that the loading bar
   (src/boot.js) can say how much has arrived; and the size of every file in course/, for the labs' loading bars.

     node tools/build_preload.mjs

   Run it after adding, removing or changing the game's files: tools/check.mjs says when it is out of date, and
   tools/copy_labs.py runs it after copying the labs.

   Each file has two sizes: its own, which is what the browser counts as it arrives (it unpacks what the server
   compresses), and about how much of it comes over the network, which is less for the text files that the server
   compresses (GitHub Pages compresses scripts, JSON, CSS and SVG). The bar goes by the second, so that it moves
   steadily: the course's text, say, is a big file that arrives quickly.

   There is a group of files for each screen, in the order a new player meets them: the title, the character
   creator (builder), the careers quiz and the game itself. Each group holds what its screen imports, directly or
   not, that an earlier group hasn't got, and the pictures and fonts it shows first. The game's group also holds the
   modules it imports only when they're needed (the notebook's tabs, the certificate), so they are there in time. */
import { readFileSync, writeFileSync, statSync, readdirSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, posix } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'src/preload.json';
const rel = (p) => relative(ROOT, p).split('\\').join('/');
const size = (p) => statSync(join(ROOT, p)).size;
// [its size, about how much of it comes over the network]: the files the server compresses, compressed as it would
const PACKED = /\.(m?js|json|css|svg|html|txt|md|xml)$/i;
const sizes = (p) => { const n = size(p); return [n, PACKED.test(p) && n > 1024 ? gzipSync(readFileSync(join(ROOT, p)), { level: 6 }).length : n]; };

// imports in a module: import … from '…', import '…', export … from '…', and import('…')
const STATIC = /(?:^|[;\s])(?:import|export)\s+(?:[\w*{}\s,$]+?\s+from\s+)?['"](\.{1,2}\/[^'"]+)['"]/g;
const DYNAMIC = /\bimport\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g;
function importsOf(file) {
  const src = readFileSync(join(ROOT, file), 'utf8'), dir = posix.dirname(file);
  const take = (re) => [...src.matchAll(re)].map((m) => posix.normalize(posix.join(dir, m[1]))).filter((p) => existsSync(join(ROOT, p)));
  return { statics: take(STATIC), dynamics: take(DYNAMIC) };
}
/** Everything a module needs before it runs: itself and its static imports, all the way down. */
function closure(entries, seen = new Set()) {
  const out = [];
  const visit = (f) => { if (seen.has(f)) return; seen.add(f); out.push(f); for (const g of importsOf(f).statics) visit(g); };
  entries.forEach(visit);
  return out;
}

// the screens, as src/main.js names them: title: () => import('./ui/title.js')
const main = readFileSync(join(ROOT, 'src/main.js'), 'utf8');
const SCREENS = [...main.matchAll(/(\w+):\s*\(\)\s*=>\s*import\(\s*'\.\/([^']+)'\s*\)/g)].map((m) => [m[1], 'src/' + m[2]]);
const FLOW = ['title', 'builder', 'quiz', 'game'];
SCREENS.sort((a, b) => FLOW.indexOf(a[0]) - FLOW.indexOf(b[0]));

// what the screens show before anything else: the fonts (base.css), the logo and the guides' small portraits on
// the title; the map, and the medical student's portrait for the tour, in the game, with the italic fonts, which
// the title hasn't any words in
const css = readFileSync(join(ROOT, 'src/styles/base.css'), 'utf8');
const fonts = [...new Set([...css.matchAll(/url\('\.\.\/\.\.\/(assets\/fonts\/[^']+)'\)/g)].map((m) => m[1]))];
const italic = fonts.filter((f) => /italic/.test(f));
const small = readdirSync(join(ROOT, 'assets/img/avatars')).filter((f) => f.endsWith('-160.webp')).sort().map((f) => 'assets/img/avatars/' + f);
const mapImg = readFileSync(join(ROOT, 'src/world/mapart.js'), 'utf8').match(/MAP_IMG = '([^']+)'/)[1];
const ASSETS = {
  title: [...fonts.filter((f) => !italic.includes(f)), 'assets/img/brand/ucam-genomic-medicine-white.png', ...small],
  game: [mapImg, 'assets/img/avatars/medical-student-480.webp', ...italic]
};

/** A screen's modules: what it imports, and for the game, what it imports later too. */
function modulesOf(name, file, seen) {
  const mods = closure(name === 'title' ? ['src/main.js', file] : [file], seen);
  if (name === 'game') {
    // the modules the game imports only when they're needed (the notebook's tabs), so they arrive in good time
    let more = true;
    while (more) {
      more = false;
      for (const f of [...mods]) for (const d of importsOf(f).dynamics) if (!seen.has(d)) { mods.push(...closure([d], seen)); more = true; }
    }
  }
  return mods;
}
const seen = new Set(['src/boot.js']);   // boot.js loads everything else, so it is already here
const groups = {}, screens = {};
for (const [name, file] of SCREENS) groups[name] = [...modulesOf(name, file, seen), ...(ASSETS[name] || [])].map((p) => [p, ...sizes(p)]);
// the groups each screen needs: the game needs the avatars of the character creator too, for one
for (const [name, file] of SCREENS) {
  const mine = new Set([...modulesOf(name, file, new Set(['src/boot.js'])), ...(ASSETS[name] || [])]);
  screens[name] = Object.keys(groups).filter((g) => g === 'title' || groups[g].some(([p]) => mine.has(p)));
}

// every file the labs may open, by its path in course/
const course = {};
const walk = (d) => {
  for (const e of readdirSync(join(ROOT, d), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const p = d + '/' + e.name;
    if (e.isDirectory()) walk(p); else if (e.name !== 'README.md') course[p.slice('course/'.length)] = sizes(p);
  }
};
if (existsSync(join(ROOT, 'course'))) walk('course');

export function build() {
  return { about: 'Made by tools/build_preload.mjs: the files each screen needs, as [path, size, size over the network], for the loading bar (src/boot.js). Run it again after changing the game\'s files.',
    screens, groups, course };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const data = build();
  writeFileSync(join(ROOT, OUT), JSON.stringify(data, null, 1) + '\n');
  const kb = (g, i) => Math.round(g.reduce((a, f) => a + f[i], 0) / 1024);
  console.log(`${OUT}: ` + Object.entries(data.groups).map(([k, g]) => `${k} ${g.length} files, ${kb(g, 1)} KB (${kb(g, 2)} KB to send)`).join('; ') + `; ${Object.keys(data.course).length} files in course/.`);
}
