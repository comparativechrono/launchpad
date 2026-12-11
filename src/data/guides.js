/* The twelve guides in the game: where they work, and what they say. Their own words come from the course
   (GUIDE_LINES, from the "guide" boxes in each module), and their careers from the course's careers data,
   so the game and the course always agree. Lines written for the game are marked as such below. */
import { CAREERS, GUIDE_LINES, MODULES } from './course.js';
import { lower } from '../core/util.js';

export const careerById = Object.fromEntries(CAREERS.map((c) => [c.id, c]));
export const moduleOf = (guideId) => MODULES.find((m) => m.guide === guideId);
export const modKey = (n) => 'm' + String(n).padStart(2, '0');
export const portraitFor = (id, size = 480) => `assets/img/avatars/${id}-${size}.webp`;
export function guideTitle(id, lc) { const c = careerById[id]; if (!c) return id; return lc ? lower(c.title) : c.title; }

/* Where each guide works: a place on the map and a room inside it. */
export const GUIDE_HOME = {
  'medical-student': { place: 'medschool', room: 'lecture' },
  'laboratory-technician': { place: 'genomiclab', room: 'lab-pcr' },
  'laboratory-manager': { place: 'genomiclab', room: 'lab-seq' },
  'bioinformatician': { place: 'genomiclab', room: 'lab-bioinf' },
  'clinical-scientist': { place: 'genomiclab', room: 'lab-report' },
  'genetic-counsellor': { place: 'clinic', room: 'clinic' },
  'clinical-lecturer': { place: 'clinschool', room: 'cf-lab' },
  'drug-discovery-scientist': { place: 'helix', room: 'helix' },
  'biocurator': { place: 'genomecampus', room: 'data-inst' },
  'consultant-geneticist': { place: 'clinic', room: 'clinic' },
  'phd-student': { place: 'genomecampus', room: 'research-inst' },
  'science-communicator': { place: 'guildhall', room: 'festival' }
};

function chapter(guideId, id) {
  const m = moduleOf(guideId);
  const ch = (GUIDE_LINES[modKey(m.n)] || []).find((c) => c.id === id);
  if (!ch) return [];
  const mine = ch.lines.find((l) => l.who === guideId) || ch.lines[0];
  return mine ? mine.paras : [];
}

/* Written for the game: how each guide greets you, and what they say once you have done everything with them. */
const GAME_LINES = {
  'medical-student': { hello: ['Back again? I\'ve got ten minutes before anatomy.', 'Hi! I\'m revising, but I\'m happy to be interrupted.'], offer: 'I could use a hand with some of this week\'s work, if you\'re up for it.', done: 'You\'ve done everything I had. Thanks for the company: explaining things to you was the best revision I\'ve done all week.' },
  'laboratory-technician': { hello: ['Gloves on? Good. What can I do for you?', 'Hello again. The thermal cycler\'s running, so I\'ve got a minute.'], offer: 'There\'s plenty to do in here. Want to help with today\'s samples?', done: 'That\'s every job I had for you. You\'ve got good hands for this.' },
  'laboratory-manager': { hello: ['Hello again. Don\'t mind the noise: that\'s the sequencers.', 'Ah, it\'s you. Pull up a stool.'], offer: 'I\'ve got some decisions to make about our machines. Help me think them through?', done: 'You\'ve helped me with everything on my list. If you ever want a job running a lab, come and find me.' },
  'bioinformatician': { hello: ['Oh, hi! Mind the second screen, it\'s doing something important.', 'Hello again. Want to see some code?'], offer: 'I\'ve got a few puzzles from last night\'s run. Fancy one?', done: 'That\'s all my puzzles. You think like a programmer, you know.' },
  'clinical-scientist': { hello: ['Hello. Sit down. Let\'s look at the evidence carefully.', 'Welcome back. I\'ve got a report open, but it can wait a minute.'], offer: 'There are a few results I\'d like a second pair of eyes on.', done: 'You\'ve worked through every case I had. Careful work. Thank you.' },
  'genetic-counsellor': { hello: ['Hello. Come in, there\'s no rush.', 'Hello again. I\'ve a few minutes before my next family.'], offer: 'Would you like to help me get ready for this afternoon\'s families?', done: 'You\'ve helped me with everything today. You listen well, which matters more than anything in this job.' },
  'clinical-lecturer': { hello: ['Good to see you! Quick question for you first: no, I\'m joking.', 'Hello again. I\'ve just come off the ward.'], offer: 'I\'ve got some teaching to prepare and some data to look at. Want to help?', done: 'That\'s everything. You\'d do well on a ward round: you ask the right questions.' },
  'drug-discovery-scientist': { hello: ['Hello. Mind the fume hood: it\'s on.', 'Ah, hello again. Molecule number 412 didn\'t work either.'], offer: 'Most of what I make fails, but every one teaches us something. Want to help with the next?', done: 'You\'ve helped with all of it. Patience and curiosity: that\'s the whole job, and you\'ve got both.' },
  'biocurator': { hello: ['Hello! Please don\'t open anything in a spreadsheet.', 'Ah, welcome back. Everything is in its proper place.'], offer: 'There are a few records that need checking. Would you help me?', done: 'Every record checked. Thousands of people you\'ll never meet will use that data. Thank you.' },
  'consultant-geneticist': { hello: ['Hello there. Come in, come in.', 'Welcome back. I\'ve just finished a clinic.'], offer: 'I\'d value your help with a few things before my next clinic.', done: 'You\'ve been a real help today. Families need people like you on the team.' },
  'phd-student': { hello: ['Hi! Experiment eleven is in the incubator. Fingers crossed.', 'Oh, hello again! Want to see some cells?'], offer: 'I\'ve got some guides to design and some odds to work out. Want to help?', done: 'That\'s everything. Honestly, you were more help than my first-year self would have been.' },
  'science-communicator': { hello: ['Hello! I\'m on air later, so talk to me about anything except nerves.', 'Hello again. Do I look ready for the cameras?'], offer: 'I\'ve got ninety seconds on the news tonight and a lot to get straight. Help me?', done: 'That\'s everything ready. If I get it right tonight, it\'s partly thanks to you.' }
};

export function guideLines(id) {
  const c = careerById[id];
  return {
    intro: chapter(id, 'mission'),
    careerTalk: chapter(id, 'career'),
    about: [c.about],
    day: ['A day for me might include: ' + c.day.map((d) => d.charAt(0).toLowerCase() + d.slice(1)).join('; ') + '.'],
    route: c.route,
    ...GAME_LINES[id]
  };
}
