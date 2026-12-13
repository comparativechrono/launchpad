# How the game looks and works, and why

## One look with the course

The game uses the course website's design tokens, fonts and components (`src/styles/base.css`), so moving from a
module to the game and back feels like one thing. It follows the rules in the course's character sheet and brand
notes (`nextgenmed/video-scripts/02-character-sheet.md` and `03-brand-and-assets.md`):

- **Colours.** Ink `#13223b` on paper `#fbfdff`; the sky-blue disc `#65c9ff` behind every avatar; the subjects
  in the colours genome browsers give the bases: biology green, chemistry blue, computer science orange,
  maths red, and ethics violet. Bases are always A green, C blue, G orange, T and U red.
- **Type.** Recursive for headings and for DNA sequences, Atkinson Hyperlegible Next for reading.
- **The helix is right-handed** and its strands run in opposite directions: on the title screen, in the
  models on the benches and on the posters. Every model and poster is drawn by one function, so they all agree:
  the strand in front rises from lower left to upper right, and each rung is a base pair coloured base by base,
  A with T and G with C. Where you build a strand yourself, each pair's hydrogen bonds (two for A–T, three for
  G–C) are drawn exactly between its two bases.
- **The guides have no names.** They are called by their job, as in the course. Patients and families are
  invented and are never drawn with faces: they are coloured figures, with one of five hair styles (short, a bob,
  a bun, long or curly), chosen for each person or left to chance.
- **Labs look like genomics labs.** Gloves at the bench, never at a desk; no lab coats in the clinic; sequencers
  are plain grey-blue boxes with a screen and a drawer; no Petri dishes or bubbling flasks in a genomics lab.
- **No logos** except Launchpad's and the department's, which is shown white on the dark title screen with clear
  space round it, never stretched or recoloured. Companies, products and programmes in the game are invented or
  generic: "a drug discovery lab", "the evening news", "the short-read sequencer".

## Screens

**Loading** has a bar wherever there can be a wait, because a game that sits still while it loads looks as if it
has crashed. The page is itself a loading screen, in the course's ink blue with the helix of the tab's icon turning
slowly, drawn at once in the computer's own fonts (the game's are among what it is waiting for): "Loading the
game", and how much has arrived, in per cent. The bar goes by how much of each file has to come over the network,
so it moves steadily rather than leaping for the text and crawling for the pictures. When the title screen's files
are here the title appears, and the rest arrive while you read it, so by the time you press Continue, or have made
yourself, they are usually here too; if not, the loading screen comes back, "Loading Cambridge", until they are,
and goes once the map is drawn. A lab gets a bar of its own the first time it opens ("Loading the microscope"),
then "Nearly ready…" while it draws its first view. If a file can't be had, the game says so, with a button to try
again, instead of a bar that never ends. `src/boot.js` does this, from the list of files in `src/preload.json`.

**The title screen** is a night view of Cambridge: King's College Chapel and Great St Mary's against the stars, a
punt on the river and a cyclist going past. Beside it a right-handed double helix turns slowly, with the twelve
guides as beads on it. The tagline is the course's question: who will you become?

**Making yourself** uses the course's avatar maker, rebuilt for the game: the same drawings, and a full-length
figure beside the portrait so you can see yourself as you will walk about. Presets dress you for the lab, the
clinic or a desk. You choose a favourite subject: tasks that use it earn 20% more.

**A five-question quiz** (which you can skip) suggests three guides to start with. Their places get a star.

**The tour** comes next, on a new game. The medical student meets you off the train and shows you round: how the
map works (you at the station, dragging and zooming, what a pin's faces and number mean, and the boxes for places
out of town), then the Genomic Laboratory on the Biomedical Campus (walking, talking to someone, the lift and what
`!` means), then the Medical School on the Downing Site (the doors, and things with `i` to read), and back to the
map for the bar along the top. It ends on the map, where the game carries on as normal. It is short (seventeen
steps, most of them a sentence or two) and you learn by doing: she asks you to choose a place, go in, walk, talk to
someone or go back to the map, and waits until you have. A ring points at what she is talking about, with the rest
of the screen dimmed a little (not round a card, which is there to be read); her box keeps clear of the ring, of
you, and of a card you have opened, at the top or the foot of the screen, or down one side on a phone held
sideways. In a room she walks beside you, and the view keeps what she points at in sight as well as you. While it
runs, only the place she is heading for can be entered from the map; anywhere you reach another way (through the
Cases tab) she calls a detour, and picks up again when you are back on the map. You can skip it at any point
(skipping at the start shows the welcome box instead), it carries on where it was after a reload, and it can be
taken again from Settings. Afterwards, when you first talk to her in the lecture theatre, she doesn't introduce
herself all over again. What she says, and what each step points at, is in `src/data/tour.js`, which
`tools/check.mjs` checks against the rooms and places.

