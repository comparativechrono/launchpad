# Launchpad: Cambridge

A free browser game that goes with [Launchpad for Next Generation Medicine](https://nextgenmed.university), the
online course about the science and the careers of genomic medicine for students aged 14 to 18.

You spend a week in Cambridge shadowing the twelve people from the course. You build yourself in the same
drawing style as them, walk about the Medical School, the hospital's genomics laboratory and clinic, a drug
discovery lab on the Science Park, the Science Festival and the Genome Campus at Hinxton, and do the work they
do. Every task is built on the course's own questions and shows the A-level specification points it covers, and the
course's labs are in it too: microscopes with real slides of human tissue in a teaching laboratory, real molecules to
turn round in 3D, real ECGs and an organ bath.
Finish a guide's tasks to unlock their career file, follow five cases across the city, and finish with the whole
team in one meeting, deciding which change in a child's genome explains her condition.

Between tasks you can explore the city: the punt jam on the Backs, a cricket match on Parker's Piece, Newnham
College, the Botanic Garden, the Old Cavendish Laboratory and the Department of Genetics, where boards, exhibits and
short activities tell the early history of genetics in Cambridge, from William Bateson and Edith Saunders to
Rosalind Franklin, Francis Crick and James Watson. The cases pass through them too.

It is a second way into the same material as the course, not a replacement for it.

## Play it

The game is at <https://launchpad.nextgenmed.university/>.

To play it on your own computer, serve this folder over HTTP: the game is made of JavaScript modules, which
browsers won't load from a file opened directly.

```sh
cd launchpad
python3 -m http.server 8000
# then open http://localhost:8000
```

Nothing needs installing or building, and the game makes no network requests of its own. The microscope fetches
the parts of a slide it needs with range requests, as GitHub Pages allows; Python's simple server doesn't answer
those, so there the microscope downloads each whole slide instead (up to 15 MB), which works, but more slowly.

## What is in it

| | |
|---|---|
| **12 guides** | The twelve avatars from the course, as people you can talk to, each where they would really work. They have no names: they are called by their job, as in the course. |
| **15 places** | On a map of Cambridge drawn from OpenStreetMap, from the station to Hinxton, with insets for the Science Park, the Biomedical Campus and the Genome Campus. Five are places to explore, with no tasks of their own, though the cases pass through them; two only appear when a case needs them. |
| **28 rooms** | Lecture theatre, the Teaching Laboratory, the Genomic Laboratory on five floors joined by a lift, the clinic, a cystic fibrosis lab, a drug discovery lab, the Genome Campus and two institutes, the Science Festival with its news studio, a careers fair, a bike jam on Mill Road and the genomics meeting; and to explore, the Downing Site and the Department of Genetics, the Old Cavendish, the punt jam on the Backs (walk across the punts to the reporter stuck in the middle), Newnham College (its gardens, the long corridor, the library and Clough Hall), a cricket match on Parker's Piece, and the Botanic Garden with its genetics beds, maze, lake and glasshouses. |
| **5 landmarks** | King's College Chapel, the Eagle, the Mathematical Bridge, the Bridge of Sighs and the Fitzwilliam Museum, each with a card about it on the map. |
| **8 activities** | Just for interest, with no base pairs: Bateson, Saunders and Punnett's sweet peas; who did what in early genetics; a hundred years of the Cavendish; pairing bases as Watson and Crick did; women in Cambridge science, from Newnham's first students to degrees in 1948; Darwin's snapdragons; crossing plants by hand; the scorer's sums at the cricket. |
| **99 tasks** | 182 of the course's 247 questions, the twelve ethics labs, and hands-on steps: build the other strand of DNA, copy mRNA, translate codons, read a gel, find a changed base, mark every PAM, write SQL, filter a family's variants, fill in a Punnett square, and work in the course's labs. |
| **The course's labs** | The course's microscope, with a different slide at each of seven stations in the Teaching Laboratory on the Downing Site: five of human tissue from the GTEx project, a stage micrometer and a haemocytometer. Its 3D viewer, with six real structures from the Protein Data Bank on screens round the city. Three real ECGs from PhysioNet in Clinical Genetics, and a simulated organ bath. In a task, the course's steps tick themselves as you do them; anything can be opened just to look. |
| **5 cases** | A family's question about their new baby, which goes back to where the words of genetics began, at the Department of Genetics, Newnham and the Botanic Garden; an unusual haemoglobin, from heel-prick test to gene therapy and a film at the Old Cavendish; a teenager with cystic fibrosis, from his chest infection to the cricket pitch; a new virus, live on the evening news, with a reporter stuck in the punt jam; and a diagnosis for Maya, which opens once you have worked with eight guides. |
| **A tour** | On a new game the medical student shows you round: how the map works, the Genomic Laboratory and the Medical School. It can be skipped, and taken again from Settings. |
| **Your notebook** | Career files, every word you have met from the course glossary, and your saved game. |
| **A levels** | Every AQA and OCR point the tasks cover (biology, chemistry, computer science, maths, philosophy and religious studies), ticked off as you go. |

### How the course maps onto the game

| Module | Guide | Where you find them |
|---|---|---|
| 1 The code of life | Medical student | The Medical School, Downing Site |
| 2 Copying DNA | Laboratory technician | Genomic Laboratory, level 1: the PCR lab |
| 3 Reading DNA | Laboratory manager | Genomic Laboratory, level 2: the sequencing room |
| 4 Algorithms that read genomes | Bioinformatician | Genomic Laboratory, level 3: bioinformatics |
| 5 When one letter changes | Clinical scientist | Genomic Laboratory, level 4: the reporting office |
| 6 Families, inheritance and risk | Genetic counsellor | Clinical Genetics |
| 7 Cells, membranes and cystic fibrosis | Clinical lecturer | The Clinical School |
| 8 Medicines by design | Drug discovery scientist | A drug discovery lab, Cambridge Science Park |
| 9 Data, databases and genes | Biocurator | The Genome Campus: the data institute |
| 10 Rare disease and the whole genome | Consultant clinical geneticist | Clinical Genetics |
| 11 Editing the genome | PhD student | The Genome Campus: the research institute |
| 12 Outbreak! | Science communicator | The Science Festival, Market Square |

The microscope tasks of modules 1, 7, 8, 10, 11 and 12, and the organ bath of module 8, are at the stations of the
Teaching Laboratory on the Downing Site; the ECG of module 6 is in Clinical Genetics. Their guides tell you where.

## How it is built

A static site with no build step and no dependencies: HTML, CSS and JavaScript modules. It runs on GitHub Pages
as it is.

```
index.html              the page: the loading screen, then src/boot.js
src/
  boot.js               fetches the game's files with a loading bar, then starts main.js
  preload.json          the files each screen needs, and their sizes, for the bar (made by tools/build_preload.mjs)
  main.js               starts the game and moves between screens
  core/                 state.js (saving), audio.js (sounds made in the browser), util.js
  labs/                 host.js (runs the course's labs in the game), conditions.js (when a lab step ticks itself)
  avatar/               the avatar parts and drawing code (GPL-3.0, see below), and the twelve guides' looks
  world/                art.js (rooms, furniture, people), room.js (walking about), map.js and mapart.js (the city),
                        mapdata.js (made by tools/build_map.py: frames, names and where they go)
  ui/                   title.js, builder.js (make yourself), quiz.js, game.js (the game screen), tour.js (the
                        tour for new players), dialogue.js, challenge.js (a task), challenges/ (every kind of
                        step), labpop.js (the pop-up a lab opens in), views/ (the tabs)
  data/                 course.js (made from the course), tasks/ (one file per module), cases.js, rooms.js,
                        places.js, guides.js, progress.js (what is open and what comes next), fair.js,
                        landmarks.js, activities.js (things to do just for interest), tour.js (what the
                        medical student says on the tour, and what she points at), labs.js (the course's labs)
  styles/               base.css (the course's design tokens and components), game.css, labs.css
assets/                 fonts, the twelve avatars and the department logo, all from the course;
                        map/cambridge.svg, the drawing of the map (made by tools/build_map.py)
course/                 copied from the course by tools/copy_labs.py: its lab scripts, NGL and OpenSeadragon, and
                        the structures, slides and recordings the labs open (see course/README.md)
tools/                  import_course.py, copy_labs.py, build_map.py, build_preload.mjs, check.mjs, selftest.html,
                        labtest.html, mappreview.html
docs/                   DESIGN.md: how the game looks and why
```

Loading has a bar, so that no one on a slow connection thinks the game has stopped: before the title (the page
shows it at once, and `src/boot.js` fills it as the files arrive), again on the way into the game if a player gets
there before its files do (they are fetched while the title is on screen, so usually they are there first), and
over a lab the first time it opens (the microscope, the 3D viewer, the organ bath, the ECG). The bar goes by
`src/preload.json`, which lists each screen's files with their sizes; run `node tools/build_preload.mjs` after adding,
removing or changing files (`check.mjs` says when it is out of date, and `copy_labs.py` runs it itself).

Rooms are drawn in a three-quarter view: the floor, walls and wall decorations are one SVG; every piece of
furniture and every person is a sprite of its own, stacked by where it stands, so you can walk behind a bench.
You can walk with the arrow keys or WASD, or click or tap where you want to go (routes are found with A\*).
`docs/DESIGN.md` has more.

## Changing the content

**A task** lives in `src/data/tasks/mNN.js` (or `src/data/cases.js` for case steps). It names its guide, title,
subjects (`strands`), base pairs, specification points, a short brief, its steps and a line for afterwards. A
step is either a question from the course, `{ q: 'm5-mrna' }`, or one of the step types in
`src/ui/challenges/` (`mcq`, `multi`, `num`, `short`, `info`, `order`, `sort`, `strand`, `codons`, `gel`, `tap`,
`sql`, `filter`, `punnett`, `ethics`, `lab`). Add `at: 'object-id'` to put a task on a thing in a room rather than
with its guide.

**A step in one of the course's labs** names the lab and the course's steps to do in it, by their ids in the course
(`data-task`), and they tick themselves as the course's do:
`{ type: 'lab', lab: 'm08:liver', text: '<p>…</p>', todo: ['m8-liv-pt', 'm8-liv-cv'] }`. The labs are `LABS` in
`src/data/course.js` (the module and the lab's name in its page), and their steps `LAB_STEPS`; `slide` puts only
one slide on the microscope. A thing in a room opens a lab just to look with `lab: { key, slide, label }`
(`src/data/labs.js` has the details).

**A room** lives in `src/data/rooms.js`: its size, floor and walls, wall decorations, furniture, people (with the
points they walk between, and for anyone who isn't a guide, a `hairStyle` of short, bob, bun, long or curly if you
don't want it left to chance), things you can look at, and its doors. A door can be in the near wall, the back wall
(`side: 'back'`) or a side wall (`side: 'left'` or `'right'`, with a `y` and a height). Water can only be crossed on a
deck: a bridge, a boardwalk, or a punt marked `deck: true`. A building on several floors has a lift: `LIFTS`, at the
end of the file, lists its floors from the bottom up, and each floor has lift doors on the wall and a door
`{ lift: id, side: 'back' }`. A room can change once a case step is done: `cleared: { when: 'task-id', ... }` replaces
whatever it lists (the punt jam clears this way).

**A place** lives in `src/data/places.js`, at its longitude and latitude (and the inset it is drawn in, if it isn't
in the city). A place with `explore: true` has no tasks of its own, just people to talk to, things to read and
activities, though a case step can be set there with `at`. **A landmark**
lives in `src/data/landmarks.js`, and **an activity** (a task just for interest, which earns no base pairs and is
not recorded) in `src/data/activities.js`, on a thing in a room.

**The map** is drawn from OpenStreetMap by `tools/build_map.py`, which writes `assets/map/cambridge.svg` (the
drawing, with no words) and `src/world/mapdata.js` (the frames, and every name with where it goes). The game prints
the names, landmarks and pins on top, and hides a name while a pin covers it. To draw it again, for instance after
moving a place, adding a landmark or changing the colours (this needs Python 3 with `pyosmium` and `shapely`, and
the Cambridge extract from [BBBike](https://download.bbbike.org/osm/bbbike/Cambridge/)):

```sh
pip install osmium shapely
python3 -I tools/build_map.py path/to/Cambridge.osm.pbf
```

The builder keeps the map's own names away from pins and landmarks, so run it again whenever one moves. The
extract doesn't reach Hinxton, so that inset is drawn from shapes traced by hand (`HINXTON` in the builder).
`http://localhost:8000/tools/mappreview.html?s=1&x=800&y=600` shows the map at any scale and position, with every
name.

**The course content** in `src/data/course.js` is generated from the course website: the questions, model
answers, glossary, ethics labs, career pages and specification points. Don't edit it by hand. When the course
changes, regenerate it from a copy of the `nextgenmed` repository (this needs Python 3 and Node.js):

```sh
python3 tools/import_course.py ../nextgenmed
python3 tools/copy_labs.py ../nextgenmed     # the labs' scripts, libraries, slides, structures and recordings
```

**Check your changes** before you publish them:

```sh
node tools/build_preload.mjs   # if you have added, removed or changed any of the game's files: the loading bar's list
node tools/check.mjs   # every question, task, case, room, door, lift, person and tour step points at something real
```

Then serve the folder and open `http://localhost:8000/tools/selftest.html`. It checks that the words on every
sign, poster, board and label fit the shape they are written on, then plays every task in the game, choosing the
right answers, and lists anything that doesn't fit or can't be finished. On the way it checks that each base pair's
hydrogen bonds sit exactly between its two bases (three for G and C, two for A and T), and that two sequences being
compared line up base for base, that a conversation waits for Next after every line, the last one too, and that
a simple chat ends with one press on Thanks but not with a double click. It doesn't touch your saved game.
`check.mjs` also makes sure no writing on a wall is hidden behind the furniture in front of it, and that from
every way into a room you can walk to every person, thing and door in it, on the same grid the game uses. While you
work on a room, `http://localhost:8000/?continue&room=lab-pcr` opens it directly (once you have a saved game).
`check.mjs` also checks that every lab step waits for something its lab really does, and that every file a lab
opens has been copied; `http://localhost:8000/tools/labtest.html` opens every lab, does one thing in it, checks that
the lab tells the game, and checks that it is tidied away when it closes.

## Publishing

The game is served by GitHub Pages straight from the `main` branch (**Settings → Pages**: deploy from a branch,
`main`, `/ (root)`), at the custom domain in `CNAME`, so anything pushed to `main` is live a minute or two later.
Keep the `CNAME` file: it holds the domain. The empty `.nojekyll` file tells GitHub Pages to serve the files as
they are.

## Privacy and accessibility

- No accounts, no analytics, no cookies, and nothing loaded from anywhere else. Your game is saved in your browser
  (local storage), and the notebook can download it as a file and load it again on another computer.
- Everything can be done from the keyboard: arrow keys or WASD to walk, E or Enter to talk (and Enter for each
  next line), Tab to move between people and things, M for the map, Escape to close a box. Every line of a
  conversation waits for the player, so no one is hurried.
- The labs are the course's, with its keyboard controls. In a task, once a lab is open, every step can be ticked
  by hand, for anyone who can't use it, and a browser that can't draw 3D graphics can carry on without it.
- Settings for text size, sound, reduced motion (also taken from your system setting) and the typewriter effect.
- Links to other sites open in a new tab (and say so to screen readers), so the game stays where you left it.
- Fonts and colours are the course's: Atkinson Hyperlegible Next for reading, and colours are never the only way
  to tell things apart.

## Licence

The game as a whole is free software under the **GNU General Public Licence v3** (`LICENSE`), because it is
built on the avatar maker from the course website, which is a derivative of
[Avatar Maker by favrora](https://github.com/favrora/Avatar-Maker) and is GPL-3.0. The player builds themselves
with those drawings, and the guides are drawn with them, so they can't be kept apart as they are on the course
website. If you want to reuse the rest of the code under a more permissive licence, the avatar drawings would
have to be replaced first: they are confined to `src/avatar/parts.js`.

- **Course content** (the questions, model answers, glossary, ethics labs and career pages in
  `src/data/course.js`, and the twelve avatars in `assets/img/avatars/`) is © 2026 University of Cambridge,
  licensed under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) by Launchpad
  for Next Generation Medicine.
- **The game's own writing** (tasks, cases, rooms, conversations) is © 2026 University of Cambridge, CC BY 4.0
  in the same way, with credit to Launchpad for Next Generation Medicine.
- Pieces of code copied from the course website (the number marking in `src/ui/challenges/questions.js`, and the
  design tokens and components in `src/styles/base.css`) were MIT-licensed there and keep that notice.
- The course's lab scripts in `course/assets/js/labs/`, and the lab styles copied into `src/styles/labs.css`, are
  MIT-licensed there and keep that notice. NGL Viewer (MIT) and OpenSeadragon (BSD 3-clause) keep their licences
  beside them in `course/assets/vendor/`; the structures, slides and recordings are credited in `THIRD_PARTY.md`.
- The fonts are under the SIL Open Font Licence, and the department logo is not licensed for reuse.
- **Map data** © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the
  [Open Database Licence](https://opendatacommons.org/licenses/odbl/). `assets/map/cambridge.svg` and
  `src/world/mapdata.js` are made from it, and the data in them stays under the ODbL.

`THIRD_PARTY.md` lists everything that came from someone else.

## Credits

Developed by [three and a half productions](https://threeandahalf.games/) for Launchpad for Next Generation
Medicine, a widening participation programme of the Department of Genomic Medicine, University of Cambridge. The game grew out of *Datascape: Cambridge*, an earlier workplace simulator,
and follows the course's character sheet and brand rules. Corrections are welcome: open an issue.
