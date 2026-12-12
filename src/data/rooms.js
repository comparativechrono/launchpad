/* The rooms. Coordinates are world units: the back wall runs from y = 0 to wallH, the floor below it.
   Furniture is placed by the top-left corner of its footprint on the floor. People walk between the points of their
   path, pausing at each; a path of one point means they stay put. Objects are things you can look at, and some of
   them hand you a task. Exits in the near wall lead out; exits marked side: 'back' are doors in the back wall.
   House style: gloves at the bench, never at a desk; no lab coats in the clinic; patients and families are never
   drawn with faces (only the twelve guides and you have faces). */

const LAB_WALL = { a: '#e0eaf4', b: '#c9d8e8' };
const LINO = { kind: 'lino', a: '#e9eff5', b: '#dde6ef' };
const CARPET = { kind: 'carpet', a: '#e2e9f2', b: '#cdd8e6' };

/* the punt jam: what stays the same whether the river is jammed or moving */
const PUNT_ZONES = [
  { x: 0, y: 228, w: 2200, h: 60, col: '#e8e2d2', rx: 0 },                                         // the path along the colleges
  { kind: 'water', x: 0, y: 360, w: 2200, h: 560 },
  { kind: 'bridge', x: 200, y: 330, w: 150, h: 616, col: '#e9dcc0' }, { kind: 'bridge', x: 1860, y: 330, w: 130, h: 616, col: '#e3d6bb' },
  { x: 0, y: 1040, w: 2200, h: 70, col: '#e8e2d2', rx: 0 }                                          // the path along the Backs
];
const PUNT_WALLS = [
  { x: 200, y: 330, w: 12, h: 606, H: 30, col: '#e3d3b0', balls: 7 }, { x: 338, y: 330, w: 12, h: 606, H: 30, col: '#e3d3b0', balls: 7 },
  { x: 1860, y: 330, w: 10, h: 606, H: 26, col: '#d9c7a4' }, { x: 1980, y: 330, w: 10, h: 606, H: 26, col: '#d9c7a4' }
];
const PUNT_WALL_ITEMS = [{ t: 'treeline', x: 0, w: 2200 }, { t: 'facade', x: 40, w: 760, col: '#eadfc6', storeys: 3, label: 'CLARE COLLEGE' }, { t: 'chapel', x: 920, w: 760, col: '#e8dcc4' }, { t: 'facade', x: 1760, w: 420, col: '#efe6d2', storeys: 3 }];
const PUNT_BANK = [
  { t: 'tree', x: 60, y: 1150, size: 1.1 }, { t: 'tree', x: 620, y: 1180, size: 0.9 }, { t: 'tree', x: 1500, y: 1170 }, { t: 'tree', x: 2040, y: 1150, size: 1.2 },
  { t: 'pole', x: 190, y: 980 }, { t: 'parkbench', x: 1760, y: 1180 }, { t: 'parkbench', x: 300, y: 1190 }, { t: 'lamppost', x: 1240, y: 1120 }
];
const PUNT_OBJECTS = [
  { id: 'clare-bridge', x: 275, y: 320, label: 'Clare Bridge', lines: ['Built in 1639 and 1640 by Thomas Grumbold, Clare Bridge is the oldest bridge in Cambridge.', 'Count the stone balls along its sides: there are fourteen, and one has a wedge missing. Nobody is quite sure why.'] },
  { id: 'kings-bridge', x: 1925, y: 320, label: 'King\'s College Bridge', lines: ['The path from King\'s College crosses here to the lawns and meadows of the Backs.', 'From the far bank you get the view of King\'s College Chapel on all the postcards.'] },
  { id: 'kings-chapel', x: 1300, y: 230, label: 'King\'s College Chapel', lines: ['King\'s College Chapel was built in stages from 1446 to 1515, through the Wars of the Roses. Its stone fan vault, built in the last three years, is the largest in the world.'] },
  { id: 'punt-pole', x: 270, y: 1000, label: 'A punt pole', lines: ['A punt pole, about five metres long, left on the bank. You push it down to the river bed and walk your hands up it. If it sticks in the mud, let go of the pole, not the punt.'] },
  { id: 'backs', x: 1840, y: 1150, label: 'The Backs', lines: ['The Backs are the backs of the colleges: St John\'s, Trinity, Trinity Hall, Clare and King\'s look across the river at their lawns and meadows here.'] }
];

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
      { id: 'dna-model', x: 580, y: 240, label: 'The DNA model', lines: ['A model of the double helix. It is right-handed: looking along it, the strands turn clockwise as they go away from you.'], task: 'm1-helix',
        lab: { key: 'm01:dna3d', label: 'See a real DNA molecule in 3D' } },
      { id: 'microscope', x: 120, y: 296, label: 'The microscope', lines: ['A cheek cell, stained so you can see its nucleus. Inside that nucleus, about two metres of DNA.', 'The real microscopes are across the Downing Site, in the Teaching Laboratory: every one has a different slide on it.'] },
      { id: 'heart', x: 500, y: 236, label: 'The heart and lungs model', lines: ['A teaching model of the heart and lungs. Every doctor learns anatomy first; genomics comes later, and in every specialty.'] }
    ],
    exits: [{ to: 'downing', x: 400, w: 160, label: 'Out to the Downing Site', spawnAt: [345, 300] }],
    spawn: [400, 830]
  },

  /* ---------------- the Downing Site: the Medical School and the Department of Genetics ---------------- */
  downing: {
    name: 'The Downing Site', sub: 'The Medical School, the Department of Genetics, the Teaching Laboratory and their neighbours', place: 'medschool', w: 2260, h: 860, wallH: 230, outdoor: true, info: true,
    floor: { kind: 'paving', a: '#e7e3dc', b: '#d6d0c6', c: '#cdc6ba' }, wall: { sky: '#d6ecfb' },
    zones: [{ x: 560, y: 470, w: 380, h: 190, col: '#cfe6c4', rx: 30 }, { x: 1600, y: 480, w: 330, h: 180, col: '#cfe6c4', rx: 30 }],
    wallItems: [{ t: 'facade', x: 20, w: 660, label: 'THE MEDICAL SCHOOL', col: '#efe3c8' }, { t: 'facade', x: 820, w: 660, label: 'DEPARTMENT OF GENETICS', col: '#e6d2bd' },
      { t: 'facade', x: 1580, w: 660, label: 'TEACHING LABORATORY', col: '#e9e4d6' },
      { t: 'door', x: 300, w: 90, col: '#5f4a2e' }, { t: 'door', x: 1105, w: 90, col: '#0b5fa5' }, { t: 'door', x: 1865, w: 90, col: '#17803a' }],
    furniture: [
      { t: 'bikes', x: 60, y: 300, n: 4 }, { t: 'bikes', x: 1250, y: 300, n: 4 }, { t: 'bikes', x: 470, y: 300, n: 3 }, { t: 'bikes', x: 2040, y: 300, n: 4 },
      { t: 'tree', x: 590, y: 480, size: 0.75 }, { t: 'tree', x: 820, y: 500, size: 0.65 }, { t: 'parkbench', x: 600, y: 700 }, { t: 'parkbench', x: 800, y: 700 },
      { t: 'tree', x: 1640, y: 500, size: 0.7 }, { t: 'parkbench', x: 1700, y: 700 },
      { t: 'lamppost', x: 520, y: 420 }, { t: 'lamppost', x: 960, y: 420 }, { t: 'lamppost', x: 1540, y: 420 },
      { t: 'signpost', x: 690, y: 300, lines: ['← Medical School', 'Genetics →', 'Teaching Lab →'] },
      { t: 'boardstand', x: 300, y: 560, w: 170, lines: ['The Downing Site', 'Anatomy, Physiology', 'Genetics, Pathology', 'and more'] },
      { t: 'boardstand', x: 1080, y: 560, w: 170, lines: ['Round the corner:', 'the Balfour Lab', 'for Women', '1884 – 1914'] },
      { t: 'boardstand', x: 1980, y: 560, w: 170, lines: ['Teaching Laboratory', 'Practical classes:', 'microscopes and', 'pharmacology'] },
      { t: 'hedge', x: 40, y: 760, w: 200 }, { t: 'hedge', x: 1260, y: 760, w: 200 }, { t: 'hedge', x: 2020, y: 760, w: 200 }
    ],
    people: [
      { label: 'The site custodian', path: [[1300, 680]], colour: 1, seed: 201, lines: ['Morning! This is the Downing Site: anatomy, physiology, pathology, genetics, zoology and more, all on one block in the middle of town.', 'The Medical School is the door on the left and Genetics is in the middle. The Teaching Laboratory, where the practical classes are, is at the far end. Mind the bikes.'] },
      { label: 'A medical student', path: [[200, 520], [480, 540]], colour: 3, seed: 205, pause: [2500, 5000] },
      { label: 'A researcher', coat: true, path: [[1040, 440], [1280, 470]], colour: 6, seed: 207 },
      { label: 'A student, off to a practical', coat: true, path: [[1700, 440], [1990, 430]], colour: 5, seed: 211, pause: [3000, 6000], lines: ['Histology this afternoon. Twenty microscopes and a slide of liver each. Well, one of us got the spleen.'] },
      { label: 'A cyclist', path: [[90, 820], [2170, 820]], colour: 4, seed: 209, speed: 150 }
    ],
    objects: [
      { id: 'site-board', x: 385, y: 556, label: 'The site map', lines: ['The Downing Site has been the home of University science departments since the early 1900s. Today: anatomy, physiology, pathology, pharmacology, genetics, psychology, zoology, the earth sciences and more.', 'The Department of Genetics moved into its building here, the old School of Agriculture, in 1976. At the far end is the Teaching Laboratory, where students have their practical classes.'] },
      { id: 'balfour', x: 1165, y: 556, label: 'The Balfour Laboratory board', lines: ['Round the corner on Downing Place, a former chapel was the Balfour Biological Laboratory for Women from 1884 to 1914. Women from Newnham and Girton were taught practical science there, a few minutes\' walk from the men\'s laboratories.', 'Edith Saunders was in charge of it for years. It closed in 1914, when women could at last go to every practical class.'] },
      { id: 'teachlab-board', x: 2065, y: 556, label: 'The Teaching Laboratory board', lines: ['The Teaching Laboratory: practical classes for medical and science students.', 'Inside, every microscope has a different slide of human tissue on it, and in the corner there is an organ bath for pharmacology.'] }
    ],
    exits: [{ to: 'lecture', side: 'back', x: 345, label: 'Into the Medical School' }, { to: 'genetics', side: 'back', x: 1150, label: 'Into the Department of Genetics' },
      { to: 'teachlab', side: 'back', x: 1910, label: 'Into the Teaching Laboratory' }, { to: 'map', x: 750, w: 260, label: 'Out to Downing Street' }],
    spawn: [345, 300]
  },

  /* ---------------- the Teaching Laboratory: a microscope at every station, each with its own slide ---------------- */
  teachlab: {
    name: 'The Teaching Laboratory', sub: 'Downing Site · practical classes: a different slide on every microscope, and an organ bath', place: 'medschool', w: 1520, h: 900, wallH: 150, info: true,
    floor: LINO, wall: LAB_WALL,
    labels: [{ x: 40, y: 866, t: 'MICROSCOPES' }, { x: 860, y: 866, t: 'PHARMACOLOGY' }],
    wallItems: [
      { t: 'window', x: 30, w: 160 },
      { t: 'board', x: 220, w: 310, lines: ['Today: histology', '1  Calibrate the graticule', '2  Find it at 4× first', '3  Then 10× and 40×'] },
      { t: 'screen', x: 570, w: 400, content: 'histology', title: 'Liver, stained with H&E' },
      { t: 'poster', x: 1005, kind: 'hands' }, { t: 'poster', x: 1090, kind: 'cell', title: 'Hepatocyte' },
      { t: 'window', x: 1240, w: 150 }, { t: 'clock', x: 1470 }
    ],
    furniture: [
      { t: 'scopebench', x: 70, y: 280, w: 240, n: 1, name: 'STAGE MICROMETER', slide: 'micrometer' },
      { t: 'scopebench', x: 330, y: 280, w: 240, n: 2, name: 'LIVER' },
      { t: 'scopebench', x: 590, y: 280, w: 240, n: 3, name: 'PANCREAS' },
      { t: 'scopebench', x: 850, y: 280, w: 240, n: 4, name: 'SKIN' },
      { t: 'stool', x: 175, y: 372 }, { t: 'stool', x: 435, y: 372 }, { t: 'stool', x: 695, y: 372 }, { t: 'stool', x: 955, y: 372 },
      { t: 'scopebench', x: 70, y: 540, w: 240, n: 5, name: 'TESTIS' },
      { t: 'scopebench', x: 330, y: 540, w: 240, n: 6, name: 'HAEMOCYTOMETER', slide: 'haemo' },
      { t: 'scopebench', x: 590, y: 540, w: 240, n: 7, name: 'SPLEEN' },
      { t: 'organbath', x: 850, y: 540, w: 300 },
      { t: 'stool', x: 175, y: 632 }, { t: 'stool', x: 435, y: 632 }, { t: 'stool', x: 695, y: 632 }, { t: 'stool', x: 900, y: 632 },
      { t: 'sink', x: 1210, y: 152, w: 90 }, { t: 'fridge', x: 1310, y: 152, label: '4 °C · KREBS' }, { t: 'cabinet', x: 1400, y: 160, w: 80 },
      { t: 'desk', x: 1260, y: 420, w: 180, kit: ['monitor', 'papers'], screen: 'table' }, { t: 'chair', x: 1330, y: 500 },
      { t: 'plant', x: 1430, y: 790, big: true }, { t: 'bin', x: 1200, y: 820 }, { t: 'plant', x: 30, y: 790 }
    ],
    people: [
      { label: 'The demonstrator', coat: true, path: [[1220, 620], [1360, 640], [1200, 380]], colour: 2, seed: 241, pause: [3000, 6000], lines: [
        'Welcome to the Teaching Laboratory. This is where medical and science students have their practical classes.',
        'Every microscope has a different slide on it, numbered on the front of the bench. Some of the people you\'re shadowing have left tasks at them: look for the !',
        'The organ bath at the end is a simulation, so no animal is used for it. Replacing animals with another method, where we can, is the first of the 3Rs.'] },
      { label: 'A medical student', coat: true, path: [[344, 420]], colour: 3, seed: 243, lines: ['My first liver nucleus came out at 32 micrometres. I\'d used the calibration for 10× while I was looking through the 40× objective.', 'Calibrate for every objective you use!'] },
      { label: 'A science student', coat: true, path: [[230, 700], [640, 720]], colour: 6, seed: 245, pause: [3000, 6000], lines: ['Always start at 4×. At 40× you can only see a tiny part of the slide, and it\'s very easy to get lost.'] },
      { label: 'A student at the organ bath', coat: true, path: [[1010, 690]], colour: 0, seed: 247 }
    ],
    objects: [
      { id: 'tl-micrometer', x: 190, y: 276, label: 'Station 1: stage micrometer', say: 'station 1 in the Teaching Laboratory', lines: ['A microscope with a stage micrometer on it: a slide with a scale exactly 1 mm long, in 100 divisions of 10 µm.', 'Beside it, a box of slides with a slice of human liver.'],
        lab: { key: 'm01:scope', slide: 'stage-micrometer', label: 'Look down the microscope' } },
      { id: 'tl-liver', x: 450, y: 276, label: 'Station 2: liver', say: 'station 2 in the Teaching Laboratory', lines: ['A slice of human liver, thinner than a single cell, stained with haematoxylin and eosin: nuclei purple, the rest of each cell pink.'],
        lab: { key: 'm08:liver', slide: 'liver', label: 'Look down the microscope' } },
      { id: 'tl-pancreas', x: 710, y: 276, label: 'Station 3: pancreas', say: 'station 3 in the Teaching Laboratory', lines: ['A slice of human pancreas: clusters of cells that make digestive enzymes, and here and there a paler island of cells that makes hormones.'],
        lab: { key: 'm07:organs', slide: 'pancreas', label: 'Look down the microscope' } },
      { id: 'tl-skin', x: 970, y: 276, label: 'Station 4: skin', say: 'station 4 in the Teaching Laboratory', lines: ['A slice of human skin: the epidermis on top, and below it the dermis, with hair follicles and sweat glands.'],
        lab: { key: 'm07:organs', slide: 'skin', label: 'Look down the microscope' } },
      { id: 'tl-testis', x: 190, y: 536, label: 'Station 5: testis', say: 'station 5 in the Teaching Laboratory', lines: ['A slice of human testis, packed with tubules where sperm are made. Most of the tubules have been cut straight across, so they look like rings.'],
        lab: { key: 'm10:testis', slide: 'testis', label: 'Look down the microscope' } },
      { id: 'tl-haemo', x: 450, y: 536, label: 'Station 6: haemocytometer', say: 'station 6 in the Teaching Laboratory', lines: ['A haemocytometer: a thick slide with a grid of squares and a chamber exactly 0.1 mm deep, holding cells mixed with trypan blue.'],
        lab: { key: 'm11:count', slide: 'haemocytometer', label: 'Look down the microscope' } },
      { id: 'tl-spleen', x: 710, y: 536, label: 'Station 7: spleen', say: 'station 7 in the Teaching Laboratory', lines: ['A slice of human spleen: dark purple patches of white pulp, full of lymphocytes, in a sea of red pulp, full of blood.'],
        lab: { key: 'm12:spleen', slide: 'spleen', label: 'Look down the microscope' } },
      { id: 'organbath', x: 922, y: 536, label: 'The organ bath', say: 'the organ bath in the Teaching Laboratory', lines: ['An organ bath: a strip of guinea-pig ileum, part of the small intestine, in warm salt solution with oxygen bubbling through, hung from a force transducer that records how hard it contracts.', 'This one is a simulation, made for the BMS workbench, so no animal was needed.'],
        lab: { key: 'm08:bath', label: 'Use the organ bath' } },
      { id: 'tl-screen', x: 770, y: 150, label: 'The projector screen', lines: ['Haematoxylin sticks to the negatively charged phosphate groups of DNA, so it colours nuclei purple. Eosin colours most proteins pink.', 'Every purple dot on a slide is a nucleus, where a cell keeps its DNA.'] }
    ],
    exits: [{ to: 'downing', x: 700, w: 180, label: 'Out to the Downing Site', spawnAt: [1910, 300] }],
    spawn: [700, 850]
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
      { t: 'dresser', x: 420, y: 680, w: 170, label: 'GARROD · 1902' },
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
      { id: 'bateson-note', x: 505, y: 668, label: 'Garrod\'s paper', lines: ['A paper from 1902 by the physician Archibald Garrod, on alkaptonuria: a rare condition that turns urine black when it meets the air. Many of the children he studied had parents who were first cousins.',
        'Beside it, Bateson and Saunders\' report of the same year, with Bateson\'s note on why: a rare recessive character is most likely to show itself in the children of cousins.'] },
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
      { t: 'bigmodel', x: 760, y: 390 }, { t: 'camera', x: 620, y: 500 }, { t: 'light', x: 900, y: 480 },
      { t: 'seats', x: 1090, y: 520, w: 340, col: '#7a4a2e' }, { t: 'seats', x: 1090, y: 620, w: 340, col: '#7a4a2e' }, { t: 'lectern', x: 1220, y: 410 },
      { t: 'boardstand', x: 300, y: 600, w: 170, lines: ['1874 – 1974', 'What happened', 'when?'] },
      { t: 'plant', x: 40, y: 760, big: true }, { t: 'shelf', x: 1040, y: 152, w: 110 }
    ],
    people: [
      { label: 'A tour guide', path: [[640, 620], [900, 660]], colour: 2, seed: 241, pause: [3000, 6000], lines: ['Welcome to the Old Cavendish. The laboratory opened here in 1874, with James Clerk Maxwell as its first professor, and stayed for a hundred years before moving to West Cambridge in 1974.',
        'The electron was discovered here, and the neutron. The atom was split here. And in 1953 Francis Crick and James Watson built their model of DNA here, from X-ray results that Rosalind Franklin and Maurice Wilkins had made at King\'s College London.',
        'Round the corner is the Eagle, where Crick is said to have announced it at lunch. It\'s on the map.'] },
      { label: 'A visitor', path: [[1150, 590]], colour: 5, seed: 243 }, { label: 'A visitor', path: [[1290, 600]], colour: 0, seed: 245 },
      { label: 'A physics student', path: [[200, 520], [520, 500]], colour: 7, seed: 247 },
      { label: 'A camera operator from the festival', path: [[700, 566]], colour: 4, seed: 249, lines: ['We\'re filming a piece about sickle cell disease for the science festival, by the big model. Best background in Cambridge.'] }
    ],
    objects: [
      { id: 'electron', x: 140, y: 290, label: 'The discharge tube', lines: ['In 1897 J. J. Thomson, the third Cavendish Professor, showed that the rays in glass tubes like this are streams of tiny charged particles, far smaller than atoms: electrons.'] },
      { id: 'split', x: 515, y: 318, label: 'The 1932 case', lines: ['In 1932 James Chadwick discovered the neutron here. In the same year John Cockcroft and Ernest Walton split an atomic nucleus with a particle accelerator, the first time anyone had done it in a controlled way.'] },
      { id: 'dna-model-big', x: 795, y: 300, label: 'The model of DNA', lines: ['Early in 1953 Francis Crick and James Watson built a model of DNA here from metal plates and rods: two strands winding round each other, with the bases paired inside.',
        'Their paper was published in Nature in April 1953, alongside papers by Maurice Wilkins and his colleagues and by Rosalind Franklin and Raymond Gosling, from King\'s College London, whose X-ray results the model depended on.'] },
      { id: 'photo51', x: 900, y: 140, label: 'The X-ray poster', lines: ['A drawing of the kind of pattern in Photo 51, taken in May 1952 at King\'s College London by Raymond Gosling, a PhD student working with Rosalind Franklin. The X shape is the sign of a helix.',
        'Early in 1953 Maurice Wilkins showed the photograph to James Watson, without Franklin\'s knowledge. It helped him and Crick build their model.'] },
      { id: 'crew', x: 650, y: 492, label: 'The festival film crew', lines: ['A camera on a tripod, pointed at the big model of DNA, and a light to make the metal plates shine.'] },
      { id: 'cav-timeline', x: 385, y: 590, label: 'The timeline', lines: ['A hundred years of physics in one building, and a few things that happened nearby.'] }
    ],
    exits: [{ to: 'map', x: 300, w: 170, label: 'Out to Free School Lane' }],
    spawn: [300, 830]
  },

  /* ---------------- the punt jam on the Backs ----------------
     Three rows of punts are jammed nose to tail between the bridges. You can walk along the rows, and step from one
     row to the next on the two punts lying across the river, to reach the reporter stuck in the middle. */
  punts: {
    name: 'The punt jam', sub: 'The Backs, between Clare Bridge and King\'s College Bridge', place: 'punts', w: 2200, h: 1300, wallH: 220, outdoor: true,
    floor: { kind: 'grass', a: '#cfe6c4', b: '#aed3a0' }, wall: { sky: '#d6ecfb' },
    zones: PUNT_ZONES, walls: PUNT_WALLS, wallItems: PUNT_WALL_ITEMS,
    furniture: [
      ...[0, 1, 2, 3, 4, 5, 6].map((k) => ({ t: 'punt', x: 380 + k * 192, y: 400, w: 204, flip: k % 2 === 1, deck: true })),
      ...[0, 1, 2, 3, 4, 5, 6].map((k) => ({ t: 'punt', x: 470 + k * 192, y: 640, w: 204, flip: k % 2 === 0, deck: true })),
      ...[0, 1, 2, 3, 4, 5, 6].map((k) => ({ t: 'punt', x: 380 + k * 192, y: 882, w: 204, flip: k % 2 === 1, deck: true })),
      { t: 'punt', vertical: true, x: 1300, y: 396, w: 300, seed: 2, deck: true }, { t: 'punt', vertical: true, x: 560, y: 636, w: 300, seed: 3, deck: true },
      // punts wedged in between the rows, full of people who would rather not climb out
      { t: 'punt', x: 400, y: 520, w: 200 }, { t: 'punt', x: 640, y: 526, w: 200, flip: true }, { t: 'punt', x: 900, y: 516, w: 200 }, { t: 'punt', x: 1400, y: 522, w: 200, flip: true }, { t: 'punt', x: 1620, y: 516, w: 200 },
      { t: 'punt', x: 700, y: 762, w: 200, flip: true }, { t: 'punt', x: 950, y: 756, w: 200 }, { t: 'punt', x: 1200, y: 766, w: 200, flip: true }, { t: 'punt', x: 1450, y: 758, w: 200 },
      { t: 'camera', x: 396, y: 386 },
      ...PUNT_BANK
    ],
    people: [
      { label: 'The reporter', path: [[660, 424]], colour: 5, seed: 273, lines: ['I\'m meant to be doing a piece about the new virus for tonight\'s news, live from the river. Then the river stopped moving.',
        'If you can help me sort out my script, I can at least do it from here.'] },
      { label: 'A camera operator', path: [[480, 424]], colour: 0, seed: 275, lines: ['Best view in Cambridge, and we can\'t get off the punt.'] },
      { label: 'A punt chauffeur', path: [[1520, 424]], colour: 4, seed: 261, lines: ['Forty punts and nobody moving. Someone tried to turn round under King\'s Bridge, and now we\'re all stuck.',
        'A tip while you wait: in Cambridge we stand on the till, the flat deck at the back, and push with the open end in front. In Oxford they stand in the boat and go the other way round. Both sides think the other is wrong.'] },
      { label: 'A punt chauffeur, stuck', path: [[1000, 664]], colour: 1, seed: 265, lines: ['You can walk across the punts if you\'re careful. Mind the gaps: the two lying across the river join the rows up.'] },
      { label: 'A punter', path: [[1650, 906]], colour: 3, seed: 267, lines: ['First time on the river. I\'ve been pushing for twenty minutes and we\'ve moved about a metre.'] },
      { label: 'A stuck visitor', path: [[760, 664]], colour: 6, seed: 263, lines: ['We\'ve been here twenty minutes! Is it always like this?'] }, { label: 'A stuck visitor', aboard: 'punt', path: [[700, 548]], colour: 3, seed: 287 },
      { label: 'A stuck visitor', aboard: 'punt', path: [[980, 540]], colour: 2, seed: 277 }, { label: 'A stuck visitor', aboard: 'punt', path: [[1480, 546]], colour: 7, seed: 279 },
      { label: 'A stuck visitor', aboard: 'punt', path: [[780, 786]], colour: 5, seed: 281 }, { label: 'A stuck visitor', aboard: 'punt', path: [[1300, 790]], colour: 0, seed: 283 },
      { label: 'A student', path: [[140, 270], [2060, 262]], colour: 5, seed: 271, pause: [4000, 7000] },
      { label: 'A visitor with a map', path: [[300, 1080], [1300, 1076], [2000, 1090]], colour: 2, seed: 285, speed: 90 }
    ],
    objects: [
      { id: 'script', x: 700, y: 420, label: 'The reporter\'s script', lines: ['The reporter\'s script, held together with a bulldog clip.'] },
      ...PUNT_OBJECTS
    ],
    exits: [{ to: 'map', x: 1100, w: 260, label: 'Back to the map' }],
    spawn: [1100, 1250],
    // once the script is fixed, the river starts moving again: come back and the jam has gone
    cleared: {
      when: 'c4-script',
      sub: 'The Backs, between Clare Bridge and King\'s College Bridge · moving again',
      furniture: [
        { t: 'punt', x: 520, y: 470, w: 204 }, { t: 'punt', x: 1180, y: 600, w: 204, flip: true }, { t: 'punt', x: 1560, y: 430, w: 204 },
        { t: 'punt', x: 380, y: 882, w: 204, deck: true }, { t: 'punt', x: 1540, y: 882, w: 204, flip: true, deck: true },
        { t: 'camera', x: 860, y: 1010 }, { t: 'light', x: 1060, y: 1000 },
        ...PUNT_BANK
      ],
      people: [
        { label: 'The reporter', path: [[960, 1060]], colour: 5, seed: 273, lines: ['We went out live from the bank, and the script was right. Thank you! The newsroom says that was the clearest piece we\'ve done on the virus.'] },
        { label: 'A camera operator', path: [[880, 1120]], colour: 0, seed: 275 },
        { label: 'A punt chauffeur', path: [[1640, 905]], colour: 4, seed: 261, lines: ['Moving again! The fellow who turned round under the bridge has gone off to think about what he did.'] }, { label: 'A punter', aboard: 'punt', path: [[1250, 624]], colour: 1, seed: 265 },
        { label: 'A punter', aboard: 'punt', path: [[600, 494]], colour: 3, seed: 267 }, { label: 'A visitor', aboard: 'punt', path: [[1640, 454]], colour: 6, seed: 263 },
        { label: 'A student', path: [[140, 270], [2060, 262]], colour: 5, seed: 271, pause: [4000, 7000] },
        { label: 'A visitor with a map', path: [[300, 1080], [1300, 1076], [2000, 1090]], colour: 2, seed: 285, speed: 90 }
      ],
      objects: [
        { id: 'script', x: 960, y: 1000, label: 'The reporter\'s script', lines: ['The reporter\'s script, with your corrections in red pen: what we know, what we don\'t, and what you can do.'] },
        ...PUNT_OBJECTS
      ]
    }
  },

  /* ---------------- Newnham College: the gardens, the corridor, the library and the hall ---------------- */
  newnham: {
    name: 'Newnham College', sub: 'Sidgwick Avenue · the gardens, with an exhibition on an open day', place: 'newnham', w: 2600, h: 1320, wallH: 290, outdoor: true,
    floor: { kind: 'grass', a: '#cfe6c4', b: '#aed3a0' }, wall: { sky: '#d6ecfb' },
    zones: [{ kind: 'gravel', x: 0, y: 296, w: 2600, h: 64, rx: 0 }, { kind: 'gravel', x: 1004, y: 356, w: 80, h: 760, rx: 0 }, { kind: 'mound', x: 160, y: 820, w: 440, h: 280 },
      { kind: 'gravel', x: 1560, y: 450, w: 340, h: 200, rx: 10, col: '#e3dccb' }, { kind: 'water', x: 1640, y: 506, w: 180, h: 90, rx: 10 },   // the sunken garden and its pool
      { x: 1560, y: 1000, w: 190, h: 110, col: '#e9c46a', rx: 6 }],                                                                            // a picnic rug
    wallItems: [
      { t: 'treeline', x: 0, w: 2600 },
      { t: 'facade', x: 20, w: 640, col: '#c9775c', trim: '#f4efe6', gables: true, chimneys: true, storeys: 2, label: 'KENNEDY BUILDINGS' },
      { t: 'facade', x: 690, w: 720, col: '#c27056', trim: '#f4efe6', gables: true, chimneys: true, storeys: 2, label: 'CLOUGH HALL' },
      { t: 'facade', x: 1440, w: 650, col: '#c9775c', trim: '#f4efe6', gables: true, chimneys: true, storeys: 2, label: 'SIDGWICK HALL' },
      { t: 'gatehouse', x: 2120, w: 440 }, { t: 'door', x: 1000, w: 90, col: '#f4efe6' }
    ],
    furniture: [
      { t: 'boardstand', x: 180, y: 470, w: 170, lines: ['Edith Saunders', '1865 – 1945'] },
      { t: 'boardstand', x: 420, y: 470, w: 170, lines: ['Rosalind Franklin', '1920 – 1958'] },
      { t: 'boardstand', x: 660, y: 470, w: 170, lines: ['The Newnham', 'Mendelians', '1900 – 1910'] },
      { t: 'boardstand', x: 1220, y: 560, w: 170, lines: ['Women in science', 'at Cambridge', 'a timeline'] },
      { t: 'bed', x: 870, y: 430, w: 120, d: 60, plant: 'mixed', seed: 21 }, { t: 'bed', x: 870, y: 600, w: 120, d: 60, plant: 'mixed', seed: 22 }, { t: 'bed', x: 870, y: 770, w: 120, d: 60, plant: 'mixed', seed: 23 },
      { t: 'bed', x: 1098, y: 430, w: 120, d: 60, plant: 'mixed', seed: 24 }, { t: 'bed', x: 1098, y: 600, w: 120, d: 60, plant: 'mixed', seed: 25 }, { t: 'bed', x: 1098, y: 770, w: 120, d: 60, plant: 'mixed', seed: 26 },
      { t: 'bed', x: 2140, y: 440, w: 420, d: 60, plant: 'rosesfox', seed: 28 }, { t: 'sundial', x: 362, y: 900 },
      { t: 'tree', x: 1420, y: 820, size: 1.15 }, { t: 'tree', x: 760, y: 1120, size: 0.9 }, { t: 'tree', x: 60, y: 560, size: 0.9 },
      { t: 'hedge', x: 40, y: 1250, w: 640 }, { t: 'hedge', x: 900, y: 1250, w: 700 }, { t: 'hedge', x: 1860, y: 1250, w: 700 },
      ...[[2080, 900], [2240, 920], [2400, 900], [2160, 1080], [2320, 1100], [2480, 1080]].map(([x, y]) => ({ t: 'tree', x, y, size: 0.55 })),
      { t: 'parkbench', x: 1300, y: 1120 }, { t: 'parkbench', x: 1676, y: 680 }, { t: 'parkbench', x: 480, y: 760 }, { t: 'parkbench', x: 1960, y: 1000 }
    ],
    people: [
      { label: 'A student guide', hairStyle: 'long', path: [[560, 640], [880, 1000]], colour: 2, seed: 281, pause: [4000, 7000], lines: ['Welcome to Newnham! The college began in 1871 with five students in a rented house on Regent Street. Old Hall, by the Pfeiffer Arch, was its first building here, in 1875.',
        'Women studied here and sat the same exams as men for decades before the University would give them degrees. That only changed in 1948.',
        'Today\'s exhibition is about our scientists, and there\'s a timeline to put in order. The archivist has the original reports in the library: in through the corridor by Clough Hall.'] },
      { label: 'A student', hairStyle: 'curly', path: [[300, 1040]], colour: 7, seed: 283, lines: ['I\'m reading Natural Sciences, like Rosalind Franklin did. She came here in 1938 to study chemistry, and there\'s a college building named after her now.'] },
      { label: 'A gardener', hairStyle: 'short', path: [[2200, 540], [2480, 560]], colour: 0, seed: 285, lines: ['White roses, with white foxgloves among them in June: the first thing you see as you come through the arch.', 'The college began planning this garden in 1892. There was an orchard, and for a while the college kept pigs and chickens too.'] },
      { label: 'A fellow of the college', hairStyle: 'bob', path: [[2480, 392]], colour: 1, seed: 289, lines: ['That\'s the Pfeiffer Arch, finished in 1893. It was the college\'s main entrance until 1949; now most people come in from Sidgwick Avenue.', 'Through it is Newnham Walk, and the way back into town.'] },
      { label: 'A student, reading', hairStyle: 'long', path: [[1600, 1060]], colour: 4, seed: 291 }, { label: 'A student, reading', hairStyle: 'bun', path: [[1700, 1050]], colour: 6, seed: 293 },
      { label: 'A visitor', hairStyle: 'long', path: [[820, 620], [1300, 700], [1900, 640]], colour: 5, seed: 287, speed: 85 }
    ],
    objects: [
      { id: 'saunders', x: 265, y: 466, label: 'The Edith Saunders board', lines: ['Edith Saunders came to Newnham in 1884 on a scholarship from Birmingham. In 1888 her exam results reached the level of a first-class degree, but as a woman she could not be given one.',
        'She stayed to teach and research, was put in charge of the Balfour Biological Laboratory for Women, and became William Bateson\'s first collaborator. The geneticist J. B. S. Haldane called her the mother of British plant genetics.'] },
      { id: 'franklin', x: 505, y: 466, label: 'The Rosalind Franklin board', lines: ['Rosalind Franklin came to Newnham in 1938 and studied chemistry within Natural Sciences, finishing in 1941. She stayed in Cambridge for a PhD, completed in 1945.',
        'At King\'s College London her X-ray photographs of DNA, including Photo 51, taken with her student Raymond Gosling in 1952, showed its helical shape. She died in 1958, aged 37.'] },
      { id: 'mendelians', x: 745, y: 466, label: 'The Newnham Mendelians board', lines: ['Between 1900 and 1910 a group of women from Newnham worked with William Bateson on breeding experiments with plants and animals. Historians call them the Newnham Mendelians.',
        'Edith Saunders was the first of them. Another, Muriel Wheldale, went on to study the chemistry of the pigments that colour flowers.'] },
      { id: 'nn-timeline', x: 1305, y: 556, label: 'The timeline board', lines: ['A timeline of women in Cambridge science, with the dates covered up.'] },
      { id: 'champneys', x: 330, y: 300, label: 'The halls', lines: ['Basil Champneys was Newnham\'s architect for forty years, from 1873 to 1913, so the halls match: red brick, white window frames and curly Dutch gables. The style is called "Queen Anne".',
        'From left to right: the Kennedy Buildings, Clough Hall and Sidgwick Hall. Old Hall, the first of them all, opened in 1875 beside the Pfeiffer Arch.'] },
      { id: 'pfeiffer', x: 2240, y: 310, label: 'The Pfeiffer Arch', lines: ['The Pfeiffer Arch was finished in 1893, giving the college a grand entrance from Newnham Walk. The bronze gates beneath it, the Clough Gates, are a memorial to Anne Clough, the first principal, and they are decorated with sunflowers.',
        'In October 1921, after the University voted once again not to give women full degrees, a crowd of male students rammed these gates with a handcart and smashed their lower half. They were mended.'] },
      { id: 'sunken', x: 1730, y: 470, label: 'The sunken garden', lines: ['Down a few steps behind the rose border, a formal pool among roses: a memorial to Henry Sidgwick, the philosopher who helped to found the college.'] },
      { id: 'mound', x: 380, y: 920, label: 'The Mound', lines: ['The Mound: a grassy hill at the west end of the garden, with a stone seat and a sundial on top, and a view back over the lawns to the halls.'] }
    ],
    exits: [{ to: 'nn-corridor', side: 'back', x: 1045, label: 'Into the corridor', spawnAt: [110, 430] }, { to: 'map', side: 'back', x: 2340, label: 'Out through the Clough Gates' }],
    spawn: [2340, 420]
  },

  'nn-corridor': {
    name: 'The corridor', sub: 'Newnham College · the long corridor that joins the halls', place: 'newnham', w: 3600, h: 560, wallH: 200,
    floor: { kind: 'wood', a: '#efe3cc', b: '#dfcfae' }, wall: { a: '#f4efe6', b: '#e2d8c6' },
    wallItems: [
      ...[120, 420, 1080, 1700, 2000, 2460, 2760, 3060, 3360].map((x) => ({ t: 'archwindow', x, w: 110 })),
      { t: 'door', x: 860, w: 90, col: '#8a5a32' }, { t: 'door', x: 2160, w: 90, col: '#8a5a32' },
      { t: 'notice', x: 1340, w: 140 }, { t: 'painting', x: 1520, w: 120, y: 40 }
    ],
    furniture: [
      { t: 'sofa', x: 1080, y: 232, w: 130, col: '#7a4a2e' }, { t: 'sofa', x: 2460, y: 232, w: 130, col: '#7a4a2e' }, { t: 'sofa', x: 3060, y: 232, w: 130, col: '#7a4a2e' },
      { t: 'plant', x: 660, y: 470, big: true }, { t: 'plant', x: 1880, y: 470, big: true }, { t: 'plant', x: 3200, y: 470, big: true },
      { t: 'boardstand', x: 1500, y: 380, w: 170, lines: ['The corridor', 'joins the halls,', 'rain or shine'] }
    ],
    people: [
      { label: 'A student', hairStyle: 'long', path: [[200, 300], [3400, 320]], colour: 3, seed: 401, speed: 120 },
      { label: 'A student', hairStyle: 'bob', path: [[3300, 420], [600, 430]], colour: 6, seed: 403, speed: 110 },
      { label: 'A fellow of the college', hairStyle: 'bun', path: [[2300, 380], [2900, 400]], colour: 1, seed: 405, lines: ['They say this is one of the longest corridors in Europe. It certainly feels like it when you\'re late for supper.'] },
      { label: 'A student with a cello', hairStyle: 'long', path: [[1250, 300]], colour: 0, seed: 407 }
    ],
    objects: [
      { id: 'corridor-board', x: 1585, y: 376, label: 'The corridor board', lines: ['Basil Champneys\' corridor runs through the halls, so students could walk from one to the next without going out in the rain. Anne Clough, the first principal, wanted it for the light and the views of the garden.',
        'It is said to be one of the longest continuous corridors in Europe.'] },
      { id: 'societies', x: 1410, y: 160, label: 'The noticeboard', lines: ['Boat club trials. Choir practice. Croquet on the lawn on Sunday. And from the science society: "Women in genetics, from Edith Saunders to today", Thursday, in the library.'] }
    ],
    exits: [
      { to: 'newnham', side: 'left', y: 430, h: 170, label: 'Out to the gardens', spawnAt: [1045, 400] },
      { to: 'newnham', side: 'right', y: 430, h: 170, label: 'Out by the Pfeiffer Arch', spawnAt: [2240, 420] },
      { to: 'nn-hall', side: 'back', x: 905, label: 'Into Clough Hall' }, { to: 'nn-library', side: 'back', x: 2205, label: 'Into the Yates Thompson Library' }
    ],
    spawn: [110, 430]
  },

  'nn-library': {
    name: 'The Yates Thompson Library', sub: 'Newnham College · the library, and the college archive', place: 'newnham', w: 1800, h: 900, wallH: 320,
    floor: { kind: 'wood', a: '#e2cfa8', b: '#cbb184' }, wall: { a: '#efe6d4', b: '#d9c9ab' },
    wallItems: [{ t: 'vault', col: '#3d6fb5', marks: true }, { t: 'bookwall', x: 18, w: 760 }, { t: 'bookwall', x: 1022, w: 760 }, { t: 'archwindow', x: 840, w: 120, y: 150 }],
    furniture: [
      { t: 'readtable', x: 200, y: 440, w: 320 }, { t: 'readtable', x: 200, y: 640, w: 320 }, { t: 'readtable', x: 1260, y: 440, w: 320 },
      { t: 'chair', x: 250, y: 400 }, { t: 'chair', x: 420, y: 400 }, { t: 'chair', x: 330, y: 600 }, { t: 'chair', x: 1380, y: 400 },
      { t: 'dresser', x: 820, y: 560, w: 170, label: 'REPORT I · 1902' }, { t: 'vitrine', x: 1260, y: 650, w: 180, items: ['notebook', 'notebook', 'notebook'], label: 'SAUNDERS\' PAPERS' },
      { t: 'plant', x: 40, y: 790, big: true }, { t: 'plant', x: 1720, y: 790, big: true }
    ],
    people: [
      { label: 'The college archivist', hairStyle: 'bob', path: [[760, 700], [1040, 720]], colour: 2, seed: 411, pause: [3000, 6000], lines: ['Welcome to the Yates Thompson Library, built in the 1890s and given by Henry Yates Thompson, a great collector of old books and manuscripts. Look up: thirteen of the panels on the ceiling carry the marks of early printers.',
        'The archives keep the college\'s records from its very beginning. In the case today: the 1902 report to the Royal Society\'s Evolution Committee, by W. Bateson and Miss E. R. Saunders, "Lecturer, Newnham College".'] },
      { label: 'A librarian', hairStyle: 'short', path: [[1600, 520], [1620, 760]], colour: 5, seed: 413 },
      { label: 'A student, reading', hairStyle: 'long', path: [[360, 420]], colour: 7, seed: 415 }, { label: 'A student, reading', hairStyle: 'curly', path: [[1440, 560]], colour: 3, seed: 417 }
    ],
    objects: [
      { id: 'report-1902', x: 905, y: 548, label: 'The 1902 report', lines: ['Reports to the Evolution Committee of the Royal Society, Report I: experiments by W. Bateson and Miss E. R. Saunders, presented in December 1901 and printed in 1902.',
        'In it they gave new names to the two forms of a character that separate in a cross, allelomorphs, and to plants and animals that carry them: a heterozygote has two different allelomorphs, and a homozygote two the same. Among their crosses: hoary and smooth stocks.'] },
      { id: 'ceiling', x: 640, y: 330, label: 'The ceiling', lines: ['A blue barrel vault, painted with panels. Thirteen of them show printers\' marks: the badges that early European printers put in their books.'] },
      { id: 'saunders-papers', x: 1350, y: 638, label: 'Saunders\' later papers', lines: ['Saunders\' papers in the Journal of Genetics, from 1911 to 1928: years of crosses with stocks, from hoary and smooth leaves to the colour of the flowers and why some stocks have double flowers.'] }
    ],
    exits: [{ to: 'nn-corridor', x: 900, w: 180, label: 'Back to the corridor', spawnAt: [2205, 290] }],
    spawn: [900, 850]
  },

  'nn-hall': {
    name: 'Clough Hall', sub: 'Newnham College · the dining hall', place: 'newnham', w: 2000, h: 880, wallH: 280,
    floor: { kind: 'wood', a: '#e8d6b2', b: '#d3bb8f' }, wall: { a: '#f4efe6', b: '#e2d8c6' },
    zones: [{ x: 560, y: 290, w: 880, h: 130, col: '#d9c3a0', rx: 0 }],
    wallItems: [...[110, 380, 1520, 1790].map((x) => ({ t: 'archwindow', x, w: 100, y: 110 })), { t: 'painting', x: 640, y: 90, w: 150 }, { t: 'painting', x: 925, y: 70, w: 150 }, { t: 'painting', x: 1210, y: 90, w: 150 }],
    furniture: [
      { t: 'table', x: 700, y: 310, w: 600, d: 80 },
      { t: 'longtable', x: 140, y: 470, w: 760 }, { t: 'longtable', x: 1100, y: 470, w: 760 }, { t: 'longtable', x: 140, y: 660, w: 760 }, { t: 'longtable', x: 1100, y: 660, w: 760 },
      { t: 'plant', x: 40, y: 790, big: true }, { t: 'plant', x: 1920, y: 790, big: true }
    ],
    people: [
      { label: 'A member of the kitchen staff', hairStyle: 'bun', path: [[1000, 620], [1000, 800], [300, 820], [1700, 820]], colour: 4, seed: 421, lines: ['Lunch is at half past twelve. The soup today is leek and potato, and there\'s a cake for someone\'s birthday.'] },
      { label: 'A student', hairStyle: 'long', path: [[930, 440]], colour: 2, seed: 423 }, { label: 'A student', hairStyle: 'curly', path: [[1060, 610]], colour: 6, seed: 425 }, { label: 'A student', hairStyle: 'long', path: [[120, 640]], colour: 0, seed: 427 },
      { label: 'A fellow of the college', hairStyle: 'short', path: [[640, 420], [1360, 430]], colour: 1, seed: 429 }
    ],
    objects: [
      { id: 'clough-hall', x: 1000, y: 296, label: 'Clough Hall', lines: ['Clough Hall, the dining hall, built in the 1880s by Basil Champneys and named after Anne Jemima Clough, Newnham\'s first principal.'] }
    ],
    exits: [{ to: 'nn-corridor', x: 1000, w: 180, label: 'Back to the corridor', spawnAt: [905, 290] }],
    spawn: [1000, 830]
  },

  /* ---------------- cricket on Parker's Piece ---------------- */
  cricket: {
    name: 'Cricket on Parker\'s Piece', sub: 'A Saturday match, by the Hobbs Pavilion', place: 'cricket', w: 2600, h: 1500, wallH: 190, outdoor: true,
    floor: { kind: 'grass', a: '#cfe6c4', b: '#aed3a0' }, wall: { sky: '#d9f0ff' },
    zones: [
      { kind: 'path', points: [[1360, 190], [2600, 1430]] }, { kind: 'path', points: [[1970, 1500], [2600, 870]] },   // the diagonal paths across the Piece
      { kind: 'rope', x: 240, y: 310, w: 1520, h: 940 },
      { x: 970, y: 760, w: 320, h: 90, col: '#dfe6b5', rx: 4 }, { x: 994, y: 760, w: 4, h: 90, col: '#ffffff', rx: 0 }, { x: 1262, y: 760, w: 4, h: 90, col: '#ffffff', rx: 0 }
    ],
    blocks: [{ x: 970, y: 764, w: 320, h: 82 }],
    wallItems: [{ t: 'treeline', x: 0, w: 2600 }, { t: 'facade', x: 40, w: 600, label: 'HOBBS PAVILION', col: '#f1ead8' },
      { t: 'facade', x: 780, w: 900, col: '#e8dcc6', storeys: 3, chimneys: true }, { t: 'facade', x: 1840, w: 720, col: '#efe6d2', storeys: 3, chimneys: true, gables: true }],
    furniture: [
      { t: 'stumps', x: 980, y: 784 }, { t: 'stumps', x: 1250, y: 784 },
      { t: 'sightscreen', x: 170, y: 760 }, { t: 'sightscreen', x: 1830, y: 760 },
      { t: 'scoreboard', x: 2060, y: 300, lines: ['TOTAL 142', 'WICKETS 6', 'OVERS 31'] }, { t: 'lowtable', x: 2150, y: 560, w: 90, kit: ['papers'] },
      // Leo's team, in front of the pavilion
      { t: 'parkbench', x: 120, y: 290 }, { t: 'parkbench', x: 250, y: 290 }, { t: 'kitbag', x: 400, y: 300 }, { t: 'kitbag', x: 120, y: 370 }, { t: 'drinks', x: 620, y: 290 },
      { t: 'deckchair', x: 80, y: 1260 }, { t: 'deckchair', x: 150, y: 1280, col: '#c8102e' }, { t: 'deckchair', x: 230, y: 1300, col: '#17803a' }, { t: 'deckchair', x: 1860, y: 1100, col: '#e08a00' },
      { t: 'monolith', x: 60, y: 560, lines: ['CAMBRIDGE', 'RULES', '1848'] },
      { t: 'lamppost', x: 2305, y: 1136 },
      { t: 'tree', x: 40, y: 1060, size: 0.9 }, { t: 'tree', x: 2470, y: 420, size: 0.9 }, { t: 'tree', x: 1720, y: 1390, size: 0.8 }, { t: 'parkbench', x: 2450, y: 1250 }, { t: 'bikes', x: 2420, y: 700, n: 2 }
    ],
    people: [
      { label: 'The club scorer', path: [[2200, 640]], colour: 1, seed: 301, lines: ['Forty-one seasons I\'ve been scoring on Parker\'s Piece. Every run and every wicket, in pencil.',
        'Jack Hobbs learned his cricket on this grass. He was born in Cambridge in 1882 and practised here before work; he went on to score more first-class runs than anyone in history.',
        'The pavilion over there is named after him. Want to help me with the averages? The book is on the table.'] },
      { label: 'The batter', path: [[1240, 874]], colour: 3, seed: 303 }, { label: 'The other batter', path: [[1000, 874]], colour: 0, seed: 313 },
      { label: 'The bowler', path: [[760, 806], [930, 806]], colour: 6, seed: 305, pause: [2500, 4000] }, { label: 'The wicketkeeper', path: [[1330, 806]], colour: 2, seed: 315 },
      { label: 'The umpire', path: [[950, 744]], colour: 7, seed: 317, lines: ['Over! Field change, please, and somebody tell square leg to wake up.'] },
      { label: 'A fielder', path: [[520, 560], [580, 600]], colour: 0, seed: 307 }, { label: 'A fielder', path: [[1480, 640]], colour: 5, seed: 309 },
      { label: 'A fielder', path: [[1420, 1080], [1360, 1120]], colour: 4, seed: 319 }, { label: 'A fielder', path: [[660, 1100]], colour: 1, seed: 321 }, { label: 'A fielder', path: [[420, 860]], colour: 3, seed: 323 },
      { label: 'Leo\'s coach', path: [[560, 400], [760, 410]], colour: 4, seed: 325, lines: ['Leo\'s in the pavilion, padding up: he\'s in next. He was in hospital with a chest infection last month, so we\'re all pleased to see him back.',
        'It\'s the hottest day of the year so far. His physio has given me a list of things to keep an eye on.'] },
      { label: 'A teammate, padded up', path: [[180, 334]], colour: 6, seed: 327 }, { label: 'A teammate', path: [[310, 340]], colour: 2, seed: 329 },
      { label: 'A spectator', path: [[160, 1330]], colour: 7, seed: 311, lines: ['Cricket on Parker\'s Piece on a Saturday: is there anything better? The county and the University played their big matches here until 1846.'] },
      { label: 'A dog walker', path: [[2050, 1420], [2560, 910]], colour: 5, seed: 331, speed: 80 },
      { label: 'A cyclist, walking', path: [[1420, 250], [2560, 1390]], colour: 0, seed: 333, speed: 100 }
    ],
    objects: [
      { id: 'scorebook', x: 2195, y: 556, label: 'The scorebook', lines: ['Every ball of the innings, in pencil: dots for no runs, numbers for runs, W for a wicket.'] },
      { id: 'drinks', x: 690, y: 282, label: 'The drinks table', lines: ['Water, squash, paper cups, and a tub of salty crisps, set out for Leo\'s team.'] },
      { id: 'pavilion', x: 340, y: 180, label: 'The Hobbs Pavilion', lines: ['The pavilion was paid for by the public and opened in 1930, with Jack Hobbs there to see it. It is named after him: he grew up in Cambridge and learned to play on Parker\'s Piece.'] },
      { id: 'rules', x: 105, y: 552, label: 'The Cambridge Rules stone', lines: ['In 1848 University students agreed one set of rules for playing football on Parker\'s Piece, so that players from different schools could play together.',
        'When the Football Association wrote its own rules in 1863, it drew heavily on them. This granite sculpture remembers them.'] },
      { id: 'reality', x: 2320, y: 1130, label: 'The lamppost in the middle', lines: ['A cast-iron lamppost where the paths across Parker\'s Piece cross, said to be the oldest electric lamppost in Cambridge. Since the 1970s someone has kept the words "Reality Checkpoint" painted on its base, and nobody agrees why.'] }
    ],
    exits: [{ to: 'map', x: 500, w: 220, label: 'Back to the map' }, { to: 'fair', x: 1600, w: 220, label: 'Across the grass to the careers fair', spawnAt: [1450, 820] }],
    spawn: [500, 1450]
  },

  /* ---------------- the University Botanic Garden ---------------- */
  botanic: {
    name: 'The Botanic Garden', sub: 'The University Botanic Garden · sixteen hectares, glasshouses, a lake and the genetics beds', place: 'botanic', w: 3200, h: 2000, wallH: 250, outdoor: true,
    floor: { kind: 'grass', a: '#cfe6c4', b: '#aed3a0' }, wall: { sky: '#d6ecfb' },
    zones: [
      { kind: 'gravel', x: 540, y: 256, w: 1920, h: 70, rx: 10 }, { kind: 'gravel', x: 0, y: 1040, w: 3200, h: 76, rx: 0 },
      { kind: 'gravel', x: 1466, y: 320, w: 70, h: 730, rx: 0 }, { kind: 'gravel', x: 3030, y: 1110, w: 76, h: 890, rx: 0 },
      { kind: 'gravel', x: 60, y: 380, w: 1080, h: 610, rx: 18, col: '#efe6cf' },
      // the grass maze: long grass, with the paths mown through it
      { kind: 'meadow', solid: true, x: 1600, y: 380, w: 780, h: 36 }, { kind: 'meadow', solid: true, x: 1600, y: 380, w: 36, h: 580 }, { kind: 'meadow', solid: true, x: 2344, y: 380, w: 36, h: 580 },
      { kind: 'meadow', solid: true, x: 1600, y: 924, w: 330, h: 36 }, { kind: 'meadow', solid: true, x: 2050, y: 924, w: 330, h: 36 },
      { kind: 'meadow', solid: true, x: 1700, y: 480, w: 120, h: 36 }, { kind: 'meadow', solid: true, x: 1900, y: 480, w: 380, h: 36 }, { kind: 'meadow', solid: true, x: 1700, y: 480, w: 36, h: 380 },
      { kind: 'meadow', solid: true, x: 2244, y: 480, w: 36, h: 380 }, { kind: 'meadow', solid: true, x: 1700, y: 824, w: 580, h: 36 },
      { kind: 'meadow', solid: true, x: 1800, y: 580, w: 380, h: 36 }, { kind: 'meadow', solid: true, x: 1800, y: 580, w: 36, h: 180 }, { kind: 'meadow', solid: true, x: 2144, y: 580, w: 36, h: 120 },
      { kind: 'meadow', solid: true, x: 1800, y: 724, w: 260, h: 36 },
      // the lake, and the fen display beside it, with its boardwalk
      { kind: 'water', x: 1520, y: 1210, w: 960, h: 590, rx: 120 },
      { kind: 'water', x: 2580, y: 1250, w: 400, h: 460, rx: 40 }, { kind: 'boardwalk', x: 2540, y: 1452, w: 500, h: 60 }
    ],
    wallItems: [{ t: 'treeline', x: 0, w: 3200 }, { t: 'glasshouse', x: 560, w: 1880 }, { t: 'door', x: 1455, w: 90, col: '#8a5a32' }],
    furniture: [
      // the genetics beds, where crosses like Bateson and Saunders' are grown
      { t: 'wigwam', x: 120, y: 430, col: '#7b3fa8' }, { t: 'wigwam', x: 220, y: 430, col: '#c8102e' }, { t: 'wigwam', x: 320, y: 430, col: '#f4a6c8' },
      { t: 'bed', x: 560, y: 460, w: 300, plant: 'stocks', seed: 2 }, { t: 'plantlabel', x: 870, y: 470 },
      { t: 'bed', x: 120, y: 660, w: 300, plant: 'biscutella', seed: 3 }, { t: 'plantlabel', x: 430, y: 670 },
      { t: 'bed', x: 560, y: 660, w: 300, plant: 'snapdragons', seed: 4 }, { t: 'plantlabel', x: 870, y: 670 },
      { t: 'boardstand', x: 940, y: 460, w: 170, lines: ['Punnett\'s square', 'Hh × Hh', '3 hoary : 1 smooth'] },
      { t: 'boardstand', x: 940, y: 660, w: 170, lines: ['Darwin\'s', 'snapdragons', 'normal and', 'peloric'] },
      { t: 'boardstand', x: 120, y: 850, w: 190, lines: ['The genetics beds', 'Crosses like those', 'Bateson and Saunders', 'grew here from 1897'] },
      { t: 'shed', x: 840, y: 860, w: 200 }, { t: 'wheelbarrow', x: 540, y: 880 },
      // the lily pond and its fountain
      { t: 'fountain', x: 1180, y: 560 }, { t: 'parkbench', x: 1170, y: 760 }, { t: 'parkbench', x: 1320, y: 760 },
      // the rock garden
      { t: 'rockery', x: 2480, y: 420, w: 260, seed: 1 }, { t: 'rockery', x: 2820, y: 440, w: 300, seed: 2 }, { t: 'rockery', x: 2520, y: 640, w: 240, seed: 3 },
      { t: 'rockery', x: 2860, y: 660, w: 260, seed: 4 }, { t: 'rockery', x: 2500, y: 850, w: 300, seed: 5 }, { t: 'bed', x: 2880, y: 870, w: 240, plant: 'alpine', seed: 6 },
      // the systematic beds: plants grouped by family, in island beds
      ...[100, 360, 620, 880, 1140].flatMap((x, i) => [1230, 1400, 1570, 1740].map((y, j) => ({ t: 'bed', x, y, w: 200, d: 64, plant: 'family', seed: i * 4 + j + 10 }))),
      { t: 'platform', x: 600, y: 1850, w: 240, d: 100 },
      // the lake, its bamboo, and the reeds of the fen
      { t: 'bamboo', x: 1560, y: 1150 }, { t: 'bamboo', x: 1690, y: 1140, size: 1.1 }, { t: 'bamboo', x: 1830, y: 1150, size: 0.9 },
      { t: 'lilypads', x: 1700, y: 1360, w: 220, d: 90 }, { t: 'lilypads', x: 2120, y: 1580, w: 200, d: 80 },
      { t: 'reeds', x: 2600, y: 1280, w: 170 }, { t: 'reeds', x: 2800, y: 1300, w: 150 }, { t: 'reeds', x: 2620, y: 1580, w: 140 }, { t: 'reeds', x: 2820, y: 1600, w: 140 },
      // trees and seats about the place
      { t: 'tree', x: 1240, y: 860, size: 1.1 }, { t: 'tree', x: 2440, y: 960, size: 0.9 }, { t: 'tree', x: 1580, y: 1860, size: 1.2 }, { t: 'tree', x: 2300, y: 1860 },
      { t: 'tree', x: 60, y: 1880, size: 0.8 }, { t: 'tree', x: 1200, y: 1880, size: 0.9 }, { t: 'tree', x: 2700, y: 1840, size: 1.1 },
      { t: 'parkbench', x: 300, y: 1000 }, { t: 'parkbench', x: 2100, y: 1000 }, { t: 'parkbench', x: 2650, y: 1130 }, { t: 'parkbench', x: 1960, y: 1880 },
      { t: 'boardstand', x: 2840, y: 1780, w: 170, lines: ['The Garden', 'Bought 1831', 'Opened 1846'] }
    ],
    people: [
      { label: 'A plant scientist', path: [[460, 590], [960, 610], [700, 800]], colour: 2, seed: 321, pause: [3000, 6000], lines: ['These beds grow crosses like the ones William Bateson and Edith Saunders made in this garden. They began in 1897, in its allotments and glasshouses.',
        'Saunders worked on stocks for years. Some have hoary leaves, covered in fine hairs; some have smooth ones, which botanists call glabrous. Cross two plants that each carry both kinds and about one seedling in four comes up smooth.',
        'The boards by the beds show it as Punnett drew it: a square.'] },
      { label: 'A teacher', path: [[1110, 940]], colour: 1, seed: 323, lines: ['We\'re here for the genetics beds. Half my class has just discovered that Mendel\'s ratios turn up in snapdragons too.'] },
      { label: 'A student on a school trip', path: [[980, 1000]], colour: 5, seed: 325 }, { label: 'A student on a school trip', path: [[1060, 1010]], colour: 7, seed: 327 }, { label: 'A student on a school trip', path: [[1170, 990]], colour: 3, seed: 329 },
      { label: 'A horticulturist', path: [[500, 1330], [780, 1500], [1060, 1330]], colour: 4, seed: 331, lines: ['The systematic beds were laid out in the 1840s: about 150 island beds, with the plants grouped by family, so students can see how they are related.', 'I\'ve worked here eleven years and I still find plants I\'ve never noticed.'] },
      { label: 'A volunteer guide', path: [[1880, 1140], [2240, 1150]], colour: 6, seed: 333, lines: ['John Stevens Henslow, Professor of Botany and Charles Darwin\'s teacher, persuaded the University to move its garden here: the land was bought in 1831 and the Garden opened in 1846.',
        'The bamboo by the lake was planted by Richard Lynch, curator from 1879 to 1919: the first bamboo garden in the country.'] },
      { label: 'A visitor', path: [[200, 1076], [1400, 1080], [3000, 1076]], colour: 0, seed: 335, speed: 100 },
      { label: 'A painter', path: [[2020, 1860]], colour: 5, seed: 337, lines: ['I come every week to paint the lake. It\'s never the same twice.'] },
      { label: 'A gardener', path: [[2620, 600], [2780, 800]], colour: 3, seed: 339 },
      { label: 'A birdwatcher', path: [[2780, 1484]], colour: 2, seed: 341, lines: ['Stand still on the boardwalk long enough and the birds forget you\'re here.'] },
      { label: 'A child', path: [[1160, 720], [1440, 730]], colour: 4, seed: 343, speed: 130, lines: ['Are there fish in the pond? I saw something orange!'] }
    ],
    objects: [
      { id: 'bg-glasshouses', x: 900, y: 240, label: 'The glasshouses', lines: ['The Glasshouse Range was rebuilt in teak in the 1930s. Inside, plants from tropical rainforests and wetlands, cacti and succulents from dry places, and alpines from high mountains.', 'The door in the middle leads in.'] },
      { id: 'bg-genetics-sign', x: 215, y: 846, label: 'The genetics beds board', lines: ['In 1897 William Bateson and Edith Saunders began crossing plants at the Botanic Garden, in its allotments and under glass. In the early 1900s much of the pioneering work on plant genetics in Cambridge was done here.',
        'Saunders\' first results, published in 1897, came from crosses of hairy and smooth plants of Biscutella. The young plants were hairy or smooth, not something in between: three years before Mendel\'s work was rediscovered.'] },
      { id: 'peas-bed', x: 260, y: 420, label: 'The sweet peas', lines: ['Sweet peas on canes, in purple, red and pink. In 1905 Bateson, Saunders and Punnett found that some of their characters were inherited together more often than Mendel\'s rules said they should be. The Department of Genetics has the story.'] },
      { id: 'stocks-bed', x: 710, y: 452, label: 'Saunders\' stocks', lines: ['A bed of stocks with purple flowers. Most have grey, hoary leaves, soft with tiny hairs; a few have smooth, bright green, glabrous leaves. Saunders crossed plants like these for more than twenty years.'] },
      { id: 'biscutella-bed', x: 270, y: 652, label: 'The Biscutella bed', lines: ['Buckler mustard, Biscutella laevigata: small yellow flowers, and leaves that are either hairy or smooth. This is the plant Saunders crossed for her first results, published in 1897.'] },
      { id: 'snapdragon-bed', x: 710, y: 652, label: 'The snapdragons', lines: ['Snapdragons. Most flowers have two lips; a few are round and symmetrical, a form called peloric.'] },
      { id: 'punnett-board', x: 1025, y: 452, label: 'The Punnett square board', lines: ['Reginald Punnett worked with Bateson and Saunders, and in 1912 became the first Professor of Genetics at Cambridge. His square for showing how a cross comes out first appeared in the second edition of his book Mendelism, in 1907.', 'A geneticist still draws one on the back of an envelope today.'] },
      { id: 'bg-fountain', x: 1300, y: 548, label: 'The lily pond', lines: ['A round lily pond with a bronze fountain in the middle, by the designer David Mellor, from 1967.'] },
      { id: 'bg-maze', x: 1990, y: 640, label: 'The middle of the maze', lines: ['You found the middle! The grass maze was made in 1997, in the style of an ancient labyrinth.'] },
      { id: 'bg-rock', x: 2760, y: 560, label: 'The rock garden', lines: ['The rock garden was built in the 1950s, for small, tough plants from high mountains.'] },
      { id: 'bg-systematic', x: 740, y: 1180, label: 'The systematic beds', lines: ['The systematic beds were planned in 1845 by Andrew Murray, the Garden\'s curator: about 150 island beds, with the plants grouped by family and related families near each other.', 'Since 2018 a path rises above them, so you can see the pattern from above.'] },
      { id: 'bg-lake', x: 1980, y: 1146, label: 'The lake', lines: ['The lake was part of the Garden\'s first plan, in 1845. The bamboo beside it was planted between 1879 and 1919 by Richard Lynch, the curator: the first bamboo garden in Britain.'] },
      { id: 'bg-fen', x: 2770, y: 1446, label: 'The fen display', lines: ['A pool, a reed bed and a boardwalk, built in 2004 to show the plants of the fens, the wetlands north of Cambridge that were drained for farming.'] },
      { id: 'bg-henslow', x: 2925, y: 1776, label: 'The founder\'s board', lines: ['John Stevens Henslow was Professor of Botany from 1825 to 1861, and Charles Darwin\'s teacher. He persuaded the University to move its garden from the town centre to fields about a kilometre south: bought in 1831, opened in 1846.', 'The first garden, from 1762, stood in the middle of town, on what is now the New Museums Site, where the Old Cavendish was built later.'] }
    ],
    exits: [{ to: 'glasshouse', side: 'back', x: 1500, label: 'Into the glasshouses' }, { to: 'map', x: 3068, w: 150, label: 'Out through the gate' }],
    spawn: [3068, 1940]
  },

  glasshouse: {
    name: 'The glasshouses', sub: 'The Botanic Garden · rainforest, wetland, desert and mountain, under glass', place: 'botanic', w: 2400, h: 900, wallH: 230,
    floor: { kind: 'tiles', a: '#ead9c2', b: '#d6c09f' }, wall: { a: '#dff1f6', b: '#bcd9e2' },
    zones: [{ kind: 'water', x: 690, y: 390, w: 460, h: 250, rx: 60 }, { kind: 'gravel', x: 30, y: 700, w: 2340, h: 90, rx: 0, col: '#e3d2b8' }],
    labels: [{ x: 40, y: 866, t: 'TROPICAL RAINFORESTS' }, { x: 650, y: 866, t: 'TROPICAL WETLANDS' }, { x: 1240, y: 866, t: 'ARID LANDS' }, { x: 1830, y: 866, t: 'MOUNTAINS · UNDER GLASS' }],
    wallItems: [{ t: 'panes', x: 18, w: 2364 }],
    furniture: [
      { t: 'palm', x: 60, y: 300 }, { t: 'palm', x: 360, y: 330, size: 0.9 }, { t: 'bigleaf', x: 50, y: 520, w: 230 }, { t: 'bigleaf', x: 340, y: 560, w: 220 },
      { t: 'lilypads', x: 730, y: 430, w: 380, d: 170 }, { t: 'reeds', x: 690, y: 600, w: 130 }, { t: 'reeds', x: 1020, y: 600, w: 120 },
      { t: 'bigleaf', x: 1250, y: 300, w: 270, kind: 'cacti' }, { t: 'bigleaf', x: 1250, y: 540, w: 260, kind: 'cacti' }, { t: 'bigleaf', x: 1580, y: 420, w: 200, kind: 'cacti' },
      { t: 'potbench', x: 1860, y: 300, w: 230, bags: false }, { t: 'bed', x: 1860, y: 520, w: 220, plant: 'alpine', seed: 9 },
      { t: 'potbench', x: 2120, y: 520, w: 240 }
    ],
    people: [
      { label: 'A glasshouse horticulturist', path: [[300, 470], [600, 640], [1220, 660], [1700, 360]], colour: 3, seed: 351, lines: ['Every house is kept at its own temperature and humidity. The wetlands house is like a warm bath; the arid lands are dry as a bone.', 'The giant water lily in the pond is Victoria cruziana, from South America. Its leaves can float a surprising weight, though we don\'t let anyone try.'] },
      { label: 'A researcher', coat: true, path: [[2240, 650]], colour: 6, seed: 353, lines: ['I\'m crossing plants by hand, the way geneticists have since Mendel: take the anthers out of a flower before it opens, then bring pollen from the other parent on a brush. The paper bags stop bees doing it for me.'] },
      { label: 'A visitor', path: [[160, 740], [1100, 750], [2200, 745]], colour: 0, seed: 355, speed: 90 },
      { label: 'A visitor', path: [[1460, 480]], colour: 5, seed: 357, lines: ['Some of these cacti are from America and the ones that look just like them are from Africa. They aren\'t closely related, apparently. Same problem, same answer.'] }
    ],
    objects: [
      { id: 'victoria', x: 920, y: 380, label: 'The giant water lily', lines: ['Victoria cruziana, a giant water lily from South America. Its leaves can grow to more than a metre across, with ribs underneath that make them strong enough to float a great weight.'] },
      { id: 'cacti', x: 1380, y: 290, label: 'The cacti and their look-alikes', lines: ['Cacti from the Americas, and spurges from Africa that look just like them: fat green stems, spines, no leaves to speak of. They aren\'t closely related. Plants on two continents met the same problem, drought, and evolved the same answer. Biologists call it convergent evolution.'] },
      { id: 'alpines', x: 1970, y: 290, label: 'The alpines', lines: ['Alpines in pots: small, tough plants from high mountains, kept cool and dry under glass in winter.'] },
      { id: 'crossbench', x: 2240, y: 512, label: 'The crossing bench', lines: ['Flowers being crossed by hand, each one in a paper bag with a label: which plant gave the pollen, and when.'] },
      { id: 'underglass', x: 1200, y: 190, label: 'The history board', lines: ['From 1897 William Bateson and Edith Saunders grew crosses at the Botanic Garden: outdoors in its allotments, and "under glass" in its glasshouses. This range of glasshouses was rebuilt in teak in the 1930s.'] }
    ],
    exits: [{ to: 'botanic', x: 1200, w: 180, label: 'Out to the garden', spawnAt: [1500, 360] }],
    spawn: [1200, 850]
  },

  /* ---------------- the Genomic Laboratory ---------------- */
  /* The Genomic Laboratory is on five floors: a sample comes in at the ground floor and goes up the building, one
     floor for each stage, by the lift. */
  'lab-corridor': {
    name: 'Genomic Laboratory', sub: 'Ground floor · reception, where every sample comes in', place: 'genomiclab', w: 1600, h: 640, wallH: 170,
    floor: { kind: 'lino', a: '#e8eef4', b: '#dbe4ee' }, wall: LAB_WALL,
    zones: [{ x: 680, y: 560, w: 240, h: 60, col: '#c9d6e3', rx: 6 }, { x: 640, y: 182, w: 230, h: 120, col: '#d6e2ee', rx: 0 }],
    wallItems: [
      { t: 'window', x: 60, w: 170 }, { t: 'board', x: 280, w: 270, y: 20, h: 116, lines: ['4  Reporting office', '3  Bioinformatics', '2  Sequencing', '1  PCR lab', 'G  Reception'] },
      { t: 'lift', x: 700, w: 110, level: 'G' }, { t: 'poster', x: 900, kind: 'helix', title: 'Right-handed' }, { t: 'notice', x: 1000, w: 130 },
      { t: 'door', x: 1200, w: 90, label: 'STAIRS', col: '#7d93ab' }, { t: 'window', x: 1400, w: 150 }
    ],
    furniture: [
      { t: 'reception', x: 1040, y: 400, w: 240 }, { t: 'bench', x: 300, y: 380, w: 240, kit: ['rack', 'tubes', 'papers'] }, { t: 'coolbox', x: 560, y: 420 }, { t: 'plant', x: 1510, y: 520, big: true }, { t: 'plant', x: 40, y: 530 },
      { t: 'cooler', x: 1380, y: 460 }, { t: 'sofa', x: 120, y: 260, w: 150, col: '#5b7fb0' }
    ],
    people: [
      { label: 'A scientist, waiting for the lift', coat: true, path: [[640, 260], [600, 330]], colour: 0, seed: 21 },
      { label: 'A healthcare science assistant', coat: true, path: [[1350, 560], [500, 580], [700, 300]], colour: 4, seed: 33, speed: 100 },
      { label: 'At sample reception', coat: true, path: [[420, 500]], colour: 2, seed: 7, lines: ['Morning! Every sample that comes in gets a barcode here before anyone touches it. If the name on the tube and the name on the form don\'t match, we don\'t test it.',
        'Then it goes up the building in the lift: DNA out and copied on the first floor, read on the second, analysed on the third, and the report written on the fourth.'] },
      { label: 'The receptionist', path: [[1160, 370]], colour: 6, seed: 35, lines: ['Visitors sign in here. The lift is behind you; the stairs are for when it\'s full of sample boxes.'] }
    ],
    objects: [
      { id: 'noticeboard', x: 1064, y: 190, label: 'The noticeboard', lines: ['This week: 412 samples received. 96 genomes sequenced. Training on Thursday: the new liquid-handling robot.', 'A poster in the corner: "Every result we send out changes what happens to a family. Check it twice."'] },
      { id: 'directory', x: 415, y: 190, label: 'The floor guide', lines: ['One floor for each stage of a test, from the bottom up: reception on the ground floor, then the PCR lab, sequencing, bioinformatics and, at the top, the reporting office.', 'Take the lift: the doors are next to the floor guide.'] },
      { id: 'stairs', x: 1245, y: 210, label: 'The stairs', lines: ['The stairs. Most people take them down at the end of the day and the lift up in the morning.'] }
    ],
    exits: [{ lift: 'genomiclab', side: 'back', x: 755, label: 'The lift' }, { to: 'map', x: 800, w: 170, label: 'Out to the campus' }],
    spawn: [800, 600]
  },

  'lab-pcr': {
    name: 'The PCR lab', sub: 'Genomic Laboratory · level 1 · sample preparation, PCR and gels', place: 'genomiclab', w: 1300, h: 860, wallH: 150,
    floor: LINO, wall: LAB_WALL,
    wallItems: [{ t: 'window', x: 60, w: 170 }, { t: 'clock', x: 300 }, { t: 'board', x: 430, w: 270, lines: ['PCR: about 30 cycles', '95 °C  strands separate', '58 °C  primers bind', '72 °C  Taq extends'] }, { t: 'poster', x: 718, kind: 'hands' },
      { t: 'lift', x: 1110, w: 110, level: '1' }],
    furniture: [
      { t: 'bench', x: 40, y: 152, w: 380, kit: ['rack', 'pipettes', 'cycler', 'tubes'] },
      { t: 'bench', x: 800, y: 400, w: 300, kit: ['gel', 'imager'] },
      { t: 'freezer', x: 812, y: 152 }, { t: 'fridge', x: 902, y: 152 }, { t: 'sink', x: 984, y: 152, w: 100 },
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
      { id: 'freezer', x: 852, y: 190, label: 'The freezer', lines: ['A −80 °C freezer. Extracted DNA is stored for years, so a family can be tested again as science moves on.'] }
    ],
    exits: [{ lift: 'genomiclab', side: 'back', x: 1165, label: 'The lift' }],
    spawn: [1165, 220]
  },

  'lab-seq': {
    name: 'The sequencing room', sub: 'Genomic Laboratory · level 2 · reading DNA', place: 'genomiclab', w: 1300, h: 860, wallH: 150,
    floor: LINO, wall: LAB_WALL,
    wallItems: [{ t: 'window', x: 966, w: 120 }, { t: 'poster', x: 690, kind: 'chart', title: 'Cost per genome' }, { t: 'board', x: 470, w: 200, y: 20, h: 80, lines: ['Run 2417', 'Q30+: 93%', 'Depth 30×'] }, { t: 'clock', x: 1200 },
      { t: 'lift', x: 790, w: 110, level: '2' }],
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
    exits: [{ lift: 'genomiclab', side: 'back', x: 845, label: 'The lift' }],
    spawn: [845, 220]
  },

  'lab-bioinf': {
    name: 'Bioinformatics', sub: 'Genomic Laboratory · level 3 · the analysis pipeline', place: 'genomiclab', w: 1200, h: 820, wallH: 150,
    floor: CARPET, wall: { a: '#e8edf5', b: '#cdd7e5' },
    wallItems: [{ t: 'window', x: 60, w: 200 }, { t: 'board', x: 320, w: 300, lines: ['for read in reads:', '  if kmer in index:', '    align(read)', 'O(n) → O(1)'] }, { t: 'poster', x: 660, kind: 'helix' }, { t: 'clock', x: 1130 },
      { t: 'lift', x: 760, w: 110, level: '3' }],
    furniture: [
      { t: 'desk', x: 70, y: 290, kit: ['monitor', 'mug'], screen: 'code' }, { t: 'desk', x: 250, y: 290, kit: ['monitor'], screen: 'genome' },
      { t: 'desk', x: 70, y: 500, kit: ['monitor'], screen: 'code' }, { t: 'desk', x: 250, y: 500, kit: ['monitor', 'papers'], screen: 'table' },
      { t: 'chair', x: 125, y: 370 }, { t: 'chair', x: 305, y: 370 }, { t: 'chair', x: 125, y: 580 },
      { t: 'desk', x: 600, y: 400, w: 180, kit: ['monitor', 'monitor'], screen: 'code' }, { t: 'chair', x: 670, y: 480 },
      { t: 'servers', x: 940, y: 152 }, { t: 'servers', x: 1020, y: 152 }, { t: 'printer', x: 1104, y: 160 },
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
    exits: [{ lift: 'genomiclab', side: 'back', x: 815, label: 'The lift' }],
    spawn: [815, 220]
  },

  'lab-report': {
    name: 'The reporting office', sub: 'Genomic Laboratory · level 4 · interpreting variants', place: 'genomiclab', w: 1200, h: 820, wallH: 150,
    floor: CARPET, wall: { a: '#ecebf5', b: '#d3d2e6' },
    wallItems: [{ t: 'window', x: 70, w: 190 }, { t: 'screen', x: 360, w: 300, content: 'protein', title: 'Haemoglobin, in 3D' }, { t: 'poster', x: 700, kind: 'codons', title: 'Codon wheel' }, { t: 'poster', x: 785, kind: 'table' }, { t: 'clock', x: 1140 },
      { t: 'lift', x: 880, w: 110, level: '4' }],
    furniture: [
      { t: 'desk', x: 90, y: 330, kit: ['monitor', 'papers'], screen: 'genome' }, { t: 'chair', x: 145, y: 410 },
      { t: 'desk', x: 90, y: 540, kit: ['monitor'], screen: 'table' }, { t: 'chair', x: 145, y: 620 },
      { t: 'desk', x: 330, y: 330, kit: ['monitor'], screen: 'table' },
      { t: 'table', x: 620, y: 430, w: 300, d: 110, kit: ['papers', 'laptop', 'mug'] },
      { t: 'cabinet', x: 1100, y: 160 }, { t: 'plant', x: 40, y: 760 }, { t: 'plant', x: 1120, y: 760, big: true }
    ],
    people: [
      { guide: 'clinical-scientist', path: [[520, 600], [880, 370], [800, 660], [540, 300]] },
      { label: 'A trainee clinical scientist', path: [[760, 600]], colour: 6, seed: 71 }
    ],
    objects: [
      { id: 'report', x: 165, y: 346, label: 'A patient\'s report', lines: ['A report in progress. The family\'s details are hidden; only the variant is on screen.'], task: 'm5-mutation' },
      { id: 'hb3d', x: 510, y: 160, label: 'The protein on the big screen', lines: ['Haemoglobin, rotating slowly: four chains, each with a haem group that carries oxygen.'], task: 'm5-protein',
        lab: { key: 'm05:hb3d', label: 'Explore haemoglobin in 3D' } }
    ],
    exits: [{ lift: 'genomiclab', side: 'back', x: 935, label: 'The lift' }],
    spawn: [935, 220]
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
      { t: 'desk', x: 1150, y: 250, w: 170, kit: ['monitor', 'papers'], screen: 'genome' }, { t: 'chair', x: 1210, y: 330 }, { t: 'ecgcart', x: 1030, y: 230 },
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
      { id: 'ecg-machine', x: 1070, y: 262, label: 'The ECG machine', say: 'the ECG machine in the clinic room', lines: ['An ECG machine. In the clinic for inherited heart conditions, relatives often have an ECG on the same day as their appointment.'],
        lab: { key: 'm06:ecg', label: 'Look at the ECGs' } },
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
      { t: 'desk', x: 420, y: 216, w: 150, kit: ['monitor'], screen: 'mol' },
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
      { id: 'wardlist', x: 290, y: 484, label: 'The ward list', lines: ['Today\'s ward list. Patients\' names are kept off any screen anyone else can see.'] },
      { id: 'cftr3d', x: 461, y: 250, label: 'The structure screen', lines: ['CFTR, the chloride channel, as cryo-electron microscopy shows it: sitting in the membrane, with ATP and the three medicines of Kaftrio bound to it.'],
        lab: { key: 'm07:cftr3d', label: 'See CFTR in 3D' } }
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
      { id: 'modelling', x: 1190, y: 438, label: 'The modelling screen', lines: ['The kinase\'s active site in 3D, with a drug molecule sitting in it.'], task: 'm8-enzyme',
        lab: { key: 'm08:kinase3d', label: 'Explore imatinib in its pocket' } }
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
    wallItems: [{ t: 'window', x: 60, w: 120 }, { t: 'banner', x: 260, w: 420, text: 'SCIENCE FESTIVAL: FREE, ALL WEEK' }, { t: 'window', x: 740, w: 120 }, { t: 'screen', x: 900, w: 240, content: 'protein', title: 'A virus, in 3D' },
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
      { id: 'helixstall', x: 690, y: 330, label: 'The helix stall', lines: ['Children are building a double helix from sweets and cocktail sticks. A volunteer is checking that every one turns the right way.'] },
      { id: 'spike3d', x: 1020, y: 160, label: 'The 3D screen', lines: ['The spike protein of the virus that causes COVID-19, holding on to ACE2, a protein on the surface of human cells. Both are real structures, from the Protein Data Bank.'],
        lab: { key: 'm12:spike3d', label: 'See how the virus binds' } }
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
    exits: [{ to: 'map', x: 850, w: 240, label: 'Back to the map' }, { to: 'cricket', x: 1450, w: 200, label: 'Across the grass to the cricket', spawnAt: [1600, 1440] }],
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

/* Lifts: a building on several floors. A lift is an exit in the back wall of each floor ({ lift: id, side: 'back' }),
   and riding it lets you choose any floor. Floors are listed from the bottom up. */
export const LIFTS = {
  genomiclab: { name: 'Genomic Laboratory', floors: [
    { level: 'G', levelName: 'Ground floor', room: 'lab-corridor', name: 'Reception', sub: 'Where every sample comes in, and the way out', spawnAt: [755, 236] },
    { level: '1', levelName: 'Level 1', room: 'lab-pcr', name: 'The PCR lab', sub: 'Sample preparation, PCR and gels', spawnAt: [1165, 220] },
    { level: '2', levelName: 'Level 2', room: 'lab-seq', name: 'The sequencing room', sub: 'Reading DNA', spawnAt: [845, 220] },
    { level: '3', levelName: 'Level 3', room: 'lab-bioinf', name: 'Bioinformatics', sub: 'The analysis pipeline', spawnAt: [815, 220] },
    { level: '4', levelName: 'Level 4', room: 'lab-report', name: 'The reporting office', sub: 'Interpreting variants', spawnAt: [935, 220] }
  ] }
};