**The map** is drawn from OpenStreetMap by `tools/build_map.py`, so every street, building, college, green and
stretch of river is where it really is: the city at 800 pixels to the kilometre with north at the top, and three
insets on cards beside it, each at its own scale with its own scale bar and north arrow: the Science Park, the
Biomedical Campus (drawn larger, with its own roads named) and the Genome Campus at Hinxton, which the extract
doesn't reach and is traced by hand from the OpenStreetMap map. The drawing has no words in it; the game prints
the names on top in the course's fonts, in three tiers that appear as you zoom in (river, commons, districts and
the station first; then colleges, parks and main roads; then every named street). The builder places each name
where it fits without touching another, keeps it clear of pins, landmarks and inset scale bars, and never prints
the same street name twice close together. College buildings are drawn in stone, the hospital in lilac, churches
darker, and the rest of the city in grey-blue, each with a little wall below so the streets have depth. Trees,
punts on the Cam, cows on Midsummer Common and Coe Fen, and a train at the station make it feel lived in. A key
card under the insets explains the symbols and carries the OpenStreetMap credit, which also sits in the corner of
the map at every zoom.

You can drag and zoom it. Each place shows who works there, how many tasks are ready, and whether a case continues
there; choose one and you travel there. The map opens on the city and the campuses with every label in view, and
can always be panned far enough to bring a label at the edge into view. Labels keep their size as you zoom, so each
one goes below its building if there's room and otherwise beside or above it, wherever it touches nothing else;
zoomed right out, the guides' faces are left off. A map name or landmark that a pin would cover at the current
zoom fades out until you zoom in far enough for both to fit.

**Places to explore** have a round violet badge instead of a building: the punt jam on the Backs (back from
Datascape), a cricket match on Parker's Piece (also from Datascape), Newnham College, the Old Cavendish Laboratory
and the Botanic Garden. They have no tasks of their own: just people to talk to, boards and exhibits to read and
activities to try. The cases pass through them, though, so each has a case step on something in it. **Landmarks**
are badges printed on the map (King's College Chapel, the Eagle, the Mathematical Bridge, the Bridge of Sighs and
the Fitzwilliam Museum); choose one for a card about it. The Downing Site leads to the Medical School and to the
Department of Genetics, whose boards tell its early history: William Bateson, who named genetics in 1905, Edith
Saunders, and Reginald Punnett, its first professor in 1912, with Archibald Garrod's paper of 1902 on a rare
recessive condition. At Newnham the boards are about Saunders, who studied and taught there, the Newnham
Mendelians and Rosalind Franklin, a student there from 1938, and the library has Bateson and Saunders' report of
1902, where the words allelomorph, heterozygote and homozygote were first used. At the Botanic Garden, where
Bateson and Saunders grew their crosses from 1897, the genetics beds grow stocks, Biscutella, snapdragons and sweet
peas beside boards with Punnett squares. The Old Cavendish has the electron, the neutron, the split atom, Photo 51
and the double helix of 1953.

The places are different shapes as well as different subjects. The Genomic Laboratory is on five floors, one for
each stage of a test, and you ride the lift between them, choosing a floor on its panel; the doors close, the floor
numbers count, and they open on the floor you chose. Newnham is a garden with its halls along one side, a corridor
said to be one of the longest in Europe that you leave by either end, a library under a painted barrel vault and a
dining hall. The punt jam is a river packed with punts nose to tail: you can walk along the rows and step from one
to the next on the punts lying across the river, and once the reporter in the middle has a script that is right,
the river clears. The Botanic Garden is the biggest place in the game, with genetics beds, a fountain, a grass maze,
a rock garden, the systematic beds, a lake with bamboo, a fen with a boardwalk, and glasshouses for rainforest,
wetland, desert and mountain plants. The cricket has its boundary rope, sightscreens and scoreboard, and the paths
across Parker's Piece meet at the lamppost in the middle.

