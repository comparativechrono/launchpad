/* Module 10, Rare disease and the whole genome, with the consultant clinical geneticist, at Clinical Genetics.
   Maya, who is four, is an invented patient and is never drawn. (Module 1's ethics case has a different Maya,
   who is 19.) Her diagnosis is followed through the whole team in the final case, "A diagnosis for Maya". */
export default [
  { id: 'm10-maya', guide: 'consultant-geneticist', title: 'A child without a diagnosis', strands: ['bio'], bp: 100,
    spec: [['aqa-bio', '3.8.3', 'Using genome projects'], ['aqa-bio', '3.8.4.2', 'Screening for heritable conditions']],
    brief: ['This morning I met Maya, who is four. She was slow to sit, crawl and walk, she says only a few words, and she has some unusual features that I noticed when I examined her. She has had many tests, all normal. Her parents have been searching for an answer for years.'],
    steps: [{ q: 'm10-warm' }, { q: 'm10-dx' }],
    after: 'Each condition is rare, but there are thousands of them, so rare conditions together are common.' },

  { id: 'm10-denovo', guide: 'consultant-geneticist', title: 'Where new variants come from', strands: ['bio'], bp: 130,
    spec: [['aqa-bio', '3.4.3', 'Genetic diversity from mutation and meiosis'], ['ocr-bio', '2.1.6(f), (g)', 'Meiosis'], ['ocr-bio', '6.1.1(a)', 'Gene mutations']],
    brief: ['Neither of Maya\'s parents has her condition. One explanation is a variant that is new in her: de novo. Every child has a few dozen of these, nearly all harmless.'],
    steps: [{ q: 'm10-dad' }, { q: 'm10-age' }, { q: 'm10-meiosis' }],
    after: 'About 1.5 more new mutations for each extra year of the father\'s age, on average.' },

  { id: 'm10-testis', guide: 'consultant-geneticist', at: 'tl-testis', title: 'Where sperm are made', strands: ['bio', 'maths'], bp: 150,
    spec: [['ocr-bio', '2.1.6(h), (j)', 'Specialised cells, including sperm cells; stem cells'], ['aqa-bio', '3.2.1.3', 'Methods of studying cells: measuring with an optical microscope; artefacts'], ['aqa-bio', '3.4.3', 'Genetic diversity from mutation and meiosis'], ['maths', 'OT2.5', 'Making reasoned estimates']],
    brief: ['Most new variants come from the father, because the cells that make sperm keep dividing all through his life. You can see those cells at station 5, on a slide of human testis from the GTEx project.',
      'A testis is packed with seminiferous tubules. Against the wall of each one sit spermatogonia, stem cells that divide by mitosis. Further in are spermatocytes, the largest cells, going through meiosis, and nearer the middle, spermatids, turning into sperm. But not everything on a slide is part of the tissue: making a slide can trap air, fold or tear the section, or leave specks of dust. There\'s one of these artefacts on this slide.'],
    steps: [
      { type: 'lab', lab: 'm10:testis', text: '<p>On this slide most of the tubules have been cut across, so they look like rings. Measure some of them, then follow the cells inside one.</p>', todo: ['m10-tes-round', 'm10-tes-meas', 'm10-tes-40'] },
      { q: 'm10-tes-width' }, { q: 'm10-tes-where' },
      { type: 'lab', lab: 'm10:testis', text: '<p>Now find the artefact.</p>', todo: ['m10-tes-art'] },
      { q: 'm10-tes-bubble' }, { q: 'm10-tes-div' }],
    after: 'About six hundred divisions lie behind a sperm made by a 40-year-old man, but the DNA in an egg has been copied only about 23 times, however old the mother is. Every division is another chance for a mistake.' },

  { id: 'm10-pheno', guide: 'consultant-geneticist', title: 'Matching a child to a gene', strands: ['bio', 'cs', 'maths'], bp: 120,
    spec: [['ocr-bio', '6.1.3(b)', 'Genome-wide comparisons'], ['maths', 'M3', 'Modelling with probability']],
    brief: ['I describe each child\'s features with standard terms, so a computer can compare them with the features of every known condition. A feature is worth more if it is rare among the children we see: its information content.'],
    steps: [{ q: 'm10-ic' }, { q: 'm10-final-2' }],
    after: 'Developmental delay is common in children referred for testing, so it tells us little. A rare feature narrows the search a lot.' },

  { id: 'm10-bayes', guide: 'consultant-geneticist', at: 'consult-screen', title: 'Screening tests and Bayes', strands: ['maths'], bp: 130,
    spec: [['maths', 'M2', 'Conditional probability'], ['maths', 'M3', 'Modelling with probability']],
    brief: ['Families often ask: "The test was positive, so how likely is it that my child has the condition?" The answer depends on how common the condition is in the people being tested, which surprises almost everyone.'],
    steps: [{ q: 'm10-bayes' }, { q: 'm10-prior' }, { q: 'm10-final-3' }],
    after: 'The same test means different things in different places. That\'s Bayes\' theorem, and I use it every week.' },

  { id: 'm10-ethics', guide: 'consultant-geneticist', title: 'A genome for every baby?', strands: ['ethics'], bp: 100, kicker: 'Ethics, with the consultant geneticist',
    spec: [['aqa-rs', '7062 paper 1', 'Issues of human life and death'], ['aqa-phil', '3.2.1', 'Kantian ethics; utilitarianism']],
    brief: ['Every baby in England is offered the newborn blood spot test, which screens for nine conditions. A national study is testing a much bigger idea: sequencing the genomes of 100,000 newborn babies, with their parents\' consent, to look for more than 200 rare conditions that can be treated if found early.'],
    steps: [{ type: 'ethics', module: 'm10', check: { quote: 'The baby cannot consent, and risks of adult diseases belong to the adult this child will become: their right to an open future.', answer: 'principles', theories: ['principles', 'utilitarian', 'kant'],
      why: { principles: 'Yes: this is respect for autonomy, one of the four principles, applied to a future adult.', utilitarian: 'A utilitarian would count outcomes across the whole population.', kant: 'A Kantian would ask whether each child is treated as an end, never merely as a means.' } } }],
    after: 'Finding a treatable condition early can change a child\'s life. Knowing what not to look for matters too.' }
];
