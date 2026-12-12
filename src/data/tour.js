/* The tour a new player gets after making their character: the medical student meets them off the train, shows them
   how the map works, takes them to the Genomic Laboratory on the Biomedical Campus and to the Medical School on the
   Downing Site, and leaves them on the map. Written for the game. ui/tour.js shows it; tools/check.mjs checks that
   every place, room, person, door and thing named here is in the game.

   Each step says something and can point at one thing:
     map: 'me' (you, on the map) or 'zoom' (the zoom buttons); pin: a place; frame: one of the map's boxes;
     card: the Go button on the card of the place named; person (by name, or 'nearest' for whoever with something to
     say is nearest you), exit or thing (by its id): something in the room the step is in; ui: 'back' (the ← Map
     button in a room) or 'hud' (the bar along the top). The rest of the screen is dimmed a little, except round a
     card, which is there to be read.
   It moves on when the player presses Next (next: true), or does what it asks (until): chooses a place on the map
   (select), goes into it (enter), walks a little (walk), talks to someone or looks at something and closes the
   conversation (talk, look), or goes back to the map (map). at says where the step happens: 'map', a room, or
   'room' for any room. A step marked resume is where the tour picks up after a reload; lock is the only place that
   can be entered from the map during that step; move points the map at a place or a box before the step shows.

   In what she says, {name} is the player's name, {Tap} and {tap} become Click and click with a mouse, {walk} says
   how to walk (with the arrow keys too, where there's likely a keyboard), {where} is where the player is on the map,
   and {starred} mentions the places the careers quiz starred, if it starred any.

   Facts: the Cambridge Genomics Laboratory, on the Cambridge Biomedical Campus, leads the NHS East Genomic Laboratory
   Hub, which tests for NHS trusts in the East of England and the East Midlands (Cambridge University Hospitals,
   cuh.nhs.uk; NHS England, england.nhs.uk/genomics/genomic-laboratory-hubs). The campus is 2 km south of the
   station, as the map's box for it says. */

export const TOUR_GUIDE = 'medical-student';

export const TOUR_LINES = {
  offer: 'Hi, {name}! Welcome to Cambridge. I\'m a medical student, and I\'ve come to meet you off the train and show you round. It only takes a few minutes.',
  offerNote: 'You can take the tour later from Settings.',
  resume: 'Welcome back, {name}! Shall we carry on with the tour?',
  detour: 'This place isn\'t on the tour, but have a look round. Press ← Map when you\'re ready, and we\'ll carry on.',
  lock: 'On the tour, we\'re going to {place} first. You can come back here afterwards.',
  skipped: 'Tour skipped. You can take it again from Settings.'
};

/** How she names the places the tour goes to, in the middle of a sentence. */
export const TOUR_PLACES = { genomiclab: 'the Genomic Laboratory', medschool: 'the Downing Site' };

export const TOUR = [
  // on the map, at the station
  { id: 'you', at: 'map', resume: true, target: { map: 'me' }, next: true,
    say: 'This is the map of Cambridge, and that\'s you, {where}.' },
  { id: 'zoom', at: 'map', target: { map: 'zoom' }, next: true,
    say: 'Drag the map to look around. These buttons zoom in and out, and the bottom one shows the whole map. You can also pinch or scroll to zoom.' },
  { id: 'pins', at: 'map', move: { place: 'genomiclab' }, target: { pin: 'genomiclab' }, next: true,
    say: 'Every place you can go has a pin like this one. The faces are the people who work there, and the number shows how many tasks are ready for you.' },
  { id: 'inset', at: 'map', move: { frame: 'campus' }, target: { frame: 'campus' }, next: true,
    say: 'This box is the Cambridge Biomedical Campus, where the hospital is. It\'s 2 km south of the station, so it has a box of its own, drawn larger. The Science Park and the Genome Campus have boxes too.' },
  { id: 'tap-lab', at: 'map', resume: true, lock: 'genomiclab', move: { place: 'genomiclab', ifHidden: true }, target: { pin: 'genomiclab' }, until: { select: 'genomiclab' },
    say: 'Let\'s start at the hospital\'s genetics lab. {Tap} the Genomic Laboratory.' },
  { id: 'card-lab', at: 'map', lock: 'genomiclab', target: { card: 'genomiclab' }, until: { enter: 'genomiclab' }, back: 'tap-lab',
    say: 'Every place has a card like this one, saying who works there and how much there is to do. Press Go there.' },

  // the Genomic Laboratory, on the Biomedical Campus
  { id: 'lab', at: 'lab-corridor', until: { walk: 120 }, next: true,
    say: 'This is the Genomic Laboratory, where the NHS tests samples from families across the East of England and the East Midlands. {walk}' },
  { id: 'talk', at: 'lab-corridor', target: { person: 'nearest' }, until: { talk: true },
    say: 'People with … over their heads have something to say. Here\'s one: {tap} them to say hello.' },
  { id: 'lift', at: 'lab-corridor', target: { exit: 'The lift' }, next: true,
    say: 'Four of the people you\'ll shadow work upstairs, one floor for each stage of a test, and this lift takes you up. A ! over someone\'s head means they have a task for you.' },
  { id: 'leave-lab', at: 'room', target: { ui: 'back' }, until: { map: true },
    say: 'Now for the Medical School, where I study. Press ← Map to go back to the map.' },

  // to the Medical School
  { id: 'tap-med', at: 'map', resume: true, lock: 'medschool', move: { place: 'medschool' }, target: { pin: 'medschool' }, until: { select: 'medschool' },
    say: 'The Medical School is on the Downing Site, in the middle of town. {Tap} it.' },
  { id: 'card-med', at: 'map', lock: 'medschool', target: { card: 'medschool' }, until: { enter: 'medschool' }, back: 'tap-med',
    say: 'Then press Go there.' },

  // the Downing Site
  { id: 'downing', at: 'downing', target: { exit: 'Into the Medical School' }, next: true,
    say: 'This is the Downing Site. My lectures are through this door, in the Medical School. The Department of Genetics is next door, and at the far end is the Teaching Laboratory, where we have our practicals.' },
  { id: 'read', at: 'downing', target: { thing: 'site-board' }, until: { look: true }, next: true,
    say: 'Anything with an i over it is there to read. {Tap} the site map to have a look.' },
  { id: 'leave-med', at: 'room', target: { ui: 'back' }, until: { map: true },
    say: 'That\'s the tour! When you\'d like some work to do, come and find me in the lecture theatre. Now press ← Map, and I\'ll show you one last thing.' },

  // back on the map: the bar along the top, and goodbye
  { id: 'hud', at: 'map', resume: true, target: { ui: 'hud' }, next: true,
    say: 'Every task you finish adds base pairs to your genome, up here: that\'s your score. The tabs take you to your cases, your notebook and your A levels.' },
  { id: 'end', at: 'map', done: 'Let\'s go',
    say: 'That\'s everything. Where you go next is up to you{starred}. Have a great week, {name}!' }
];
