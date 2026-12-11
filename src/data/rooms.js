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
    exits: [{ to: 'map', x: 400, w: 160, label: 'Out to Downing Street' }],
    spawn: [400, 830]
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
    exits: [{ to: 'map', x: 850, w: 240, label: 'Back to the map' }],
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
