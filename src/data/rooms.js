/* The rooms. Coordinates are world units: the back wall runs from y = 0 to wallH, the floor below it.
   Furniture is placed by the top-left corner of its footprint on the floor. People walk between the points of their
   path, pausing at each; a path of one point means they stay put. Objects are things you can look at, and some of
   them hand you a task. Exits in the near wall lead out; exits marked side: 'back' are doors in the back wall.
   House style: gloves at the bench, never at a desk; no lab coats in the clinic; patients and families are never
   drawn with faces (only the twelve guides and you have faces). */

const LAB_WALL = { a: '#e0eaf4', b: '#c9d8e8' };
const LINO = { kind: 'lino', a: '#e9eff5', b: '#dde6ef' };
const CARPET = { kind: 'carpet', a: '#e2e9f2', b: '#cdd8e6' };

export const ROOMS = {
  /* ---------------- the Medical School ---------------- */
  lecture: {
    name: 'The Medical School', sub: 'Lecture theatre and anatomy teaching room', place: 'medschool', w: 1400, h: 880, wallH: 150,
    floor: { kind: 'carpet', a: '#e4e9f1', b: '#d0d9e6' }, wall: { a: '#e9eef5', b: '#cfd9e6' },
    zones: [{ x: 700, y: 160, w: 680, h: 700, col: '#d9e2ee', label: 'LECTURE THEATRE', rx: 0 }, { x: 40, y: 270, w: 380, h: 200, col: '#efe5d3', rx: 12 }],
    wallItems: [{ t: 'window', x: 50, w: 170 }, { t: 'notice', x: 450, w: 120 }, { t: 'screen', x: 770, w: 500, content: 'zoom', title: 'Module 1 · The code of life' }, { t: 'clock', x: 1330 }],
    furniture: [
      { t: 'shelf', x: 250, y: 152, w: 90 }, { t: 'shelf', x: 345, y: 152, w: 90 }, { t: 'plant', x: 610, y: 160, big: true },
      { t: 'table', x: 70, y: 300, w: 320, d: 96, kit: ['microscope', 'gap', 'papers', 'laptop'] },
      { t: 'heartmodel', x: 470, y: 260 }, { t: 'model', x: 560, y: 262 },
      { t: 'lectern', x: 990, y: 212 },
      { t: 'seats', x: 740, y: 330, w: 600 }, { t: 'seats', x: 740, y: 432, w: 600 }, { t: 'seats', x: 740, y: 534, w: 600 }, { t: 'seats', x: 740, y: 636, w: 600 },
      { t: 'roundtable', x: 120, y: 600, size: 110 }, { t: 'chair', x: 90, y: 560 }, { t: 'chair', x: 210, y: 560 },
      { t: 'plant', x: 40, y: 780 }, { t: 'bin', x: 640, y: 800 }
    ],
    people: [
      { guide: 'medical-student', path: [[320, 520], [540, 470], [430, 690], [250, 520]] },
      { label: 'A medical student', path: [[880, 400], [1180, 400]], colour: 1, seed: 2, pause: [3000, 6000] },
      { label: 'A medical student', path: [[1260, 600]], colour: 3, seed: 5 },
      { label: 'A medical student', path: [[960, 705], [1200, 705]], colour: 6, seed: 9, pause: [4000, 7000] }
    ],
    objects: [
      { id: 'lec-slides', x: 1022, y: 208, label: 'The lecture slides', lines: ['The first slide of the course: from your whole body down to one pair of bases, in six jumps of scale.'], task: 'm1-zoom' },
      { id: 'dna-model', x: 580, y: 240, label: 'The DNA model', lines: ['A model of the double helix. It is right-handed: looking along it, the strands turn clockwise as they go away from you.'], task: 'm1-helix' },
      { id: 'microscope', x: 120, y: 296, label: 'The microscope', lines: ['A cheek cell, stained so you can see its nucleus. Inside that nucleus, about two metres of DNA.'] },
      { id: 'heart', x: 500, y: 236, label: 'The heart and lungs model', lines: ['A teaching model of the heart and lungs. Every doctor learns anatomy first; genomics comes later, and in every specialty.'] }
    ],
    exits: [{ to: 'downing', x: 400, w: 160, label: 'Out to the Downing Site', spawnAt: [345, 300] }],
    spawn: [400, 830]
  },

  /* ---------------- the Downing Site: the Medical School and the Department of Genetics ---------------- */
  downing: {
    name: 'The Downing Site', sub: 'The Medical School, the Department of Genetics and their neighbours', place: 'medschool', w: 1500, h: 860, wallH: 230, outdoor: true, info: true,
    floor: { kind: 'paving', a: '#e7e3dc', b: '#d6d0c6', c: '#cdc6ba' }, wall: { sky: '#d6ecfb' },
    zones: [{ x: 560, y: 470, w: 380, h: 190, col: '#cfe6c4', rx: 30 }],
    wallItems: [{ t: 'facade', x: 20, w: 660, label: 'THE MEDICAL SCHOOL', col: '#efe3c8' }, { t: 'facade', x: 820, w: 660, label: 'DEPARTMENT OF GENETICS', col: '#e6d2bd' },
      { t: 'door', x: 300, w: 90, col: '#5f4a2e' }, { t: 'door', x: 1105, w: 90, col: '#0b5fa5' }],
    furniture: [
      { t: 'bikes', x: 60, y: 300, n: 4 }, { t: 'bikes', x: 1250, y: 300, n: 4 }, { t: 'bikes', x: 470, y: 300, n: 3 },
      { t: 'tree', x: 590, y: 480, size: 0.75 }, { t: 'tree', x: 820, y: 500, size: 0.65 }, { t: 'parkbench', x: 600, y: 700 }, { t: 'parkbench', x: 800, y: 700 },
      { t: 'lamppost', x: 520, y: 420 }, { t: 'lamppost', x: 960, y: 420 },
      { t: 'signpost', x: 690, y: 300, lines: ['← Medical School', 'Genetics →'] },
      { t: 'boardstand', x: 300, y: 560, w: 170, lines: ['The Downing Site', 'Anatomy, Physiology', 'Genetics, Pathology', 'and more'] },
      { t: 'boardstand', x: 1080, y: 560, w: 170, lines: ['Round the corner:', 'the Balfour Lab', 'for Women', '1884 – 1914'] },
      { t: 'hedge', x: 40, y: 760, w: 200 }, { t: 'hedge', x: 1260, y: 760, w: 200 }
    ],
    people: [
      { label: 'The site custodian', path: [[1300, 680]], colour: 1, seed: 201, lines: ['Morning! This is the Downing Site: anatomy, physiology, pathology, genetics, zoology and more, all on one block in the middle of town.', 'The Medical School is the door on the left. Genetics is on the right. Mind the bikes.'] },
      { label: 'A medical student', path: [[200, 520], [480, 540]], colour: 3, seed: 205, pause: [2500, 5000] },
      { label: 'A researcher', coat: true, path: [[1040, 440], [1280, 470]], colour: 6, seed: 207 },
      { label: 'A cyclist', path: [[90, 820], [1410, 820]], colour: 4, seed: 209, speed: 150 }
    ],
    objects: [
      { id: 'site-board', x: 385, y: 556, label: 'The site map', lines: ['The Downing Site has been the home of University science departments since the early 1900s. Today: anatomy, physiology, pathology, pharmacology, genetics, psychology, zoology, the earth sciences and more.', 'The Department of Genetics moved into its building here, the old School of Agriculture, in 1976.'] },
      { id: 'balfour', x: 1165, y: 556, label: 'The Balfour Laboratory board', lines: ['Round the corner on Downing Place, a former chapel was the Balfour Biological Laboratory for Women from 1884 to 1914. Women from Newnham and Girton were taught practical science there, a few minutes\' walk from the men\'s laboratories.', 'Edith Saunders was in charge of it for years. It closed in 1914, when women could at last go to every practical class.'] }
    ],
    exits: [{ to: 'lecture', side: 'back', x: 345, label: 'Into the Medical School' }, { to: 'genetics', side: 'back', x: 1150, label: 'Into the Department of Genetics' },
      { to: 'map', x: 750, w: 260, label: 'Out to Downing Street' }],
    spawn: [345, 300]
  },

  genetics: {
    name: 'The Department of Genetics', sub: 'Downing Site · a working department, with its history on the walls', place: 'medschool', w: 1400, h: 860, wallH: 150, info: true,
    floor: { kind: 'wood', a: '#efe3cc', b: '#dfcfae' }, wall: { a: '#eef0f4', b: '#d6dae4' },
    walls: [{ x: 760, y: 152, w: 12, h: 360, H: 96, glass: true }],
    labels: [{ x: 40, y: 826, t: 'THE HISTORY WALL' }, { x: 800, y: 826, t: 'THE FLY ROOM' }],
    wallItems: [
      { t: 'board', x: 30, w: 200, lines: ['William Bateson', 'names "genetics"', '1905'] }, { t: 'poster', x: 250, kind: 'peas', title: 'Sweet peas' },
      { t: 'board', x: 340, w: 200, lines: ['Edith Saunders', 'and the Balfour Lab', '1884 – 1914'] }, { t: 'poster', x: 560, kind: 'punnett', title: 'Punnett square' },
      { t: 'window', x: 820, w: 170 }, { t: 'poster', x: 1100, kind: 'chart', title: 'This week\'s crosses' }, { t: 'clock', x: 1360 }
    ],
    furniture: [
      { t: 'vitrine', x: 60, y: 330, w: 200, items: ['notebook', 'notebook', 'notebook'], label: 'SWEET PEA NOTEBOOKS' },
      { t: 'table', x: 330, y: 330, w: 240, d: 100, kit: ['peas', 'gap', 'papers'] },
      { t: 'shelf', x: 650, y: 152, w: 100 }, { t: 'plant', x: 690, y: 760, big: true }, { t: 'sofa', x: 120, y: 640, w: 170, col: '#6b7fa8' },
      { t: 'bench', x: 800, y: 152, w: 280, kit: ['microscope', 'vials', 'vials'] }, { t: 'fridge', x: 1190, y: 152, label: '25 °C · FLIES' }, { t: 'fridge', x: 1270, y: 152, label: '18 °C · FLIES' },
      { t: 'bench', x: 860, y: 460, w: 300, kit: ['microscope', 'vials', 'laptop'] }, { t: 'stool', x: 940, y: 570 }, { t: 'stool', x: 1060, y: 570 },
      { t: 'desk', x: 1180, y: 600, w: 160, kit: ['monitor'], screen: 'genome' }, { t: 'chair', x: 1240, y: 680 }
    ],
    people: [
      { label: 'The department\'s historian', path: [[300, 520], [560, 560], [420, 600]], colour: 2, seed: 221, pause: [3000, 6000], lines: ['I\'m writing the department\'s history. It began in 1912, when a permanent chair of genetics was set up and Reginald Punnett became its first professor.', 'But the story starts earlier. William Bateson, Edith Saunders and Punnett were crossing sweet peas, stocks and chickens in Cambridge from about 1900, to test the rules Mendel had found in peas.', 'Have a look at the history wall and the sweet peas. There\'s something to try at each.'] },
      { label: 'A PhD student', coat: true, path: [[900, 360], [1100, 400]], colour: 5, seed: 223, lines: ['We still do crosses, but mostly with fruit flies. At 25 °C there\'s a new generation every ten days or so, which is why geneticists have used them for more than a century.'] },
      { label: 'A technician', coat: true, path: [[1240, 330]], colour: 0, seed: 227 }
    ],
    objects: [
      { id: 'notebooks', x: 160, y: 318, label: 'The sweet pea notebooks', lines: ['Bateson had begun crossing sweet peas by 1903 and kept the records in a series of forty notebooks. They are now in the University Library, and many of them can be read online.'] },
      { id: 'sweetpeas', x: 450, y: 318, label: 'The sweet peas', lines: ['Sweet peas with purple or red flowers, and long or round pollen. In 1905 crosses like these did something Mendel\'s rules said they shouldn\'t.'] },
      { id: 'genetics-wall', x: 240, y: 150, label: 'The history wall', lines: ['William Bateson championed Mendel\'s work in Britain and, in a letter of April 1905, suggested a name for the new science: genetics. He first used it in public in 1906.',
        'Edith Saunders was his first collaborator. Between 1902 and 1908 they published four reports on their breeding experiments for the Royal Society\'s Evolution Committee, the later ones with Punnett.',
        'In 1912 Reginald Punnett became the first Arthur Balfour Professor of Genetics. The department\'s first home was a house on Storey\'s Way; it moved to this site in 1976.'] },
      { id: 'flies', x: 950, y: 196, label: 'The fly vials', lines: ['Each vial holds fruit flies and their food. Their eye colour, wing shape and body colour follow Mendel\'s rules, and you can see a cross through in a few weeks.'] }
    ],
    exits: [{ to: 'downing', x: 400, w: 160, label: 'Out to the Downing Site', spawnAt: [1150, 300] }],
    spawn: [400, 810]
  },

  /* ---------------- the Old Cavendish Laboratory ---------------- */
  cavendish: {
    name: 'The Old Cavendish Laboratory', sub: 'Free School Lane · the University\'s physics laboratory from 1874 to 1974', place: 'cavendish', w: 1500, h: 880, wallH: 160,
    floor: { kind: 'wood', a: '#e8d9bd', b: '#d6c29e' }, wall: { a: '#efe8da', b: '#d8ccb4' },
    zones: [{ x: 1060, y: 470, w: 400, h: 340, col: '#dcd3c2', label: 'MAXWELL LECTURE THEATRE', labelBottom: true, rx: 0 }],
    wallItems: [{ t: 'window', x: 50, w: 150 }, { t: 'board', x: 230, w: 250, lines: ['Cavendish Laboratory', '1874 – 1974', 'A hundred years', 'of physics'] },
      { t: 'poster', x: 510, kind: 'atom', title: 'The electron, 1897' }, { t: 'poster', x: 600, kind: 'atom', title: 'The neutron, 1932' },
      { t: 'poster', x: 860, kind: 'xray', title: 'Photo 51, 1952' }, { t: 'poster', x: 950, kind: 'helix', title: 'The model, 1953' },
      { t: 'window', x: 1180, w: 160 }, { t: 'clock', x: 1420 }],
    furniture: [
      { t: 'bench', x: 60, y: 300, w: 300, kit: ['cathode', 'gap', 'papers'], top: '#e6d3ad', front: '#ccb284' },
      { t: 'vitrine', x: 430, y: 330, w: 170, items: ['notebook', 'notebook'], label: '1932' },
      { t: 'bigmodel', x: 760, y: 390 },
      { t: 'seats', x: 1090, y: 520, w: 340, col: '#7a4a2e' }, { t: 'seats', x: 1090, y: 620, w: 340, col: '#7a4a2e' }, { t: 'lectern', x: 1220, y: 410 },
      { t: 'boardstand', x: 300, y: 600, w: 170, lines: ['1874 – 1974', 'What happened', 'when?'] },
      { t: 'plant', x: 40, y: 760, big: true }, { t: 'shelf', x: 1040, y: 152, w: 110 }
    ],
    people: [
      { label: 'A tour guide', path: [[640, 620], [900, 660]], colour: 2, seed: 241, pause: [3000, 6000], lines: ['Welcome to the Old Cavendish. The laboratory opened here in 1874, with James Clerk Maxwell as its first professor, and stayed for a hundred years before moving to West Cambridge in 1974.',
        'The electron was discovered here, and the neutron. The atom was split here. And in 1953 Francis Crick and James Watson built their model of DNA here, from X-ray results that Rosalind Franklin and Maurice Wilkins had made at King\'s College London.',
        'Round the corner is the Eagle, where Crick is said to have announced it at lunch. It\'s on the map.'] },
      { label: 'A visitor', path: [[1150, 590]], colour: 5, seed: 243 }, { label: 'A visitor', path: [[1290, 600]], colour: 0, seed: 245 },
      { label: 'A physics student', path: [[200, 520], [520, 500]], colour: 7, seed: 247 }
    ],
    objects: [
      { id: 'electron', x: 140, y: 290, label: 'The discharge tube', lines: ['In 1897 J. J. Thomson, the third Cavendish Professor, showed that the rays in glass tubes like this are streams of tiny charged particles, far smaller than atoms: electrons.'] },
      { id: 'split', x: 515, y: 318, label: 'The 1932 case', lines: ['In 1932 James Chadwick discovered the neutron here. In the same year John Cockcroft and Ernest Walton split an atomic nucleus with a particle accelerator, the first time anyone had done it in a controlled way.'] },
      { id: 'dna-model-big', x: 795, y: 300, label: 'The model of DNA', lines: ['Early in 1953 Francis Crick and James Watson built a model of DNA here from metal plates and rods: two strands winding round each other, with the bases paired inside.',
        'Their paper was published in Nature in April 1953, alongside papers by Maurice Wilkins and his colleagues and by Rosalind Franklin and Raymond Gosling, from King\'s College London, whose X-ray results the model depended on.'] },
      { id: 'photo51', x: 900, y: 140, label: 'The X-ray poster', lines: ['A drawing of the kind of pattern in Photo 51, taken in May 1952 at King\'s College London by Raymond Gosling, a PhD student working with Rosalind Franklin. The X shape is the sign of a helix.',
        'Early in 1953 Maurice Wilkins showed the photograph to James Watson, without Franklin\'s knowledge. It helped him and Crick build their model.'] },
      { id: 'cav-timeline', x: 385, y: 590, label: 'The timeline', lines: ['A hundred years of physics in one building, and a few things that happened nearby.'] }
    ],
    exits: [{ to: 'map', x: 300, w: 170, label: 'Out to Free School Lane' }],
    spawn: [300, 830]
  },

  /* ---------------- the punt jam on the Backs ---------------- */
  punts: {
    name: 'The punt jam', sub: 'The Backs, between King\'s College Bridge and Clare Bridge', place: 'punts', w: 1600, h: 900, wallH: 190, outdoor: true,
    floor: { kind: 'grass', a: '#cfe6c4', b: '#aed3a0' }, wall: { sky: '#d6ecfb' },
    zones: [{ kind: 'water', x: 0, y: 320, w: 1600, h: 320 }, { x: 0, y: 690, w: 1600, h: 70, col: '#e8e2d2', rx: 0 },
      { kind: 'bridge', x: 256, y: 300, w: 128, h: 360, col: '#e3d6bb' }, { kind: 'bridge', x: 1146, y: 300, w: 150, h: 360, col: '#e9dcc0' }],
    blocks: [{ x: 0, y: 330, w: 256, h: 304 }, { x: 384, y: 330, w: 762, h: 304 }, { x: 1296, y: 330, w: 304, h: 304 }],
    walls: [{ x: 256, y: 300, w: 10, h: 350, H: 26, col: '#d9c7a4' }, { x: 374, y: 300, w: 10, h: 350, H: 26, col: '#d9c7a4' }, { x: 1146, y: 300, w: 12, h: 350, H: 30, col: '#e3d3b0', balls: 7 }, { x: 1284, y: 300, w: 12, h: 350, H: 30, col: '#e3d3b0', balls: 7 }],
    wallItems: [{ t: 'chapel', x: 120, w: 620, col: '#e8dcc4' }, { t: 'facade', x: 860, w: 700, col: '#eadfc6' }],
    furniture: [
      { t: 'tree', x: 790, y: 200, size: 0.8 }, { t: 'tree', x: 1460, y: 210, size: 0.7 },
      { t: 'punt', x: 420, y: 350 }, { t: 'punt', x: 650, y: 340, flip: true }, { t: 'punt', x: 880, y: 360 },
      { t: 'punt', x: 450, y: 450, flip: true }, { t: 'punt', x: 690, y: 460 }, { t: 'punt', x: 920, y: 440, flip: true },
      { t: 'punt', x: 430, y: 550 }, { t: 'punt', x: 680, y: 560, flip: true }, { t: 'punt', x: 920, y: 560 },
      { t: 'punt', x: 30, y: 430, flip: true }, { t: 'punt', x: 1360, y: 500 },
      { t: 'pole', x: 470, y: 770 }, { t: 'parkbench', x: 1380, y: 780 }, { t: 'lamppost', x: 1110, y: 700 }
    ],
    people: [
      { label: 'A punt chauffeur', path: [[700, 720]], colour: 4, seed: 261, lines: ['Forty punts and nobody moving. Someone tried to turn round under the bridge, and now we\'re all stuck.',
        'A tip while you wait: in Cambridge we stand on the till, the flat deck at the back, and punt with the open end in front. In Oxford they stand in the boat and go the other way round. Both sides think the other is wrong.',
        'That\'s King\'s College Bridge on the left. The stone one on the right is Clare Bridge.'] },
      { label: 'A stuck visitor', aboard: 'punt', path: [[790, 488]], colour: 6, seed: 263, lines: ['We\'ve been here twenty minutes! Is it always like this?'] },
      { label: 'A punt chauffeur, stuck', aboard: 'punt', path: [[598, 380]], colour: 1, seed: 265 }, { label: 'A punter', aboard: 'punt', path: [[1100, 470]], colour: 3, seed: 267 }, { label: 'A punter', aboard: 'punt', path: [[478, 580]], colour: 7, seed: 269 },
      { label: 'A student', path: [[140, 250], [1380, 245]], colour: 5, seed: 271, pause: [4000, 7000] }
    ],
    objects: [
      { id: 'clare-bridge', x: 1222, y: 290, label: 'Clare Bridge', lines: ['Built in 1639 and 1640 by Thomas Grumbold, Clare Bridge is the oldest bridge in Cambridge.', 'Count the stone balls along its sides: there are fourteen, and one has a wedge missing. Nobody is quite sure why.'] },
      { id: 'kings-bridge', x: 320, y: 290, label: 'King\'s College Bridge', lines: ['The path from King\'s College crosses here to the lawns and meadows of the Backs.', 'From the far bank you get the view of King\'s College Chapel on all the postcards.'] },
      { id: 'punt-pole', x: 550, y: 760, label: 'A punt pole', lines: ['A punt pole, about five metres long, left on the bank. You push it down to the river bed and walk your hands up it. If it sticks in the mud, let go of the pole, not the punt.'] },
      { id: 'backs', x: 1460, y: 680, label: 'The Backs', lines: ['The Backs are the backs of the colleges: King\'s, Clare, Trinity Hall, Trinity and St John\'s look across the river at their lawns and meadows here.'] }
    ],
    exits: [{ to: 'map', x: 1000, w: 260, label: 'Back to the map' }],
    spawn: [1000, 850]
  },

  /* ---------------- Newnham College ---------------- */
  newnham: {
    name: 'Newnham College', sub: 'Sidgwick Avenue · the gardens, on an open day', place: 'newnham', w: 1500, h: 860, wallH: 230, outdoor: true,
    floor: { kind: 'grass', a: '#cfe6c4', b: '#aed3a0' }, wall: { sky: '#d6ecfb' },
    zones: [{ x: 0, y: 560, w: 1500, h: 70, col: '#ece4d2', rx: 0 }, { x: 700, y: 240, w: 100, h: 330, col: '#ece4d2', rx: 0 }],
    wallItems: [{ t: 'facade', x: 20, w: 660, col: '#d9a48f', trim: '#ffffff', gables: true }, { t: 'facade', x: 820, w: 660, col: '#d9a48f', trim: '#ffffff', gables: true }],
    furniture: [
      { t: 'flowers', x: 60, y: 270, w: 220 }, { t: 'flowers', x: 1220, y: 270, w: 220 },
      { t: 'boardstand', x: 160, y: 400, w: 170, lines: ['Edith Saunders', '1865 – 1945'] },
      { t: 'boardstand', x: 420, y: 400, w: 170, lines: ['Rosalind Franklin', '1920 – 1958'] },
      { t: 'boardstand', x: 940, y: 400, w: 170, lines: ['Women in science', 'at Cambridge', 'a timeline'] },
      { t: 'tree', x: 1180, y: 680, size: 0.9 }, { t: 'tree', x: 1380, y: 640, size: 0.75 }, { t: 'parkbench', x: 280, y: 700 }, { t: 'parkbench', x: 900, y: 700 },
      { t: 'signpost', x: 690, y: 690, lines: ['← Sidgwick Avenue', 'Gardens →'] }, { t: 'hedge', x: 1260, y: 420, w: 200 }
    ],
    people: [
      { label: 'The college archivist', path: [[660, 500]], colour: 2, seed: 281, lines: ['Welcome to Newnham. The college began in 1871 with five students in a rented house on Regent Street, and its first building on this site went up in 1875.',
        'Women studied here and sat the same exams as men for decades before the University would give them degrees. That only changed in 1948.',
        'Today\'s exhibition is about two of our scientists. And there\'s a timeline to put in order, if you like a puzzle.'] },
      { label: 'A student', path: [[330, 760]], colour: 7, seed: 283, lines: ['I\'m reading Natural Sciences, like Rosalind Franklin did. She came here in 1938 to study chemistry. There\'s a building named after her by the main gate.'] },
      { label: 'A gardener', path: [[1180, 470], [1380, 520]], colour: 0, seed: 285, lines: ['Mind the flower beds! The gardens are at their best in June.'] },
      { label: 'A visitor', path: [[820, 600], [1050, 620]], colour: 5, seed: 287 }
    ],
    objects: [
      { id: 'saunders', x: 245, y: 396, label: 'The Edith Saunders board', lines: ['Edith Saunders came to Newnham in 1884 on a scholarship from Birmingham. In 1888 her exam results reached the level of a first-class degree, but as a woman she could not be given one.',
        'She stayed to teach and research, was put in charge of the Balfour Biological Laboratory for Women, and became William Bateson\'s first collaborator. The geneticist J. B. S. Haldane called her the mother of British plant genetics.'] },
      { id: 'franklin', x: 505, y: 396, label: 'The Rosalind Franklin board', lines: ['Rosalind Franklin came to Newnham in 1938 and studied chemistry within Natural Sciences, finishing in 1941. She stayed in Cambridge for a PhD, completed in 1945.',
        'At King\'s College London her X-ray photographs of DNA, including Photo 51, taken with her student Raymond Gosling in 1952, showed its helical shape. She died in 1958, aged 37.'] },
      { id: 'nn-timeline', x: 1025, y: 396, label: 'The timeline board', lines: ['A timeline of women in Cambridge science, with the dates covered up.'] }
    ],
    exits: [{ to: 'map', x: 750, w: 240, label: 'Out to Sidgwick Avenue' }],
    spawn: [750, 820]
  },

  /* ---------------- cricket on Parker's Piece ---------------- */
  cricket: {
    name: 'Cricket on Parker\'s Piece', sub: 'A Saturday match, by the Hobbs Pavilion', place: 'cricket', w: 1600, h: 880, wallH: 190, outdoor: true,
    floor: { kind: 'grass', a: '#cfe6c4', b: '#aed3a0' }, wall: { sky: '#d9f0ff' },
    zones: [{ x: 640, y: 380, w: 320, h: 90, col: '#dfe6b5', rx: 4 }, { x: 664, y: 380, w: 4, h: 90, col: '#ffffff', rx: 0 }, { x: 932, y: 380, w: 4, h: 90, col: '#ffffff', rx: 0 }],
    blocks: [{ x: 640, y: 384, w: 320, h: 82 }],
    wallItems: [{ t: 'facade', x: 40, w: 520, label: 'HOBBS PAVILION', col: '#f1ead8' }, { t: 'facade', x: 760, w: 800, col: '#e8dcc6' }],
    furniture: [
      { t: 'stumps', x: 650, y: 404 }, { t: 'stumps', x: 920, y: 404 },
      { t: 'scoreboard', x: 1250, y: 240, lines: ['TOTAL 142', 'WICKETS 6', 'OVERS 31'] }, { t: 'lowtable', x: 1290, y: 520, w: 90, kit: ['papers'] },
      { t: 'deckchair', x: 180, y: 690 }, { t: 'deckchair', x: 250, y: 700, col: '#c8102e' }, { t: 'deckchair', x: 330, y: 690, col: '#17803a' },
      { t: 'monolith', x: 90, y: 400, lines: ['CAMBRIDGE', 'RULES', '1848'] },
      { t: 'tree', x: 560, y: 690, size: 0.8 }, { t: 'tree', x: 1460, y: 700, size: 0.9 }, { t: 'parkbench', x: 1080, y: 740 }
    ],
    people: [
      { label: 'The club scorer', path: [[1330, 500]], colour: 1, seed: 301, lines: ['Forty-one seasons I\'ve been scoring on Parker\'s Piece. Every run and every wicket, in pencil.',
        'Jack Hobbs learned his cricket on this grass. He was born in Cambridge in 1882 and practised here before work; he went on to score more first-class runs than anyone in history.',
        'The pavilion over there is named after him. Want to help me with the averages? The book is on the table.'] },
      { label: 'The batter', path: [[948, 470]], colour: 3, seed: 303 }, { label: 'The bowler', path: [[630, 470]], colour: 6, seed: 305 },
      { label: 'A fielder', path: [[480, 320], [540, 360]], colour: 0, seed: 307 }, { label: 'A fielder', path: [[1120, 560]], colour: 5, seed: 309 },
      { label: 'A spectator', path: [[260, 780]], colour: 7, seed: 311, lines: ['Cricket on Parker\'s Piece on a Saturday: is there anything better? The county and the University played all their big matches here until 1846.'] }
    ],
    objects: [
      { id: 'scorebook', x: 1335, y: 510, label: 'The scorebook', lines: ['Every ball of the innings, in pencil: dots for no runs, numbers for runs, W for a wicket.'] },
      { id: 'pavilion', x: 300, y: 180, label: 'The Hobbs Pavilion', lines: ['The pavilion was paid for by the public and opened in 1930, with Jack Hobbs there to see it. It is named after him: he grew up in Cambridge and learned to play on Parker\'s Piece.'] },
      { id: 'rules', x: 135, y: 390, label: 'The Cambridge Rules stone', lines: ['In 1848 University students agreed one set of rules for playing football on Parker\'s Piece, so that players from different schools could play together.',
        'When the Football Association wrote its own rules in 1863, it drew heavily on them. This granite sculpture remembers them.'] }
    ],
    exits: [{ to: 'map', x: 500, w: 220, label: 'Back to the map' }, { to: 'fair', x: 1250, w: 220, label: 'Across the grass to the careers fair', spawnAt: [1450, 820] }],
    spawn: [500, 830]
  },

  /* ---------------- the Genomic Laboratory ---------------- */
  'lab-corridor': {
    name: 'Genomic Laboratory', sub: 'The corridor: four rooms, one patient\'s sample', place: 'genomiclab', w: 1600, h: 640, wallH: 170,
    floor: { kind: 'lino', a: '#e8eef4', b: '#dbe4ee' }, wall: LAB_WALL,
    zones: [{ x: 30, y: 330, w: 1540, h: 70, col: '#d6e2ee', rx: 0 }],
    wallItems: [
      { t: 'door', x: 140, w: 90, label: 'PCR LAB', col: '#17803a' }, { t: 'poster', x: 300, kind: 'hands', title: 'Infection control' },
      { t: 'door', x: 520, w: 90, label: 'SEQUENCING', col: '#1f5fd1' }, { t: 'poster', x: 690, kind: 'helix', title: 'Right-handed' },
      { t: 'door', x: 900, w: 90, label: 'BIOINFORMATICS', col: '#9a5300' }, { t: 'notice', x: 1060, w: 130 },
      { t: 'door', x: 1280, w: 90, label: 'REPORTING', col: '#c8102e' }, { t: 'window', x: 1430, w: 140 }
    ],
    furniture: [
      { t: 'reception', x: 640, y: 440, w: 240 }, { t: 'plant', x: 1510, y: 520, big: true }, { t: 'plant', x: 40, y: 530 },
      { t: 'cooler', x: 1190, y: 470 }, { t: 'sofa', x: 260, y: 500, w: 150, col: '#5b7fb0' }
    ],
    people: [
      { label: 'A scientist', coat: true, path: [[200, 300], [1400, 310]], colour: 0, seed: 21, speed: 110 },
      { label: 'A healthcare science assistant', coat: true, path: [[1350, 560], [500, 580]], colour: 4, seed: 33, speed: 100 },
      { label: 'At sample reception', coat: true, path: [[760, 420]], colour: 2, seed: 7, lines: ['Morning! Every sample that comes in gets a barcode here before anyone touches it. If the name on the tube and the name on the form don\'t match, we don\'t test it.'] }
    ],
    objects: [
      { id: 'noticeboard', x: 1124, y: 190, label: 'The noticeboard', lines: ['This week: 412 samples received. 96 genomes sequenced. Training on Thursday: the new liquid-handling robot.', 'A poster in the corner: "Every result we send out changes what happens to a family. Check it twice."'] }
    ],
    exits: [
      { to: 'lab-pcr', side: 'back', x: 185, label: 'Into the PCR lab' }, { to: 'lab-seq', side: 'back', x: 565, label: 'Into the sequencing room' },
      { to: 'lab-bioinf', side: 'back', x: 945, label: 'Into bioinformatics' }, { to: 'lab-report', side: 'back', x: 1325, label: 'Into the reporting office' },
      { to: 'map', x: 800, w: 170, label: 'Out to the campus' }
    ],
    spawn: [800, 600]
  },

  'lab-pcr': {
    name: 'The PCR lab', sub: 'Genomic Laboratory · sample preparation, PCR and gels', place: 'genomiclab', w: 1300, h: 860, wallH: 150,
    floor: LINO, wall: LAB_WALL,
    wallItems: [{ t: 'window', x: 70, w: 190 }, { t: 'poster', x: 300, kind: 'helix' }, { t: 'board', x: 430, w: 270, lines: ['PCR: about 30 cycles', '95 °C  strands separate', '58 °C  primers bind', '72 °C  Taq extends'] }, { t: 'clock', x: 760 }, { t: 'poster', x: 820, kind: 'hands' }],
    furniture: [
      { t: 'bench', x: 40, y: 152, w: 380, kit: ['rack', 'pipettes', 'cycler', 'tubes'] },
      { t: 'bench', x: 800, y: 400, w: 300, kit: ['gel', 'imager'] },
      { t: 'freezer', x: 900, y: 152 }, { t: 'fridge', x: 990, y: 152 }, { t: 'sink', x: 1080, y: 152 },
      { t: 'bench', x: 300, y: 430, w: 420, kit: ['rack', 'pipettes', 'centrifuge', 'plate'] },
      { t: 'stool', x: 500, y: 540 }, { t: 'stool', x: 600, y: 540 },
      { t: 'desk', x: 960, y: 560, w: 160, kit: ['monitor', 'papers'], screen: 'table' }, { t: 'chair', x: 1020, y: 640 },
      { t: 'plant', x: 1220, y: 760, big: true }, { t: 'bin', x: 60, y: 790 }
    ],
    people: [
      { guide: 'laboratory-technician', gloves: true, path: [[360, 330], [640, 330], [520, 640], [760, 560]] },
      { label: 'A trainee', coat: true, path: [[1180, 520], [760, 720], [760, 330]], colour: 5, seed: 41 }
    ],
    objects: [
      { id: 'cycler', x: 205, y: 196, label: 'The thermal cycler', lines: ['A thermal cycler: it heats and cools the tubes about thirty times.'], task: 'm2-pcr' },
      { id: 'imager', x: 940, y: 444, label: 'The gel imager', lines: ['The gel imager photographs the gel under blue light, so you can see the bands of DNA.'], task: 'm2-gel' },
      { id: 'lims', x: 1040, y: 578, label: 'The lab system', lines: ['Every sample\'s barcode, test and result, tracked step by step. A result can only be trusted if every step is recorded.'] },
      { id: 'freezer', x: 940, y: 190, label: 'The freezer', lines: ['A −80 °C freezer. Extracted DNA is stored for years, so a family can be tested again as science moves on.'] }
    ],
    exits: [{ to: 'lab-corridor', x: 650, w: 160, label: 'Back to the corridor', spawnAt: [185, 270] }],
    spawn: [650, 810]
  },

  'lab-seq': {
    name: 'The sequencing room', sub: 'Genomic Laboratory · reading DNA', place: 'genomiclab', w: 1300, h: 860, wallH: 150,
    floor: LINO, wall: LAB_WALL,
    wallItems: [{ t: 'window', x: 900, w: 180 }, { t: 'poster', x: 700, kind: 'chart', title: 'Cost per genome' }, { t: 'board', x: 470, w: 200, y: 20, h: 80, lines: ['Run 2417', 'Q30+: 93%', 'Depth 30×'] }, { t: 'clock', x: 1200 }],
    furniture: [
      { t: 'sequencer', x: 50, y: 152, kind: 'big' }, { t: 'sequencer', x: 190, y: 152, kind: 'big' }, { t: 'sequencer', x: 330, y: 160, kind: 'small' },
      { t: 'bench', x: 460, y: 152, w: 220, kit: ['nanopore'] }, { t: 'freezer', x: 1100, y: 152 }, { t: 'cabinet', x: 1200, y: 160 },
      { t: 'bench', x: 300, y: 480, w: 380, kit: ['robot', 'rack'] },
      { t: 'desk', x: 900, y: 400, w: 170, kit: ['monitor', 'monitor'], screen: 'chart' }, { t: 'chair', x: 960, y: 480 },
      { t: 'roundtable', x: 120, y: 640, size: 100 }, { t: 'chair', x: 100, y: 600 }, { t: 'chair', x: 200, y: 600 },
      { t: 'plant', x: 1210, y: 770, big: true }
    ],
    people: [
      { guide: 'laboratory-manager', path: [[540, 330], [840, 320], [780, 650], [280, 400]] },
      { label: 'A new member of staff', coat: true, path: [[600, 720], [1000, 640]], colour: 7, seed: 51 }
    ],
    objects: [
      { id: 'novaseq', x: 110, y: 205, label: 'The short-read sequencer', lines: ['A short-read sequencer: billions of reads of 150 bases in one run.'], task: 'm3-depth' },
      { id: 'sanger', x: 378, y: 212, label: 'The Sanger sequencer', lines: ['A capillary sequencer for Sanger sequencing: up to 96 samples, each read about 800 bases long.'], task: 'm3-sanger' },
      { id: 'nanopore', x: 520, y: 192, label: 'The long-read sequencer', lines: ['This little device reads single long molecules of DNA as they pass through tiny pores. Long reads can span a repeat or a rearrangement in one go.'] },
      { id: 'qc', x: 985, y: 418, label: 'The quality screen', lines: ['Last night\'s run, base by base: how sure is the machine about every letter?'], task: 'm3-quality' }
    ],
    exits: [{ to: 'lab-corridor', x: 650, w: 160, label: 'Back to the corridor', spawnAt: [565, 270] }],
    spawn: [650, 810]
  },

  'lab-bioinf': {
    name: 'Bioinformatics', sub: 'Genomic Laboratory · the analysis pipeline', place: 'genomiclab', w: 1200, h: 820, wallH: 150,
    floor: CARPET, wall: { a: '#e8edf5', b: '#cdd7e5' },
    wallItems: [{ t: 'window', x: 60, w: 200 }, { t: 'board', x: 320, w: 300, lines: ['for read in reads:', '  if kmer in index:', '    align(read)', 'O(n) → O(1)'] }, { t: 'poster', x: 660, kind: 'helix' }, { t: 'clock', x: 1130 }],
    furniture: [
      { t: 'desk', x: 70, y: 290, kit: ['monitor', 'mug'], screen: 'code' }, { t: 'desk', x: 250, y: 290, kit: ['monitor'], screen: 'genome' },
      { t: 'desk', x: 70, y: 500, kit: ['monitor'], screen: 'code' }, { t: 'desk', x: 250, y: 500, kit: ['monitor', 'papers'], screen: 'table' },
      { t: 'chair', x: 125, y: 370 }, { t: 'chair', x: 305, y: 370 }, { t: 'chair', x: 125, y: 580 },
      { t: 'desk', x: 600, y: 400, w: 180, kit: ['monitor', 'monitor'], screen: 'code' }, { t: 'chair', x: 670, y: 480 },
      { t: 'servers', x: 940, y: 152 }, { t: 'servers', x: 1020, y: 152 }, { t: 'printer', x: 720, y: 160 },
      { t: 'sofa', x: 860, y: 640, w: 170 }, { t: 'plant', x: 1120, y: 760 }, { t: 'plant', x: 40, y: 760 }
    ],
    people: [
      { guide: 'bioinformatician', path: [[690, 560], [500, 380], [840, 360], [560, 660]] },
      { label: 'A bioinformatician', path: [[155, 430]], colour: 2, seed: 61 }
    ],
    objects: [
      { id: 'pipeline', x: 690, y: 420, label: 'The second screen', lines: ['A Python script, half written. It handles DNA as text.'], task: 'm4-revcomp' },
      { id: 'kmerboard', x: 470, y: 178, label: 'The whiteboard', lines: ['Notes about searching a genome: a k-mer index, and a sum showing why a linear search is far too slow.'], task: 'm4-search' },
      { id: 'cluster', x: 1000, y: 210, label: 'The servers', lines: ['Part of the computing cluster. Last night it turned 600 million reads into a list of variants.'] }
    ],
    exits: [{ to: 'lab-corridor', x: 600, w: 160, label: 'Back to the corridor', spawnAt: [945, 270] }],
    spawn: [600, 770]
  },

  'lab-report': {
    name: 'The reporting office', sub: 'Genomic Laboratory · interpreting variants', place: 'genomiclab', w: 1200, h: 820, wallH: 150,
    floor: CARPET, wall: { a: '#ecebf5', b: '#d3d2e6' },
    wallItems: [{ t: 'window', x: 70, w: 190 }, { t: 'screen', x: 360, w: 300, content: 'protein', title: 'Haemoglobin, in 3D' }, { t: 'poster', x: 700, kind: 'codons', title: 'Codon wheel' }, { t: 'poster', x: 790, kind: 'table' }, { t: 'clock', x: 1140 }],
    furniture: [
      { t: 'desk', x: 90, y: 330, kit: ['monitor', 'papers'], screen: 'genome' }, { t: 'chair', x: 145, y: 410 },
      { t: 'desk', x: 90, y: 540, kit: ['monitor'], screen: 'table' }, { t: 'chair', x: 145, y: 620 },
      { t: 'desk', x: 330, y: 330, kit: ['monitor'], screen: 'table' },
      { t: 'table', x: 620, y: 430, w: 300, d: 110, kit: ['papers', 'laptop', 'mug'] },
      { t: 'shelf', x: 960, y: 152, w: 110 }, { t: 'cabinet', x: 1080, y: 160 }, { t: 'plant', x: 40, y: 760 }, { t: 'plant', x: 1120, y: 760, big: true }
    ],
    people: [
      { guide: 'clinical-scientist', path: [[520, 600], [880, 370], [800, 660], [540, 300]] },
      { label: 'A trainee clinical scientist', path: [[760, 600]], colour: 6, seed: 71 }
    ],
    objects: [
      { id: 'report', x: 165, y: 346, label: 'A patient\'s report', lines: ['A report in progress. The family\'s details are hidden; only the variant is on screen.'], task: 'm5-mutation' },
      { id: 'hb3d', x: 510, y: 160, label: 'The protein on the big screen', lines: ['Haemoglobin, rotating slowly: four chains, each with a haem group that carries oxygen.'], task: 'm5-protein' }
    ],
    exits: [{ to: 'lab-corridor', x: 600, w: 160, label: 'Back to the corridor', spawnAt: [1325, 270] }],
    spawn: [600, 770]
  },

  /* ---------------- Clinical Genetics ---------------- */
  clinic: {
    name: 'Clinical Genetics', sub: 'Waiting area, counselling room and clinic room', place: 'clinic', w: 1500, h: 880, wallH: 150,
    floor: { kind: 'wood', a: '#efe3cc', b: '#dfcfae' }, wall: { a: '#ebe6f3', b: '#d5cde6' },
    walls: [{ x: 486, y: 152, w: 14, h: 380, H: 96 }, { x: 990, y: 152, w: 14, h: 380, H: 96 }],
    labels: [{ x: 40, y: 846, t: 'WAITING AREA' }, { x: 560, y: 846, t: 'COUNSELLING ROOM' }, { x: 1040, y: 846, t: 'CLINIC ROOM' }],
    wallItems: [
      { t: 'window', x: 60, w: 150 }, { t: 'poster', x: 250, kind: 'cell' }, { t: 'notice', x: 340, w: 120 },
      { t: 'poster', x: 540, kind: 'family', title: 'Family tree' }, { t: 'window', x: 660, w: 150 },
      { t: 'window', x: 1050, w: 160 }, { t: 'poster', x: 1250, kind: 'family' }, { t: 'clock', x: 1420 }
    ],
    furniture: [
      { t: 'reception', x: 80, y: 300, w: 220 }, { t: 'sofa', x: 50, y: 610, w: 170, col: '#7a6fb0' }, { t: 'armchair', x: 290, y: 620, col: '#8a7fc0' },
      { t: 'lowtable', x: 120, y: 520, w: 90, kit: ['papers'] }, { t: 'plant', x: 420, y: 160, big: true }, { t: 'cooler', x: 30, y: 170 },
      { t: 'armchair', x: 560, y: 330, col: '#6b7fa8' }, { t: 'armchair', x: 780, y: 330, col: '#6b7fa8' }, { t: 'lowtable', x: 660, y: 430, w: 90, kit: ['tissues'] },
      { t: 'desk', x: 830, y: 170, w: 140, kit: ['monitor'], screen: 'table' }, { t: 'plant', x: 520, y: 640 },
      { t: 'desk', x: 1150, y: 250, w: 170, kit: ['monitor', 'papers'], screen: 'genome' }, { t: 'chair', x: 1210, y: 330 },
      { t: 'armchair', x: 1050, y: 470 }, { t: 'armchair', x: 1240, y: 470 }, { t: 'shelf', x: 1360, y: 152, w: 110 }, { t: 'plant', x: 1420, y: 770, big: true }
    ],
    people: [
      { guide: 'genetic-counsellor', path: [[640, 560], [760, 660], [600, 690]] },
      { guide: 'consultant-geneticist', path: [[1120, 630], [1310, 610], [1190, 400]] },
      { label: 'At reception', path: [[190, 286]], colour: 2, seed: 81, lines: ['Hello! The clinic is running on time today. Take a seat, or go through: they\'re expecting you.'] },
      { label: 'A family, waiting', path: [[110, 760]], colour: 5, seed: 83 },
      { label: 'A family, waiting', path: [[175, 770]], colour: 0, seed: 87 }
    ],
    objects: [
      { id: 'familytree', x: 576, y: 164, label: 'The family tree', lines: ['A family tree drawn the standard way: squares for males, circles for females, filled in if affected, a dot for a carrier.'], task: 'm6-history' },
      { id: 'consult-screen', x: 1230, y: 268, label: 'The clinic screen', lines: ['A genome browser, ready for this afternoon\'s results.'], task: 'm10-bayes' },
      { id: 'leaflets', x: 160, y: 512, label: 'The leaflets', lines: ['Leaflets about genomic tests in the NHS, about cystic fibrosis, and about what genetic counselling is. "You don\'t have to decide anything today."'] }
    ],
    exits: [{ to: 'map', x: 300, w: 160, label: 'Out to the campus' }],
    spawn: [300, 830]
  },

  /* ---------------- the Clinical School ---------------- */
  'cf-lab': {
    name: 'The Clinical School', sub: 'A cystic fibrosis research lab, and a teaching room', place: 'clinschool', w: 1400, h: 860, wallH: 150,
    floor: LINO, wall: { a: '#e2edf2', b: '#c6d9e2' },
    walls: [{ x: 720, y: 152, w: 12, h: 380, H: 96, glass: true }],
    labels: [{ x: 40, y: 826, t: 'RESEARCH LAB' }, { x: 760, y: 826, t: 'TEACHING ROOM' }],
    wallItems: [{ t: 'window', x: 60, w: 160 }, { t: 'poster', x: 312, kind: 'cell', title: 'Airway cell' }, { t: 'board', x: 392, w: 212, lines: ['CFTR: chloride channel', 'F508del: misfolds', 'G551D: won\'t open'] }, { t: 'screen', x: 800, w: 400, content: 'chart', title: 'Newborn screening' }, { t: 'clock', x: 1320 }],
    furniture: [
      { t: 'bench', x: 40, y: 152, w: 262, kit: ['microscope', 'rack', 'pipettes', 'tubes'] }, { t: 'sink', x: 40, y: 560, w: 80 },
      { t: 'bench', x: 60, y: 440, w: 330, kit: ['plate', 'centrifuge', 'laptop'] }, { t: 'freezer', x: 624, y: 152 },
      { t: 'table', x: 860, y: 360, w: 340, d: 120, kit: ['laptop', 'papers', 'gap', 'mug'] },
      { t: 'chair', x: 900, y: 320 }, { t: 'chair', x: 1000, y: 320 }, { t: 'chair', x: 1100, y: 320 },
      { t: 'chair', x: 900, y: 500 }, { t: 'chair', x: 1000, y: 500 }, { t: 'chair', x: 1100, y: 500 },
      { t: 'shelf', x: 1260, y: 152, w: 110 }, { t: 'plant', x: 1320, y: 770, big: true }, { t: 'plant', x: 660, y: 770 }
    ],
    people: [
      { guide: 'clinical-lecturer', path: [[520, 340], [620, 620], [420, 650], [950, 640]] },
      { label: 'A medical student', path: [[880, 600]], colour: 3, seed: 91 }, { label: 'A medical student', path: [[1220, 610]], colour: 6, seed: 93 },
      { label: 'A research technician', coat: true, path: [[230, 330], [120, 650]], colour: 1, seed: 95 }
    ],
    objects: [
      { id: 'membrane', x: 175, y: 196, label: 'The bench experiment', lines: ['Airway cells grown on a thin membrane. Their chloride channels can be measured, one dish at a time.'], task: 'm7-membrane' },
      { id: 'screenchart', x: 1000, y: 168, label: 'The screening chart', lines: ['A slide for tomorrow\'s teaching: what happens to 100,000 babies when every one is screened.'], task: 'm7-screen' },
      { id: 'wardlist', x: 290, y: 484, label: 'The ward list', lines: ['Today\'s ward list. Patients\' names are kept off any screen anyone else can see.'] }
    ],
    exits: [{ to: 'map', x: 300, w: 160, label: 'Out to the campus' }],
    spawn: [300, 810]
  },

  /* ---------------- the drug discovery lab on the Science Park ---------------- */
  helix: {
    name: 'The drug discovery lab', sub: 'Cambridge Science Park · chemistry, assays and molecular modelling', place: 'helix', w: 1450, h: 880, wallH: 150,
    floor: { kind: 'tiles', a: '#eef1f4', b: '#d9e0e7' }, wall: { a: '#e6eef2', b: '#c9d8df' },
    labels: [{ x: 40, y: 846, t: 'CHEMISTRY' }, { x: 760, y: 846, t: 'ASSAYS' }, { x: 1130, y: 846, t: 'MODELLING' }],
    wallItems: [{ t: 'poster', x: 640, kind: 'molecule', title: 'Imatinib' }, { t: 'window', x: 1160, w: 220 }, { t: 'clock', x: 1400 }, { t: 'sign', x: 760, y: 12, w: 270, text: 'Fume hoods: sash down when you leave' }],
    furniture: [
      { t: 'fumehood', x: 40, y: 152 }, { t: 'fumehood', x: 230, y: 152 }, { t: 'bench', x: 430, y: 152, w: 200, kit: ['beakers', 'flask'] },
      { t: 'bench', x: 60, y: 450, w: 380, kit: ['beakers', 'flask', 'rack'] },
      { t: 'bench', x: 760, y: 152, w: 260, kit: ['robot'] }, { t: 'freezer', x: 1050, y: 152 },
      { t: 'desk', x: 1100, y: 420, w: 190, kit: ['monitor', 'monitor'], screen: 'mol' }, { t: 'chair', x: 1170, y: 500 },
      { t: 'table', x: 1100, y: 640, w: 240, d: 90, kit: ['papers', 'mug'] }, { t: 'plant', x: 1380, y: 560, big: true },
      { t: 'stool', x: 200, y: 560 }, { t: 'stool', x: 300, y: 560 }, { t: 'bin', x: 700, y: 800 }
    ],
    people: [
      { guide: 'drug-discovery-scientist', gloves: true, path: [[300, 340], [600, 360], [900, 330], [720, 620]] },
      { label: 'A chemist', coat: true, path: [[1000, 620], [520, 700]], colour: 4, seed: 101 },
      { label: 'A modeller', path: [[1195, 560]], colour: 0, seed: 103 }
    ],
    objects: [
      { id: 'hood', x: 315, y: 196, label: 'The fume hood', lines: ['A new batch of molecules being made. Two of them are mirror images of each other.'], task: 'm8-shape' },
      { id: 'robot', x: 860, y: 196, label: 'The assay robot', lines: ['The robot adds each new molecule to the enzyme and measures how fast the reaction goes.'], task: 'm8-rates' },
      { id: 'modelling', x: 1190, y: 438, label: 'The modelling screen', lines: ['The kinase\'s active site in 3D, with a drug molecule sitting in it.'], task: 'm8-enzyme' }
    ],
    exits: [{ to: 'map', x: 650, w: 170, label: 'Out to the Science Park' }],
    spawn: [650, 830]
  },

  /* ---------------- the Genome Campus ---------------- */
  campus: {
    name: 'The Genome Campus', sub: 'Hinxton: two institutes and a lot of lawn', place: 'genomecampus', w: 1600, h: 880, wallH: 220, outdoor: true,
    floor: { kind: 'paving', a: '#e5e8eb', b: '#d4d9de', c: '#c9d3dc' }, wall: { sky: '#cfeaff' },
    zones: [{ x: 60, y: 470, w: 520, h: 250, col: '#cfe6c4', rx: 24 }, { x: 1020, y: 470, w: 520, h: 250, col: '#cfe6c4', rx: 24 }],
    wallItems: [{ t: 'facade', x: 30, w: 650, label: 'THE DATA INSTITUTE', col: '#e1e8ef' }, { t: 'facade', x: 920, w: 650, label: 'THE RESEARCH INSTITUTE', col: '#efe6d8' },
      { t: 'door', x: 320, w: 90, col: '#0b5fa5' }, { t: 'door', x: 1200, w: 90, col: '#9a5300' }],
    furniture: [
      { t: 'tree', x: 140, y: 520 }, { t: 'tree', x: 420, y: 560, size: 0.8 }, { t: 'tree', x: 1100, y: 540 }, { t: 'tree', x: 1400, y: 520, size: 0.9 },
      { t: 'parkbench', x: 280, y: 690 }, { t: 'parkbench', x: 1240, y: 690 }, { t: 'bikes', x: 700, y: 260, n: 4 },
      { t: 'lamppost', x: 690, y: 600 }, { t: 'lamppost', x: 900, y: 600 }, { t: 'model', x: 780, y: 470 },
      { t: 'signpost', x: 740, y: 760, lines: ['← Data institute', 'Research institute →'] }, { t: 'hedge', x: 40, y: 300, w: 200 }, { t: 'hedge', x: 1360, y: 300, w: 200 }
    ],
    people: [
      { label: 'A researcher', path: [[300, 400], [1300, 420]], colour: 3, seed: 111, speed: 100 },
      { label: 'A researcher', coat: true, path: [[1250, 300], [800, 380]], colour: 7, seed: 113 },
      { label: 'A visitor', path: [[600, 760], [1000, 780]], colour: 5, seed: 117, pause: [4000, 8000] }
    ],
    objects: [
      { id: 'sculpture', x: 800, y: 440, label: 'The helix sculpture', lines: ['A sculpture of the double helix, right-handed of course. Scientists from more than 50 countries work on this campus.'] }
    ],
    exits: [{ to: 'data-inst', side: 'back', x: 365, label: 'Into the data institute' }, { to: 'research-inst', side: 'back', x: 1245, label: 'Into the research institute' }, { to: 'map', x: 800, w: 220, label: 'Back to Cambridge' }],
    spawn: [800, 840]
  },

  'data-inst': {
    name: 'The data institute', sub: 'The Genome Campus · biology\'s databases', place: 'genomecampus', w: 1250, h: 820, wallH: 150,
    floor: CARPET, wall: { a: '#e6edf4', b: '#cbd7e5' },
    walls: [{ x: 880, y: 152, w: 12, h: 300, H: 96, glass: true }],
    wallItems: [{ t: 'window', x: 60, w: 200 }, { t: 'poster', x: 300, kind: 'table', title: 'HGNC:1884 = CFTR' }, { t: 'board', x: 400, w: 260, lines: ['SEPT2 → 2-Sep ✗', 'Use stable IDs ✓', 'SELECT * FROM genes'] }, { t: 'clock', x: 1190 }],
    furniture: [
      { t: 'desk', x: 70, y: 300, kit: ['monitor', 'papers'], screen: 'table' }, { t: 'desk', x: 250, y: 300, kit: ['monitor'], screen: 'code' },
      { t: 'desk', x: 70, y: 510, kit: ['monitor'], screen: 'table' }, { t: 'chair', x: 125, y: 380 }, { t: 'chair', x: 305, y: 380 },
      { t: 'desk', x: 540, y: 430, w: 180, kit: ['monitor', 'papers', 'papers'], screen: 'table' }, { t: 'chair', x: 610, y: 510 },
      { t: 'shelf', x: 700, y: 152, w: 110 }, { t: 'servers', x: 940, y: 152 }, { t: 'servers', x: 1020, y: 152 }, { t: 'servers', x: 1100, y: 152 },
      { t: 'sofa', x: 920, y: 630, w: 170 }, { t: 'plant', x: 40, y: 760 }, { t: 'plant', x: 1180, y: 760, big: true }, { t: 'printer', x: 600, y: 160 }
    ],
    people: [
      { guide: 'biocurator', path: [[630, 580], [460, 360], [800, 520], [700, 700]] },
      { label: 'A data scientist', path: [[160, 440]], colour: 1, seed: 121 }
    ],
    objects: [
      { id: 'sqlws', x: 630, y: 448, label: 'The database console', lines: ['A console connected to a small copy of the variants database, for training.'], task: 'm9-sql' },
      { id: 'servers', x: 1060, y: 210, label: 'The servers', lines: ['Every day, researchers and doctors around the world download millions of records from databases like these.'] }
    ],
    exits: [{ to: 'campus', x: 600, w: 160, label: 'Out to the campus', spawnAt: [365, 300] }],
    spawn: [600, 770]
  },

  'research-inst': {
    name: 'The research institute', sub: 'The Genome Campus · a cell biology lab', place: 'genomecampus', w: 1300, h: 860, wallH: 150,
    floor: LINO, wall: { a: '#e3eef0', b: '#c8dade' },
    wallItems: [{ t: 'window', x: 960, w: 200 }, { t: 'poster', x: 860, kind: 'cell', title: 'Neurons' }, { t: 'board', x: 600, w: 220, y: 16, h: 78, lines: ['Exp 11: CRISPR KO', 'guide 3: NGG ✓'] }, { t: 'clock', x: 1220 }],
    furniture: [
      { t: 'fumehood', x: 40, y: 152, label: 'SAFETY CABINET', contents: 'culture' }, { t: 'fumehood', x: 230, y: 152, label: 'SAFETY CABINET', contents: 'culture' },
      { t: 'fridge', x: 430, y: 152, label: '37 °C · CO₂' }, { t: 'fridge', x: 510, y: 152, label: '37 °C · CO₂' },
      { t: 'bench', x: 300, y: 460, w: 380, kit: ['microscope', 'plate', 'tubes', 'laptop'] }, { t: 'freezer', x: 1180, y: 152 },
      { t: 'desk', x: 980, y: 420, w: 170, kit: ['monitor'], screen: 'genome' }, { t: 'chair', x: 1040, y: 500 },
      { t: 'stool', x: 420, y: 570 }, { t: 'plant', x: 1220, y: 770, big: true }, { t: 'sink', x: 600, y: 160 }
    ],
    people: [
      { guide: 'phd-student', gloves: true, path: [[400, 340], [760, 340], [900, 600], [520, 650]] },
      { label: 'A postdoc', coat: true, path: [[180, 650], [820, 700]], colour: 2, seed: 131 }
    ],
    objects: [
      { id: 'design', x: 1065, y: 438, label: 'The guide design computer', lines: ['A program that searches the gene for places Cas9 could cut.'], task: 'm11-design' },
      { id: 'cabinet', x: 315, y: 196, label: 'The safety cabinet', lines: ['Cells are handled in here, so that nothing gets into them and nothing gets out.'], task: 'm11-cut' },
      { id: 'incubator', x: 470, y: 200, label: 'The incubator', lines: ['Experiment eleven: nerve-like cells growing at 37 °C. Half of them have had the gene switched off.'] }
    ],
    exits: [{ to: 'campus', x: 650, w: 160, label: 'Out to the campus', spawnAt: [1245, 300] }],
    spawn: [650, 810]
  },

  /* ---------------- the Science Festival ---------------- */
  festival: {
    name: 'Science Festival', sub: 'The Guildhall, Market Square', place: 'guildhall', w: 1700, h: 900, wallH: 160,
    floor: { kind: 'wood', a: '#ebdcc0', b: '#d9c6a2' }, wall: { a: '#f0e8da', b: '#ddd0b8' },
    zones: [{ x: 1180, y: 170, w: 500, h: 420, col: '#dfe3ea', label: 'STUDIO', labelBottom: true, rx: 0 }],
    wallItems: [{ t: 'window', x: 60, w: 120 }, { t: 'banner', x: 260, w: 420, text: 'SCIENCE FESTIVAL: FREE, ALL WEEK' }, { t: 'window', x: 760, w: 120 }, { t: 'window', x: 940, w: 120 },
      { t: 'screen', x: 1300, w: 340, content: 'epidemic', title: 'New cases each day' }, { t: 'sign', x: 1196, y: 12, w: 84, text: 'ON AIR', col: '#c8102e' }],
    furniture: [
      { t: 'stall', x: 60, y: 340, w: 220, banner: 'DNA FROM A STRAWBERRY', col: '#6b46c1', kit: ['beakers', 'tubes', 'flask'] },
      { t: 'stall', x: 320, y: 340, w: 220, banner: 'LOOK DOWN A MICROSCOPE', col: '#1f5fd1', kit: ['microscope', 'microscope'] },
      { t: 'stall', x: 580, y: 340, w: 220, banner: 'BUILD A HELIX', col: '#17803a', kit: ['model', 'papers'] },
      { t: 'stall', x: 840, y: 340, w: 220, banner: 'ASK A SCIENTIST', col: '#e08a00', kit: ['laptop', 'mug'] },
      { t: 'newsdesk', x: 1320, y: 330 }, { t: 'camera', x: 1290, y: 560 }, { t: 'camera', x: 1480, y: 560 }, { t: 'light', x: 1200, y: 190 }, { t: 'light', x: 1620, y: 190 },
      { t: 'seats', x: 180, y: 660, w: 480, col: '#8a5a32' }, { t: 'seats', x: 180, y: 760, w: 480, col: '#8a5a32' }, { t: 'plant', x: 1100, y: 780, big: true }, { t: 'cooler', x: 30, y: 180 }
    ],
    people: [
      { guide: 'science-communicator', path: [[1430, 300], [1150, 520], [860, 560], [1320, 700]] },
      { label: 'At the strawberry stall', path: [[170, 324]], colour: 2, seed: 141, lines: ['Mash a strawberry with washing-up liquid and salt, add cold alcohol, and the DNA comes out as white strands. Strawberries have eight copies of each chromosome, so there\'s plenty.'] },
      { label: 'At the microscope stall', path: [[430, 324]], colour: 5, seed: 143 },
      { label: 'At the "ask a scientist" stall', path: [[950, 324]], colour: 7, seed: 147, lines: ['Ask me anything! Most people ask whether scientists know everything. We don\'t: that\'s rather the point.'] },
      { label: 'A visitor', path: [[300, 560], [900, 580], [700, 620]], colour: 0, seed: 151 }, { label: 'A visitor', path: [[1000, 640], [400, 600]], colour: 4, seed: 153 },
      { label: 'A camera operator', path: [[1380, 640]], colour: 1, seed: 157 }
    ],
    objects: [
      { id: 'epi-screen', x: 1470, y: 170, label: 'The studio screen', lines: ['The graph for tonight: new cases each day, and a model of how fast they could grow.'], task: 'm12-model' },
      { id: 'helixstall', x: 690, y: 330, label: 'The helix stall', lines: ['Children are building a double helix from sweets and cocktail sticks. A volunteer is checking that every one turns the right way.'] }
    ],
    exits: [{ to: 'map', x: 300, w: 180, label: 'Out to Market Square' }],
    spawn: [300, 850]
  },

  /* ---------------- the careers fair on Parker's Piece ---------------- */
  fair: {
    name: 'Careers fair', sub: 'Parker\'s Piece', place: 'fair', w: 1700, h: 880, wallH: 170, outdoor: true,
    floor: { kind: 'grass', a: '#cfe6c4', b: '#aed3a0' }, wall: { sky: '#d9f0ff' },
    zones: [{ x: 0, y: 600, w: 1700, h: 60, col: '#e8e2d2', rx: 0 }],
    wallItems: [{ t: 'facade', x: 0, w: 520, col: '#e8dcc6' }, { t: 'facade', x: 1180, w: 520, col: '#e1d5c0' }],
    furniture: [
      { t: 'tent', x: 100, y: 300, label: 'APPRENTICESHIPS', col: '#17803a' }, { t: 'tent', x: 480, y: 300, label: 'NHS TRAINING', col: '#1f5fd1' },
      { t: 'tent', x: 860, y: 300, label: 'MEDICINE', col: '#c8102e' }, { t: 'tent', x: 1240, y: 300, label: 'RESEARCH', col: '#6b46c1' },
      { t: 'lamppost', x: 840, y: 700 }, { t: 'boardstand', x: 560, y: 640, lines: ['Which jobs', 'might suit you?', 'Five questions'] }, { t: 'tree', x: 60, y: 690, size: 0.8 }, { t: 'tree', x: 1560, y: 690, size: 0.9 }, { t: 'parkbench', x: 400, y: 720 }, { t: 'parkbench', x: 1150, y: 720 }
    ],
    people: [
      { label: 'A visitor', path: [[300, 520], [1400, 540]], colour: 3, seed: 161 }, { label: 'A visitor', path: [[1200, 760], [500, 780]], colour: 6, seed: 163 },
      { label: 'A careers adviser', path: [[990, 560]], colour: 1, seed: 167, lines: ['Not sure where to start? Have a look round the four tents, or answer five quick questions at the quiz board and I\'ll suggest three people to visit.'] }
    ],
    objects: [
      { id: 'tent-earn', x: 210, y: 410, label: 'The apprenticeships tent', route: 'earn', lines: [] },
      { id: 'tent-nhs', x: 590, y: 410, label: 'The NHS training tent', route: 'nhs', lines: [] },
      { id: 'tent-med', x: 970, y: 410, label: 'The medicine tent', route: 'med', lines: [] },
      { id: 'tent-res', x: 1350, y: 410, label: 'The research tent', route: 'res', lines: [] },
      { id: 'quizboard', x: 635, y: 664, label: 'The quiz board', quiz: true, lines: ['Answer five quick questions to see which jobs might suit you. There are no right or wrong answers.'] },
      { id: 'checkpoint', x: 856, y: 650, label: 'Reality Checkpoint', lines: ['The lamp post in the middle of Parker\'s Piece has been called Reality Checkpoint for decades. Nobody is quite sure why.'] }
    ],
    exits: [{ to: 'map', x: 850, w: 240, label: 'Back to the map' }, { to: 'cricket', x: 1450, w: 200, label: 'Across the grass to the cricket', spawnAt: [1250, 820] }],
    spawn: [850, 840]
  },

  /* ---------------- the bike jam on Mill Road ---------------- */
  millroad: {
    name: 'The bike jam', sub: 'Mill Road, by the railway bridge', place: 'millroad', w: 1400, h: 760, wallH: 200, outdoor: true,
    floor: { kind: 'paving', a: '#e4e1dc', b: '#d1ccc4', c: '#c7c1b8' }, wall: { sky: '#d6ecfb' },
    zones: [{ x: 0, y: 380, w: 1400, h: 220, col: '#aeb7c1', rx: 0 }, { x: 0, y: 486, w: 1400, h: 6, col: '#ffffff', rx: 0 }],
    wallItems: [{ t: 'facade', x: 20, w: 620, col: '#efe3cf', label: 'MILL ROAD' }, { t: 'facade', x: 700, w: 680, col: '#e3e8ee' }],
    furniture: [
      { t: 'bikes', x: 200, y: 420, n: 4 }, { t: 'bikes', x: 520, y: 470, n: 3 }, { t: 'bikes', x: 900, y: 430, n: 4 }, { t: 'bikes', x: 1100, y: 520, n: 2 },
      { t: 'signpost', x: 640, y: 300, lines: ['ROAD CLOSED', 'BRIDGE WORKS'] }, { t: 'coolbox', x: 806, y: 612 }, { t: 'lamppost', x: 100, y: 300 }, { t: 'lamppost', x: 1260, y: 300 }
    ],
    people: [
      { label: 'The courier', path: [[760, 660]], colour: 5, seed: 171, lines: ['I\'m meant to be at the Genomic Laboratory with these samples by ten, and nothing\'s moved for twenty minutes!'] },
      { label: 'A cyclist', path: [[300, 540], [600, 560]], colour: 1, seed: 173 }, { label: 'A cyclist', path: [[1000, 610], [1240, 580]], colour: 3, seed: 177 }
    ],
    objects: [
      { id: 'samplebox', x: 830, y: 640, label: 'The sample box', lines: ['A cool box of blood samples, each tube with a barcode and a handwritten label.'], task: 'c1-labels' }
    ],
    exits: [{ to: 'map', x: 700, w: 240, label: 'Back to the map' }],
    spawn: [700, 720]
  },

  /* ---------------- the genomics meeting (the final case) ---------------- */
  mdt: {
    name: 'The genomics meeting', sub: 'Doctors and scientists deciding together', place: 'mdt', w: 1300, h: 820, wallH: 150,
    floor: CARPET, wall: { a: '#e6ebf4', b: '#cbd5e5' },
    wallItems: [{ t: 'screen', x: 380, w: 540, content: 'genome', title: 'Trio genome: the short list' }, { t: 'window', x: 60, w: 200 }, { t: 'window', x: 1040, w: 200 }],
    furniture: [
      { t: 'table', x: 330, y: 380, w: 640, d: 150, kit: ['laptop', 'papers', 'gap', 'gap', 'laptop', 'mug', 'papers'] },
      { t: 'chair', x: 380, y: 340 }, { t: 'chair', x: 520, y: 340 }, { t: 'chair', x: 760, y: 340 }, { t: 'chair', x: 880, y: 340 },
      { t: 'chair', x: 380, y: 540 }, { t: 'chair', x: 520, y: 540 }, { t: 'chair', x: 760, y: 540 }, { t: 'chair', x: 880, y: 540 },
      { t: 'plant', x: 40, y: 760, big: true }, { t: 'plant', x: 1220, y: 760, big: true }, { t: 'cooler', x: 1220, y: 170 }
    ],
    people: [
      { guide: 'consultant-geneticist', path: [[640, 330]] }, { guide: 'clinical-scientist', path: [[260, 460]] }, { guide: 'bioinformatician', path: [[1050, 460]] },
      { guide: 'laboratory-manager', path: [[460, 650]] }, { guide: 'genetic-counsellor', path: [[840, 650]] }
    ],
    objects: [{ id: 'mdt-screen', x: 650, y: 170, label: 'The big screen', lines: ['The trio\'s short list, on the big screen. Everyone in the room has done a part of this.'], task: 'cap-mdt' }],
    exits: [{ to: 'map', x: 650, w: 160, label: 'Out to the campus' }],
    spawn: [650, 770]
  }
};
