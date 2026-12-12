/* Landmarks on the map: real places you can choose to read about. They are not places you can go into and they
   have no tasks. Every fact here was checked against the place's own website or another reliable source. */

export const LANDMARKS = [
  { id: 'kings', name: 'King\'s College Chapel', lon: 0.11655, lat: 52.20478, icon: 'chapel', labelSide: 'below',
    lines: ['Henry VI laid the first stone in 1446, and the chapel was built in stages under a succession of kings until 1515.',
      'Its stone ceiling, built in just three years by the master mason John Wastell, is the largest fan vault in the world.'] },
  { id: 'eagle', name: 'The Eagle', lon: 0.11798, lat: 52.20406, icon: 'pub', labelSide: 'left',
    lines: ['For decades this pub was where scientists from the Cavendish Laboratory, round the corner, had lunch.',
      'On 28 February 1953 Francis Crick is said to have told everyone here that he and James Watson had found "the secret of life": the double helix.',
      'Since 2023 the blue plaque outside also names Rosalind Franklin and Maurice Wilkins, whose X-ray work on DNA the model depended on.'] },
  { id: 'mathbridge', name: 'The Mathematical Bridge', lon: 0.11500, lat: 52.20206, icon: 'mathbridge', labelSide: 'right',
    lines: ['A wooden footbridge at Queens\' College, designed by William Etheridge and built by James Essex in 1749. It has twice been rebuilt to the same design, in 1866 and 1905.',
      'You may hear that Isaac Newton built it without a single bolt. He didn\'t: he died in 1727, more than twenty years before it went up.'] },
  { id: 'sighs', name: 'The Bridge of Sighs', lon: 0.11585, lat: 52.20839, icon: 'sighs', labelSide: 'right',
    lines: ['A covered stone bridge at St John\'s College, designed by Henry Hutchinson and finished in 1831. It joins the college\'s Third Court to New Court, across the river.',
      'It is nicknamed after a bridge in Venice that it hardly resembles.'] },
  { id: 'fitzwilliam', name: 'The Fitzwilliam Museum', lon: 0.11986, lat: 52.19987, icon: 'museum', labelSide: 'right',
    lines: ['The University\'s museum of art and antiquities. Viscount Fitzwilliam left the University his collection, his library and £100,000 for a museum when he died in 1816.',
      'This building on Trumpington Street opened to the public in 1848. It is free to visit.'] },
  { id: 'botanic', name: 'The Botanic Garden', lon: 0.12719, lat: 52.19408, icon: 'glasshouse', labelSide: 'right',
    lines: ['The University\'s first botanic garden, from 1762, grew plants for teaching medical students in the city centre, where the Old Cavendish Laboratory stands today.',
      'John Stevens Henslow, the botany professor who taught Charles Darwin, persuaded the University to buy this bigger site in 1831. The new garden opened in 1846.'] }
];
export const landmarkById = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));
