# Launchpad: Cambridge

A free browser game that goes with [Launchpad for Next Generation Medicine](https://nextgenmed.university), the
online course about the science and the careers of genomic medicine for students aged 14 to 18.

You spend a week in Cambridge shadowing the twelve people from the course. You build yourself in the same
drawing style as them, walk about the Medical School, the hospital's genomics laboratory and clinic, a drug
discovery lab on the Science Park, the Science Festival and the Genome Campus at Hinxton, and do the work they
do. Every task is built on the course's own questions and shows the A-level specification points it covers.
Finish a guide's tasks to unlock their career file, follow five cases across the city, and finish with the whole
team in one meeting, deciding which change in a child's genome explains her condition.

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

Nothing needs installing or building, and the game makes no network requests of its own.

## What is in it

| | |
|---|---|
| **12 guides** | The twelve avatars from the course, as people you can talk to, each where they would really work. They have no names: they are called by their job, as in the course. |
| **10 places** | On a hand-drawn map of Cambridge, from the station to Hinxton. Two of them only appear when a case needs them. |
| **16 rooms** | Lecture theatre, four laboratory rooms off one corridor, the clinic, a cystic fibrosis lab, a drug discovery lab, the Genome Campus and two institutes, the Science Festival with its news studio, a careers fair, a bike jam on Mill Road and the genomics meeting. |
| **83 tasks** | 150 of the course's 209 questions, the twelve ethics labs, and hands-on steps: build the other strand of DNA, copy mRNA, translate codons, read a gel, find a changed base, mark every PAM, write SQL, filter a family's variants, fill in a Punnett square. |
| **5 cases** | A family's question about their new baby; an unusual haemoglobin, from heel-prick test to gene therapy; a teenager's chest infection and the medicines that treat cystic fibrosis; a new virus, live on the evening news; and a diagnosis for Maya, which opens once you have worked with eight guides. |
| **Your notebook** | Career files, every word you have met from the course glossary, and your saved game. |
| **A levels** | Every AQA and OCR point the tasks cover (biology, chemistry, computer science, maths, philosophy and religious studies), ticked off as you go. |

### How the course maps onto the game

| Module | Guide | Where you find them |
|---|---|---|
| 1 The code of life | Medical student | The Medical School, Downing Site |
| 2 Copying DNA | Laboratory technician | Genomic Laboratory: the PCR lab |
| 3 Reading DNA | Laboratory manager | Genomic Laboratory: the sequencing room |
| 4 Algorithms that read genomes | Bioinformatician | Genomic Laboratory: bioinformatics |
| 5 When one letter changes | Clinical scientist | Genomic Laboratory: the reporting office |
| 6 Families, inheritance and risk | Genetic counsellor | Clinical Genetics |
| 7 Cells, membranes and cystic fibrosis | Clinical lecturer | The Clinical School |
| 8 Medicines by design | Drug discovery scientist | A drug discovery lab, Cambridge Science Park |
| 9 Data, databases and genes | Biocurator | The Genome Campus: the data institute |
| 10 Rare disease and the whole genome | Consultant clinical geneticist | Clinical Genetics |
| 11 Editing the genome | PhD student | The Genome Campus: the research institute |
| 12 Outbreak! | Science communicator | The Science Festival, Market Square |

## How it is built

A static site with no build step and no dependencies: HTML, CSS and JavaScript modules. It runs on GitHub Pages
as it is.

```
index.html              the page: loads src/main.js
src/
  main.js               starts the game and moves between screens
  core/                 state.js (saving), audio.js (sounds made in the browser), util.js
  avatar/               the avatar parts and drawing code (GPL-3.0, see below), and the twelve guides' looks
  world/                art.js (rooms, furniture, people), room.js (walking about), map.js and mapart.js (the city)
  ui/                   title.js, builder.js (make yourself), quiz.js, game.js (the game screen),
                        dialogue.js, challenge.js (a task), challenges/ (every kind of step), views/ (the tabs)
  data/                 course.js (made from the course), tasks/ (one file per module), cases.js, rooms.js,
                        places.js, guides.js, progress.js (what is open and what comes next), fair.js
  styles/               base.css (the course's design tokens and components), game.css
assets/                 fonts, the twelve avatars and the department logo, all from the course
tools/                  import_course.py, check.mjs, selftest.html
docs/                   DESIGN.md: how the game looks and why
```

Rooms are drawn in a three-quarter view: the floor, walls and wall decorations are one SVG; every piece of
furniture and every person is a sprite of its own, stacked by where it stands, so you can walk behind a bench.
You can walk with the arrow keys or WASD, or click or tap where you want to go (routes are found with A\*).
`docs/DESIGN.md` has more.

## Changing the content

**A task** lives in `src/data/tasks/mNN.js` (or `src/data/cases.js` for case steps). It names its guide, title,
subjects (`strands`), base pairs, specification points, a short brief, its steps and a line for afterwards. A
step is either a question from the course, `{ q: 'm5-mrna' }`, or one of the step types in
`src/ui/challenges/` (`mcq`, `multi`, `num`, `short`, `info`, `order`, `sort`, `strand`, `codons`, `gel`, `tap`,
`sql`, `filter`, `punnett`, `ethics`). Add `at: 'object-id'` to put a task on a thing in a room rather than with
its guide.

**A room** lives in `src/data/rooms.js`: its size, floor and walls, wall decorations, furniture, people (with the
points they walk between), things you can look at, and its doors.

**The course content** in `src/data/course.js` is generated from the course website: the questions, model
answers, glossary, ethics labs, career pages and specification points. Don't edit it by hand. When the course
changes, regenerate it from a copy of the `nextgenmed` repository (this needs Python 3 and Node.js):

```sh
python3 tools/import_course.py ../nextgenmed
```

**Check your changes** before you publish them:

```sh
node tools/check.mjs   # every question, task, case, room, door and person points at something real
```

Then serve the folder and open `http://localhost:8000/tools/selftest.html`. It checks that the words on every
sign, poster, board and label fit the shape they are written on, then plays every task in the game, choosing the
right answers, and lists anything that doesn't fit or can't be finished. It doesn't touch your saved game.
`check.mjs` also makes sure no writing on a wall is hidden behind the furniture in front of it. While you
work on a room, `http://localhost:8000/?continue&room=lab-pcr` opens it directly (once you have a saved game).

## Publishing

The game is served by GitHub Pages straight from the `main` branch (**Settings → Pages**: deploy from a branch,
`main`, `/ (root)`), at the custom domain in `CNAME`, so anything pushed to `main` is live a minute or two later.
Keep the `CNAME` file: it holds the domain. The empty `.nojekyll` file tells GitHub Pages to serve the files as
they are.

## Privacy and accessibility

- No accounts, no analytics, no cookies, and nothing loaded from anywhere else. Your game is saved in your browser
  (local storage), and the notebook can download it as a file and load it again on another computer.
- Everything can be done from the keyboard: arrow keys or WASD to walk, E or Enter to talk, Tab to move between
  people and things, M for the map, Escape to close a box.
- Settings for text size, sound, reduced motion (also taken from your system setting) and the typewriter effect.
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
- The fonts are under the SIL Open Font Licence, and the department logo is not licensed for reuse.

`THIRD_PARTY.md` lists everything that came from someone else.

## Credits

Made for Launchpad for Next Generation Medicine, a widening participation programme of the Department of Genomic
Medicine, University of Cambridge. The game grew out of *Datascape: Cambridge*, an earlier workplace simulator,
and follows the course's character sheet and brand rules. Corrections are welcome: open an issue.
