/* The places on the map of Cambridge. Each one opens into a room (or a corridor or courtyard that leads to rooms).
   Real places are used for geography (the Biomedical Campus, the Science Park, Parker's Piece, the Guildhall, the
   Genome Campus at Hinxton); the organisations inside are invented or described by what they do, and none of their
   logos appear. Coordinates are on the 2400 by 1600 map drawn in world/map.js. */

export const PLACES = [
  { id: 'medschool', name: 'The Medical School', area: 'Downing Site, city centre', x: 1070, y: 870, room: 'lecture', art: 'medschool',
    guides: ['medical-student'], blurb: 'Lecture theatres, anatomy teaching and a library: where doctors start their training.' },
  { id: 'guildhall', name: 'Science Festival', area: 'The Guildhall, Market Square', x: 915, y: 715, room: 'festival', art: 'guildhall',
    guides: ['science-communicator'], blurb: 'A week of free science for everyone, with a television studio in the corner for the evening news.' },
  { id: 'helix', name: 'Drug discovery lab', area: 'Cambridge Science Park', x: 1186, y: 214, room: 'helix', art: 'pharma', far: true, // out of the opening view of the map: it's off to the north
    guides: ['drug-discovery-scientist'], blurb: 'The lab of a small company that designs new medicines: chemists, biologists and computer models side by side.' },
  { id: 'genomiclab', name: 'Genomic Laboratory', area: 'Cambridge Biomedical Campus', x: 1244, y: 1378, room: 'lab-corridor', art: 'lab',
    guides: ['laboratory-technician', 'laboratory-manager', 'bioinformatician', 'clinical-scientist'], blurb: 'The NHS laboratory that tests samples from families across the east of England: from blood tube to report.' },
  { id: 'clinic', name: 'Clinical Genetics', area: 'Cambridge Biomedical Campus', x: 1600, y: 1480, room: 'clinic', art: 'clinic',
    guides: ['genetic-counsellor', 'consultant-geneticist'], blurb: 'The clinic where families come to talk about genetic conditions, tests and choices.' },
  { id: 'clinschool', name: 'The Clinical School', area: 'Cambridge Biomedical Campus', x: 1402, y: 1562, room: 'cf-lab', art: 'clinschool',
    guides: ['clinical-lecturer'], blurb: 'Research labs and teaching rooms next to the hospital wards.' },
  { id: 'genomecampus', name: 'The Genome Campus', area: 'Hinxton, ten miles south', x: 2098, y: 1452, room: 'campus', art: 'campus',
    guides: ['biocurator', 'phd-student'], blurb: 'Research institutes that sequence genomes and look after the databases scientists everywhere use.' },
  { id: 'fair', name: 'Careers fair', area: 'Parker\'s Piece', x: 1275, y: 1000, room: 'fair', art: 'tent',
    guides: [], blurb: 'Stalls about apprenticeships, degrees and NHS training: every route into the work you\'ve seen this week.' },
  { id: 'millroad', name: 'The bike jam', area: 'Mill Road', x: 1452, y: 1080, room: 'millroad', art: 'bikejam', event: 'courier',
    guides: [], blurb: 'Roadworks by the railway bridge, and a courier with a box of samples who can\'t get through.' },
  { id: 'mdt', name: 'The genomics meeting', area: 'Cambridge Biomedical Campus', x: 1230, y: 1545, room: 'mdt', art: 'mdt', capstone: true,
    guides: [], blurb: 'Where doctors and scientists meet to decide which change explains a child\'s condition.' }
];
export const placeById = Object.fromEntries(PLACES.map((p) => [p.id, p]));
export const START = { x: 1588, y: 1252, name: 'Cambridge station' };
