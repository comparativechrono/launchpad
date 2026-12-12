/* The places on the map of Cambridge. Each one opens into a room (or a courtyard or corridor that leads to rooms).
   Real places are used for geography; the organisations inside are invented or described by what they do, and none
   of their logos appear. Positions are real longitudes and latitudes, put on the map by project() (see
   world/mapdata.js): the city frame, or one of the insets for the Science Park, the Biomedical Campus and Hinxton.
   Places marked explore have no tasks: they are there to be explored, with people to talk to and things to read.
   The map opens on every place that isn't far away or marked opening: false (those are a short drag away).
   tools/build_map.py reads the positions in this file, so that the map's own words keep clear of the pins. */
import { project } from '../world/mapdata.js';

export const PLACES = [
  { id: 'guildhall', name: 'Science Festival', area: 'The Guildhall, Market Square', lon: 0.11927, lat: 52.20476, room: 'festival', art: 'guildhall',
    guides: ['science-communicator'], blurb: 'A week of free science for everyone, with a television studio in the corner for the evening news.' },
  { id: 'medschool', name: 'The Downing Site', area: 'The Medical School, Genetics and the Teaching Laboratory', lon: 0.12274, lat: 52.20199, room: 'downing', art: 'medschool',
    guides: ['medical-student'], blurb: 'University science departments side by side: lecture theatres and anatomy teaching for medical students, the Department of Genetics, founded in 1912, and a teaching laboratory with a microscope at every bench.' },
  { id: 'cavendish', name: 'The Old Cavendish', area: 'Free School Lane', lon: 0.11955, lat: 52.20348, room: 'cavendish', art: 'atom', explore: true,
    guides: [], blurb: 'The old physics laboratory where the electron and the neutron were found and the atom was split, and where the double helix was modelled in 1953.' },
  { id: 'punts', name: 'The punt jam', area: 'The Backs, by Clare Bridge', lon: 0.11408, lat: 52.20446, room: 'punts', art: 'punt', explore: true,
    guides: [], blurb: 'Two bridges, forty punts and, on a bad day, no movement at all. When it\'s jammed you can walk across the punts, if you\'re careful.' },
  { id: 'newnham', name: 'Newnham College', area: 'Sidgwick Avenue', lon: 0.10811, lat: 52.19965, room: 'newnham', art: 'gate', explore: true,
    guides: [], blurb: 'A college for women since 1871, with its gardens, a very long corridor and a library with a painted ceiling. Edith Saunders studied and taught here, and Rosalind Franklin read chemistry here.' },
  { id: 'botanic', name: 'The Botanic Garden', area: 'Trumpington Road', lon: 0.12719, lat: 52.19408, room: 'botanic', art: 'flower', explore: true,
    guides: [], blurb: 'The University\'s garden of sixteen hectares, with glasshouses, a lake and a maze. William Bateson and Edith Saunders grew their crosses here from 1897.' },
  { id: 'cricket', name: 'Cricket on Parker\'s Piece', area: 'Parker\'s Piece', lon: 0.12655, lat: 52.20262, room: 'cricket', art: 'cricket', explore: true,
    guides: [], blurb: 'A Saturday match on the common where the county and the University played their big cricket matches until 1846, and a scorer who has seen a lot of cricket.' },
  { id: 'fair', name: 'Careers fair', area: 'Parker\'s Piece', lon: 0.12905, lat: 52.20145, room: 'fair', art: 'tent',
    guides: [], blurb: 'Stalls about apprenticeships, degrees and NHS training: every route into the work you\'ve seen this week.' },
  { id: 'millroad', name: 'The bike jam', area: 'Mill Road', lon: 0.14080, lat: 52.19862, room: 'millroad', art: 'bikejam', event: 'courier',
    guides: [], blurb: 'Roadworks by the railway bridge, and a courier with a box of samples who can\'t get through.' },
  { id: 'genomiclab', name: 'Genomic Laboratory', area: 'Cambridge Biomedical Campus', frame: 'campus', lon: 0.13860, lat: 52.17556, room: 'lab-corridor', art: 'lab',
    guides: ['laboratory-technician', 'laboratory-manager', 'bioinformatician', 'clinical-scientist'], blurb: 'The NHS laboratory that tests samples from families across the east of England: from blood tube to report.' },
  { id: 'clinic', name: 'Clinical Genetics', area: 'Cambridge Biomedical Campus', frame: 'campus', lon: 0.13790, lat: 52.17372, room: 'clinic', art: 'clinic',
    guides: ['genetic-counsellor', 'consultant-geneticist'], blurb: 'The clinic where families come to talk about genetic conditions, tests and choices.' },
  { id: 'clinschool', name: 'The Clinical School', area: 'Cambridge Biomedical Campus', frame: 'campus', lon: 0.14174, lat: 52.17601, room: 'cf-lab', art: 'clinschool',
    guides: ['clinical-lecturer'], blurb: 'Research labs and teaching rooms next to the hospital wards.' },
  { id: 'mdt', name: 'The genomics meeting', area: 'Cambridge Biomedical Campus', frame: 'campus', lon: 0.14150, lat: 52.17430, room: 'mdt', art: 'mdt', capstone: true,
    guides: [], blurb: 'Where doctors and scientists meet to decide which change explains a child\'s condition.' },
  { id: 'helix', name: 'Drug discovery lab', area: 'Cambridge Science Park', frame: 'park', lon: 0.14385, lat: 52.23575, room: 'helix', art: 'pharma', far: true,
    guides: ['drug-discovery-scientist'], blurb: 'The lab of a small company that designs new medicines: chemists, biologists and computer models side by side.' },
  { id: 'genomecampus', name: 'The Genome Campus', area: 'Hinxton, ten miles south', frame: 'hinxton', lon: 0.18501, lat: 52.07953, room: 'campus', art: 'campus',
    guides: ['biocurator', 'phd-student'], blurb: 'Research institutes that sequence genomes and look after the databases scientists everywhere use.' }
];
for (const p of PLACES) Object.assign(p, project(p.lon, p.lat, p.frame));
export const placeById = Object.fromEntries(PLACES.map((p) => [p.id, p]));
// You arrive at Cambridge station.
export const START = { ...project(0.13772, 52.19411, 'city'), name: 'Cambridge station' };