**Activities** are short tasks on things in those places, just for interest: Bateson, Saunders and Punnett's
sweet pea counts, who did what, a hundred years of the Cavendish in order, pairing bases on the big model, women in
Cambridge science, Darwin's snapdragons, crossing plants by hand in the glasshouses, and the scorer's sums at the
cricket. They earn no base pairs and aren't recorded, so the core
game is unchanged. History is told through boards and exhibits: the people you meet there are invented present-day
staff and visitors, and no real person is drawn.

**Words in the rooms** are fitted to what they are written on: the browser measures each sign, poster title
and board line in the real font, so door signs and fingerposts grow to hold their words, a poster's title wraps
onto two lines, and longer lines are set a little smaller. Fingerposts point the way their arrows say.

**Rooms** are seen from above at an angle. The floor, walls, windows and posters are one SVG; each bench, chair
and person is a sprite stacked by where it stands, so you walk behind a bench and in front of the next. The
camera follows you. Click or tap anywhere to walk there (the route is found with A\* on a 16-unit grid, then
straightened), or walk with the keyboard. Everyone else walks between points of their own and stops to talk.
Over a head, `!` means a task, `…` means someone you haven't met or who has something to say, and `✓` means
you've done everything with them. Things with a task on them show `!` too, and `?` marks something to try just for
interest: an activity, or a lab to look at.

