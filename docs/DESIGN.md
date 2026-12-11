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
  models on the benches and on the posters.
- **The guides have no names.** They are called by their job, as in the course. Patients and families are
  invented and are never drawn with faces: they are coloured figures.
- **Labs look like genomics labs.** Gloves at the bench, never at a desk; no lab coats in the clinic; sequencers
  are plain grey-blue boxes with a screen and a drawer; no Petri dishes or bubbling flasks in a genomics lab.
- **No logos** except Launchpad's and the department's, which is shown white on the dark title screen with clear
  space round it, never stretched or recoloured. Companies, products and programmes in the game are invented or
  generic: "a drug discovery lab", "the evening news", "the short-read sequencer".

## Screens

**The title screen** is a night view of Cambridge: King's College Chapel and Great St Mary's against the stars, a
punt on the river and a cyclist going past. Beside it a right-handed double helix turns slowly, with the twelve
guides as beads on it. The tagline is the course's question: who will you become?

**Making yourself** uses the course's avatar maker, rebuilt for the game: the same drawings, and a full-length
figure beside the portrait so you can see yourself as you will walk about. Presets dress you for the lab, the
clinic or a desk. You choose a favourite subject: tasks that use it earn 20% more.

**A five-question quiz** (which you can skip) suggests three guides to start with. Their places get a star.

**The map** is a drawing of Cambridge, made for the game: the Cam with its punts and cows, the Backs, Jesus Green,
Midsummer Common, Parker's Piece and Coe Fen, the station, the Biomedical Campus with its chimney, the Science Park
in the north and the road to Hinxton, ten miles south. You can drag and zoom it. Each place shows who works there,
how many tasks are ready, and whether a case continues there; choose one and you travel there. The map opens on
the city and the campuses with every label in view, and can always be panned far enough to bring a label at the
edge into view. Labels keep their size as you zoom, so each one goes below its building if there's room and
otherwise beside or above it, wherever it covers nothing else; zoomed right out, the guides' faces are left off.

**Words in the rooms** are fitted to what they are written on: the browser measures each sign, poster title
and board line in the real font, so door signs and fingerposts grow to hold their words, a poster's title wraps
onto two lines, and longer lines are set a little smaller. Fingerposts point the way their arrows say.

**Rooms** are seen from above at an angle. The floor, walls, windows and posters are one SVG; each bench, chair
and person is a sprite stacked by where it stands, so you walk behind a bench and in front of the next. The
camera follows you. Click or tap anywhere to walk there (the route is found with A\* on a 16-unit grid, then
straightened), or walk with the keyboard. Everyone else walks between points of their own and stops to talk.
Over a head, `!` means a task, `…` means someone you haven't met or who has something to say, and `✓` means
you've done everything with them. Things with a task on them show `!` too.

**Conversations** happen in a box along the bottom, with the guide's portrait from the course. The first time
you meet a guide, they introduce themselves in the words of the course's mission briefing; after that they offer
their tasks, tell you about their day and how they got the job, and point you at things in the room.

**Tasks** open in a box of their own: a brief from the guide, the subjects and base pairs, "where this is in
your A levels", then the steps one at a time, and a line from the guide at the end. Every course question gives
the course's own feedback for each option and its worked answer. A typed answer gets a hint after one miss and
"show me the answer" after two, so no one gets stuck.

## Progress

Points are **base pairs** (bp), and your genome grows through six levels: nucleotide, base pair (400 bp), codon
(1,200), gene (2,600), chromosome (4,800) and genome (8,000). Each level comes with a one-line fact. A task is
worth 80 to 200 bp, with 20 more if every step is right first time and 20% more in your favourite subject. All
83 tasks together are worth about 13,000 bp, so you reach the top level well before you have done everything.

Finishing all of a guide's module tasks unlocks their **career file**: what the job is, a typical day, every route
into it (apprenticeships, degrees, the NHS training schemes, medicine), and links to the course module and to NHS
Health Careers. The careers fair on Parker's Piece has a tent for each route.

**Cases** follow a family or a patient from place to place, so you see how the jobs connect, and each pays a
bonus when it is closed. The last case, a diagnosis for Maya, opens when you have worked with eight of the twelve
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
- the map is a hand-drawn SVG with travel and zoom instead of a grid of buttons;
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
