/* Activities: things to try in the places to explore. They use the same steps as tasks, but they are just for
   interest: they earn no base pairs, they are not counted anywhere, and you can do them as often as you like.
   The history in them was checked against the University's departments, the colleges and other reliable sources. */

export const ACTIVITIES = [
  { id: 'act-sweetpeas', at: 'sweetpeas', title: 'Characters that stick together', kicker: 'Department of Genetics · an activity',
    strands: ['bio', 'maths'], spec: [['aqa-bio', '3.7.1', 'Autosomal linkage'], ['ocr-bio', '6.1.2(b)', 'Genetic diagrams']],
    brief: ['In 1905 William Bateson, Edith Saunders and Reginald Punnett reported a cross that did not behave as Gregor Mendel\'s rules said it should.',
      'You have their numbers. See what they saw.'],
    steps: [
      { type: 'info', html: '<p>In sweet peas, purple flowers (<b>P</b>) are dominant to red (<b>p</b>), and long pollen grains (<b>L</b>) are dominant to round ones (<b>l</b>).</p><p>They crossed a pure-breeding purple, long plant with a pure-breeding red, round one. Every plant in the next generation was purple with long pollen. Those plants were crossed with each other, and the generation after that had <b>381</b> plants:</p><table class="mini"><tr><th>Purple, long</th><td>284</td></tr><tr><th>Purple, round</th><td>21</td></tr><tr><th>Red, long</th><td>21</td></tr><tr><th>Red, round</th><td>55</td></tr></table>' },
      { type: 'num', id: 'act-sp-expected', text: '<p>If the two genes were inherited independently, the plants would come in Mendel\'s ratio of 9 : 3 : 3 : 1. How many of the 381 would you expect to be purple with long pollen? Give a whole number.</p>',
        answer: '214', tol: '1', hint: 'Purple and long is 9 parts out of 16.', model: '9/16 × 381 = 214.3, so about 214 plants. They found 284.' },
      { type: 'mcq', text: '<p>They found far more purple, long and red, round plants than expected, and far fewer of the mixed kinds. What explains it?</p>',
        options: [
          { text: 'The two genes are close together on the same chromosome, so they are usually passed on together', correct: true, why: 'Yes. They called it coupling; we call it linkage. Only crossing over in meiosis separates them, so the new mixtures are rare.' },
          { text: 'Red flowers are dominant after all', why: 'Then most plants would be red. Three quarters were purple.' },
          { text: 'The first two plants were not pure-breeding', why: 'Then the next generation would not all have been purple with long pollen.' },
          { text: 'The shape of the pollen changes the colour of the flower', why: 'The two characters are made by different genes. The question is why those genes travel together.' }] }],
    after: 'Bateson and Punnett called this "coupling" but could not explain it. A few years later, work on fruit flies in Thomas Hunt Morgan\'s laboratory in New York showed that genes close together on one chromosome tend to be inherited together.' },

  { id: 'act-who', at: 'genetics-wall', title: 'Who did what?', kicker: 'Department of Genetics · an activity', strands: ['bio'],
    brief: ['Three people started genetics in Cambridge, and the department\'s wall tells their stories. Match each fact to the person.'],
    steps: [
      { type: 'sort', text: '<p>Bateson, Saunders or Punnett?</p>', bins: ['Bateson', 'Saunders', 'Punnett'], items: [
        { text: 'Coined the word "genetics" for the new science of heredity', bin: 'Bateson', why: 'In a letter of April 1905, and then in public in 1906.' },
        { text: 'Left Cambridge in 1910 to direct the John Innes Institute', bin: 'Bateson' },
        { text: 'Was in charge of the Balfour Biological Laboratory for Women', bin: 'Saunders', why: 'Women were taught practical science there, round the corner on Downing Place, until 1914.' },
        { text: 'Was called "the mother of British plant genetics"', bin: 'Saunders', why: 'By the geneticist J. B. S. Haldane.' },
        { text: 'Became the first Arthur Balfour Professor of Genetics, in 1912', bin: 'Punnett' },
        { text: 'Wrote Mendelism (1905), sometimes called the first genetics textbook', bin: 'Punnett' },
        { text: 'Gave his name to the square you use to work out a cross', bin: 'Punnett' }] }],
    after: 'Bateson and Saunders also founded the Genetical Society together in 1919. It is now the Genetics Society.' },

  { id: 'act-cavendish', at: 'cav-timeline', title: 'A hundred years of the Cavendish', kicker: 'The Old Cavendish · an activity', strands: ['bio', 'chem'],
    brief: ['The Cavendish Laboratory was on this site from 1874 to 1974. Put some of what happened here, and nearby, in order.'],
    steps: [
      { type: 'order', text: '<p>Earliest at the top.</p>', items: [
        'The laboratory opens, with James Clerk Maxwell as the first Cavendish Professor',
        'J. J. Thomson discovers the electron',
        'James Chadwick finds the neutron, and John Cockcroft and Ernest Walton split the atom',
        'Raymond Gosling, working with Rosalind Franklin at King\'s College London, takes Photo 51',
        'Francis Crick and James Watson\'s model of DNA is published in Nature',
        'The Cavendish moves to a new site in West Cambridge'],
        explain: '<p>1874, 1897, 1932, 1952, 1953 and 1974.</p>' }],
    after: 'The building is still here on Free School Lane. Look for the slate plaque by the entrance.' },

  { id: 'act-pairs', at: 'dna-model-big', title: 'Make the pairs', kicker: 'The Old Cavendish · an activity', strands: ['bio', 'chem'],
    spec: [['aqa-bio', '3.1.5.1', 'Structure of DNA']],
    brief: ['The key to the model was the pairing: A with T, and G with C, inside the helix. Build the other strand.'],
    steps: [
      { type: 'strand', text: '<p>Add the other strand, base by base. Each pair is the same width, which is why the helix is so regular.</p>', template: 'GATTACACGT', doneText: 'Every A faces a T and every G a C: so one strand tells you the other. That is how DNA can be copied.' }],
    after: 'Their paper said that the pairing "immediately suggests a possible copying mechanism for the genetic material." It does.' },

  { id: 'act-newnham', at: 'nn-timeline', title: 'Women in Cambridge science', kicker: 'Newnham College · an activity', strands: ['bio'],
    brief: ['Newnham\'s archivist has put together a timeline. Put it in order.'],
    steps: [
      { type: 'order', text: '<p>Earliest at the top.</p>', items: [
        'Five students move into a rented house on Regent Street: the start of Newnham',
        'Women are allowed to sit the University\'s Tripos exams',
        'The Balfour Biological Laboratory for Women opens, and Edith Saunders arrives at Newnham',
        'Rosalind Franklin arrives at Newnham to read Natural Sciences',
        'Women become full members of the University, and can take its degrees'],
        explain: '<p>1871, 1881, 1884, 1938 and 1948.</p>' }],
    after: 'For sixty-seven years, from 1881 to 1948, women at Cambridge could sit the same exams as men without being given its degrees.' },

  { id: 'act-snapdragons', at: 'snapdragon-bed', title: 'Darwin\'s snapdragons', kicker: 'The Botanic Garden · an activity', strands: ['bio', 'maths'],
    spec: [['aqa-bio', '3.7.1', 'Inheritance: monohybrid crosses'], ['ocr-bio', '6.1.2(b)', 'Genetic diagrams']],
    brief: ['Charles Darwin, who was taught botany in Cambridge by John Stevens Henslow, crossed snapdragons and counted the results carefully. He could not explain them.', 'You can.'],
    steps: [
      { type: 'info', html: '<p>Darwin crossed snapdragons that had the usual two-lipped flowers with peloric ones, whose flowers are round and symmetrical. Every plant in the next generation had two-lipped flowers.</p><p>He let those plants breed, and among their seedlings he counted <b>88</b> two-lipped plants, <b>2</b> in between, and <b>37</b> peloric: <b>127</b> in all.</p>' },
      { type: 'num', id: 'act-snap-expected', text: '<p>If peloric flowers come from a recessive allele, Mendel\'s rules predict 3 two-lipped plants to 1 peloric. How many of the 127 would you expect to be peloric? Give a whole number.</p>', answer: '32', tol: '1', hint: 'One part in four.', model: '127 ÷ 4 = 31.75, so about 32. Darwin counted 37: close to 3 : 1.' },
      { type: 'mcq', text: '<p>Darwin published his counts in 1868, but he never explained the ratio. Why not?</p>', options: [
        { text: 'Mendel\'s paper explaining ratios like this, published in 1866, went almost unread until 1900', correct: true, why: 'Yes. When Mendel\'s work was rediscovered in 1900, numbers like Darwin\'s suddenly made sense: a peloric plant has two copies of a recessive allele.' },
        { text: 'Snapdragons don\'t follow Mendel\'s rules', why: 'They do: 37 out of 127 is close to one in four.' },
        { text: 'Peloric flowers are caused by the weather', why: 'The first generation were all two-lipped, and the peloric form came back in the next. That is inheritance, not weather.' }] }],
    after: 'A recessive character disappears for a generation and comes back in about a quarter of the next: the pattern Bateson and Saunders went on to find in plant after plant.' },

  { id: 'act-cross', at: 'crossbench', title: 'Crossing by hand', kicker: 'The Botanic Garden · an activity', strands: ['bio'],
    spec: [['aqa-bio', '3.7.1', 'Inheritance: genetic crosses']],
    brief: ['Crossing plants by hand has hardly changed since Mendel and Saunders did it. The researcher at the bench has mixed up her instructions.'],
    steps: [
      { type: 'order', text: '<p>Put the steps of a cross in order. First at the top.</p>', items: [
        'Choose the two parent plants, and label them',
        'On the seed parent, open a flower bud before its pollen is ripe, and remove the anthers',
        'Cover the flower with a paper bag, so that no insect brings other pollen',
        'When the stigma is ready, brush on ripe pollen from the other parent',
        'Bag the flower again, and label it with both parents and the date',
        'When the seeds are ripe, collect and sow them, and count the offspring'],
        explain: '<p>Removing the anthers and bagging the flower make sure that every seed comes from the cross you chose.</p>' },
      { type: 'mcq', text: '<p>Why are the anthers removed before the pollen is ripe?</p>', options: [
        { text: 'So that the flower can\'t pollinate itself, and every seed comes from the chosen cross', correct: true, why: 'Yes. Many flowers, sweet peas among them, can fertilise themselves. A cross only means something if you know both parents.' },
        { text: 'To make the seeds grow faster', why: 'It doesn\'t change how the seeds grow, only which pollen made them.' },
        { text: 'Because the anthers are poisonous to bees', why: 'Bees visit flowers for pollen. The bag keeps them out.' }] }],
    after: 'Slow, careful work: one flower at a time, with a label on everything. Saunders did it for more than twenty years.' },

  { id: 'act-average', at: 'scorebook', title: 'The scorer\'s sums', kicker: 'Parker\'s Piece · an activity', strands: ['maths'],
    brief: ['The scorer keeps every run in a book, and works out the averages at the end of the season.'],
    steps: [
      { type: 'num', id: 'act-avg-1', text: '<p>Our opening batter scored 23, 41, 7, 0 and 54, and was out each time. A batting average is runs divided by the number of times out. What is it?</p>', answer: '25', tol: '0', model: '23 + 41 + 7 + 0 + 54 = 125 runs, out 5 times: 125 ÷ 5 = 25.' },
      { type: 'num', id: 'act-avg-2', text: '<p>In her last innings she made 54 from 40 balls. A strike rate is runs per 100 balls. What was it?</p>', answer: '135', tol: '0', model: '54 ÷ 40 × 100 = 135.' }],
    after: 'Averages and rates: the same sums turn up in every lab that counts things.' }
];
for (const a of ACTIVITIES) a.activity = true;
export const activityById = Object.fromEntries(ACTIVITIES.map((a) => [a.id, a]));
export const activityAt = (objectId) => ACTIVITIES.find((a) => a.at === objectId) || null;