**Conversations** happen in a box along the bottom, with the guide's portrait from the course. The first time
you meet a guide, they introduce themselves in the words of the course's mission briefing; after that they offer
their tasks, tell you about their day and how they got the job, and point you at things in the room. Every line
waits until you press Next (or tap the words, or press Enter), the last one too, so the replies never arrive before
you've read what was said, and the words stay above the replies when they do. In a simple chat, where the only reply
is goodbye (someone who isn't a guide, or a thing to look at with nothing to do), "Thanks" or "OK" takes Next's place
on the last line, so one press ends it; a press while the words are still being typed shows them all instead, and a
double click can't close the box before the words have been seen. The box never grows past the bar at
the top: on a small screen a long list of replies scrolls instead, and messages that pop up while someone is
talking sit just above the box rather than over it.

**Tasks** open in a box of their own: a brief from the guide, the subjects and base pairs, "where this is in
your A levels", then the steps one at a time, and a line from the guide at the end. Every course question gives
the course's own feedback for each option and its worked answer. A typed answer gets a hint after one miss and
"show me the answer" after two, so no one gets stuck.

**The course's labs** open in the game as they are in the course: the microscope, the 3D viewer, the organ bath
and the ECG. Their scripts are copied from the course (`tools/copy_labs.py`), with the libraries they use
and the files they open, into `course/`, and `src/labs/host.js` gives them what a page of the course would. So a
slide, a molecule or an ECG looks and behaves exactly as it does in the course, and a change to a lab there comes
across with the next copy.

- **Where they are.** Every microscope is in one new building on the Downing Site, the **Teaching Laboratory**,
  laid out as a lab with a different slide at each station: two rows of benches, seven numbered microscopes (stage micrometer, liver, pancreas, skin, testis, haemocytometer and spleen), and in the
  pharmacology corner the organ bath, a simulation, which is the point the demonstrator makes about the 3Rs. The ECG
  machine is in Clinical Genetics, because the course's ECG chapter is a family with long QT syndrome and its guide is
  the genetic counsellor. The 3D molecules are on the screens where the game already talked about them: haemoglobin
  in the reporting office, DNA on the model in the lecture theatre, imatinib on the modelling screen, CFTR on a new
  screen in the Clinical School, and the virus on a new screen at the Science Festival.
- **A pop-up, nearly the size of the screen.** A lab is a big thing to use on a phone, so it gets all of it: on a
  phone the pop-up fills the screen, and the list of what to do folds away as soon as you touch the lab.
- **What to do** is the course's own list for that chapter, and each step ticks itself when the lab sees it done,
  by the course's own rules (`src/labs/conditions.js`): `scope:measure:liver>=3` is three measurements on the liver.
  A task's lab step is finished when everything the lab can tick is ticked. Steps the lab can't see ("find a liver
  cell with two nuclei") are ticked by hand, or not, as in the course. Once the lab has been opened, any step can be
  ticked by hand, for anyone who can't use it, and a browser that can't draw 3D graphics is offered "carry on
  without it". Ticks are saved, so leaving a task half way doesn't mean counting forty cells again.
- **Beside the questions.** In the course, a lab sits beside the questions about it. In a task, the questions after
  a lab step have a button back to it, and the lab is as you left it: a task keeps its labs open, out of sight,
  until it closes.
- **Just to look.** Every microscope, molecule and machine can also be opened just to look, for no base pairs: a
  microscope then has only its own slide on it, with the slide's notes on what to look for beside it.
- **Loading.** A lab's files are fetched before it starts, so that a bar over it can show how much has arrived: its
  script, the library it draws with (NGL is 1.3 MB) and what it shows first, the slide, structure or recording it
  had last time (`labFiles` in `src/data/labs.js`). Anything else it has is fetched when it is asked for, and the
  microscope fetches only the tiles in view; "Nearly ready…" stays until its first tiles are drawn.
- **Tidying up.** The course mounts each lab once; the game opens and closes them. When a lab closes, its slide
  viewer is destroyed and its 3D stage stops drawing and gives back its WebGL context (browsers allow only a few),
  once it has finished loading whatever it was loading. `tools/labtest.html` opens every lab, does one thing in it,
  checks that the lab says so, and checks that it was tidied up.
- **Telling you where.** Guides whose tasks wait somewhere else say so when you ask, "Is there anything for me to do
  somewhere else?"; the Downing Site's card on the map says whose tasks wait in the Teaching Laboratory; and the
  medical student's tour mentions it as you cross the Downing Site.

## Progress

Points are **base pairs** (bp), and your genome grows through six levels: nucleotide, base pair (400 bp), codon
(1,200), gene (2,600), chromosome (4,800) and genome (8,000). Each level comes with a one-line fact. A task is
worth 80 to 200 bp, with 20 more if every step is right first time and 20% more in your favourite subject. All
99 tasks together are worth about 15,000 bp, so you reach the top level well before you have done everything.

Finishing all of a guide's module tasks unlocks their **career file**: what the job is, a typical day, every route
into it (apprenticeships, degrees, the NHS training schemes, medicine), and links to the course module and to NHS
Health Careers. The careers fair on Parker's Piece has a tent for each route.

**Cases** follow a family or a patient from place to place, so you see how the jobs connect, and each pays a
bonus when it is closed. They also go out into the city: the new baby's case goes back to where the words of
genetics began, at the Department of Genetics, Newnham and the Botanic Garden; the sickle cell case films the
changed base on the big model at the Old Cavendish; Leo's case ends with him back playing cricket; and the news
case sends you across the punts to a reporter with a script to fix. The last case, a diagnosis for Maya, opens when you have worked with eight of the twelve
guides or your genome reaches the level of gene. It takes you from the referral, through sequencing, filtering,
classifying and matching, to a meeting where five of the guides gather round one table, and ends with a
certificate.

## From Datascape: Cambridge

The game began from *Datascape: Cambridge*, a single-page workplace simulator built on an apprenticeship
standard. It kept the shape of that game (a city map, places to visit, people who give you work, chains of tasks
that tell a story, a notebook) and changed almost everything else:

- the content is the course's, task by task, with its specification points, instead of an apprenticeship
  standard;
- the places are where the twelve guides would really be found, and two appear only when a story needs them;
- the map is drawn from OpenStreetMap, with travel, zoom and landmarks, instead of a grid of buttons; the punt jam
  and the cricket on Parker's Piece came across as places to explore;
- rooms are walkable scenes with depth and a dozen kinds of furniture, instead of backdrops;
- people are drawn in the course's avatar style, full length, blinking and talking, and you build yourself in
  the same style;
- the title screen, the hands-on steps (strands, codons, gels, PAMs, SQL, filters, Punnett squares, ethics
  lenses), the A-level map, career files, cases and certificate are new;
- it is plain JavaScript modules in a proper project structure, with no bundle, so each part can be read and
  changed on its own.

## Sound

Every sound is made in the browser with the Web Audio API as you play (`src/core/audio.js`): there are no audio
files. Sound can be switched off or turned down in the settings.
