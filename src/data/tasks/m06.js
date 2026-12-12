/* Module 6, Families, inheritance and risk, with the genetic counsellor, at Clinical Genetics.
   The families are invented: Amira and Joe, whose son Sami, who is two, has cystic fibrosis; and Ellie, 15, who has long
   QT syndrome (the course's chapter "A heart rhythm that runs in families"). The ECGs are real, from PhysioNet. */
export default [
  { id: 'm6-history', guide: 'genetic-counsellor', at: 'familytree', title: 'A family history', strands: ['bio', 'maths'], bp: 130,
    spec: [['aqa-bio', '3.7.1', 'Inheritance'], ['ocr-bio', '6.1.2(b), (c), (f)', 'Genetic diagrams'], ['maths', 'M1, M2', 'Independent events']],
    brief: ['This afternoon I\'m seeing Amira and Joe. Their son Sami, who is two, has cystic fibrosis. They would like another child, and they want to know the chances that a second baby would have it too.', 'Let\'s draw it out properly before they arrive.'],
    steps: [
      { q: 'm6-warm' },
      { type: 'punnett', text: '<p>Amira and Joe each carry one working allele (<b>F</b>) and one variant allele (<b>f</b>). Fill in the genotype of a child in each box.</p>', mum: ['F', 'f'], dad: ['F', 'f'], mumLabel: 'Amira', dadLabel: 'Joe',
        meaning: { FF: 'no variant', Ff: 'carrier', ff: 'cystic fibrosis' }, doneText: 'Four equally likely outcomes: one with cystic fibrosis (ff), two carriers (Ff) and one with no variant (FF).' },
      { q: 'm6-ar-q' }],
    after: 'One in four, for every pregnancy. I\'ll say it that way to them, because the first child doesn\'t change the odds for the next.' },

  { id: 'm6-patterns', guide: 'genetic-counsellor', title: 'Patterns of inheritance', strands: ['bio'], bp: 130,
    spec: [['aqa-bio', '3.7.1', 'Inheritance, including sex-linkage, codominance'], ['ocr-bio', '6.1.2(b)', 'Genetic diagrams']],
    brief: ['Not every condition is inherited the way cystic fibrosis is. Some are dominant, some are on the X chromosome, and some alleles share the stage: codominance.'],
    steps: [{ q: 'm6-xr-q' }, { q: 'm6-abo-q' }, { q: 'm6-pedigree' }],
    after: 'Reading a family tree is half the job. The other half is explaining it to the family.' },

  { id: 'm6-risk', guide: 'genetic-counsellor', title: 'Probability and risk', strands: ['maths'], bp: 130,
    spec: [['maths', 'M1, M2', 'Independent events; conditional probability and tree diagrams'], ['maths', 'N1', 'Discrete distributions (binomial)']],
    brief: ['Families often ask questions that are really probability questions. "We\'ve had our one in four, so the next will be fine, won\'t it?" It isn\'t that simple.'],
    steps: [{ q: 'm6-memory' }, { q: 'm6-both' }, { q: 'm6-atleast' }, { q: 'm6-sib' }],
    after: 'Two in three for an unaffected brother or sister. Conditional probability, at a kitchen table.' },

  { id: 'm6-chi', guide: 'genetic-counsellor', title: 'Is the ratio right?', strands: ['maths', 'bio'], bp: 130,
    spec: [['aqa-bio', '3.7.1', 'The chi-squared test'], ['ocr-bio', '6.1.2(c)', 'The chi-squared test'], ['maths', 'O1', 'The language of hypothesis testing'], ['aqa-cs', '4.1.1.8', 'Random number generation']],
    brief: ['Real families never come out exactly 3 : 1. The chi-squared test asks whether the difference from the expected ratio is bigger than chance would explain.'],
    steps: [{ q: 'm6-chi-calc' }, { q: 'm6-df' }, { q: 'm6-mendel-q' }],
    after: 'A test never proves a hypothesis. It can only find evidence against one.' },

  { id: 'm6-hardy', guide: 'genetic-counsellor', title: 'Genes in populations', strands: ['bio', 'maths'], bp: 130,
    spec: [['aqa-bio', '3.7.2', 'Populations and the Hardy–Weinberg principle'], ['ocr-bio', '6.1.2(f)', 'Hardy–Weinberg']],
    brief: ['Joe\'s sister has asked whether she might be a carrier. For a family, we test. For a whole population, Hardy–Weinberg lets us estimate how common carriers are: p² + 2pq + q² = 1.'],
    steps: [{ q: 'm6-final-3' }, { q: 'm6-pku' }, { q: 'm6-assume' }, { q: 'm6-drift-q' }],
    after: 'About one person in 25 in the UK carries a cystic fibrosis variant. Most never know.' },

  { id: 'm6-ecg', guide: 'genetic-counsellor', at: 'ecg-machine', title: 'Reading an ECG', strands: ['bio', 'maths'], bp: 130,
    spec: [['aqa-bio', '3.6.1.3', 'Control of heart rate: the SAN, AVN, bundle of His and Purkyne tissue'], ['ocr-bio', '3.1.2(g), (h)', 'How the heartbeat is started and coordinated; ECG traces']],
    brief: ['Some families come to us because of a heart condition. This week it\'s Ellie, who is 15. Last summer she fainted while swimming, and in hospital her ECG showed a long QT interval. Before we talk about her family, you need to be able to read an ECG.',
      'Each beat starts in the sinoatrial node, the heart\'s pacemaker. A wave of electrical activity spreads over the atria, which contract; the atrioventricular node holds it back for a moment, then passes it down the bundle of His and the Purkyne fibres to the bottom of the ventricles. ECG paper moves at 25 mm a second, so each small square is 0.04 s and each large square 0.2 s.'],
    steps: [
      { type: 'lab', lab: 'm06:ecg', text: '<p>Start with a healthy heart. One beat is the time between two R waves, the tops of two QRS complexes, and the heart rate in beats a minute is 60 ÷ that R–R interval in seconds.</p>', todo: ['m6-ecg-rr', 'm6-ecg-pr', 'm6-ecg-qt'] },
      { q: 'm6-ecg-rate' }, { q: 'm6-ecg-pri' }, { q: 'm6-ecg-qti' }],
    after: 'Seventy-two beats a minute, a PR interval of 0.17 s and a QT interval of 0.40 s: a normal resting ECG. Most of the PR interval is the pause at the atrioventricular node.' },

  { id: 'm6-longqt', guide: 'genetic-counsellor', at: 'ecg-machine', needs: ['m6-ecg'], title: 'A heart rhythm that runs in families', strands: ['bio', 'maths'], bp: 140,
    spec: [['ocr-bio', '3.1.2(g), (h)', 'How the heartbeat is started and coordinated; ECG traces'], ['aqa-bio', '3.7.1', 'Inheritance'], ['aqa-bio', '3.8.4.2', 'Screening, genetic counselling and personalised medicine']],
    brief: ['Ellie\'s genetic test found a variant in KCNQ1, a gene for a potassium channel in heart muscle cells. She has long QT syndrome, which affects about 1 person in 2,000. It\'s usually autosomal dominant, like Huntington\'s disease, so her family needs us too.',
      'First, two rhythms that are not normal, so that you can see what can go wrong. Then Ellie\'s own numbers.'],
    steps: [
      { type: 'lab', lab: 'm06:ecg', text: '<p>Ectopic beats start somewhere other than the sinoatrial node, and come early. In fibrillation, part of the heart quivers instead of contracting together. The ECG has a real example of each, from a database that cardiologists marked beat by beat.</p>', todo: ['m6-ecg-ect', 'm6-ecg-af'] },
      { q: 'm6-ecg-v' }, { q: 'm6-ecg-afq' },
      { type: 'info', html: '<p>The QT interval gets shorter as the heart rate rises, so doctors correct it for the rate. One common way is Bazett\'s formula:</p><p class="formula">QTc = QT ÷ √(R–R interval)</p><p>with both in seconds. A QTc of 0.48 s (480 ms) or more is one of the strongest signs of long QT syndrome.</p><p>In Ellie\'s kind, the potassium channels let too little potassium out of the heart muscle cells, so they take longer to repolarise and the QT is long. Then a dangerous rhythm can start, often during exercise: swimming is a well-known trigger.</p>' },
      { q: 'm6-ecg-qtc' }, { q: 'm6-ecg-brother' }],
    after: 'Each of her father\'s children has a 1 in 2 chance of carrying the variant. Some people who carry it have a normal ECG at rest, so we offer relatives the genetic test as well as an ECG.' },

  { id: 'm6-ethics', guide: 'genetic-counsellor', title: 'One test, two futures', strands: ['ethics'], bp: 100, kicker: 'Ethics, with the genetic counsellor',
    spec: [['aqa-bio', '3.8.4.2', 'Screening, genetic counselling and personalised medicine'], ['aqa-phil', '3.2.1', 'Kantian ethics; utilitarianism'], ['ocr-rs', 'H573/02', 'Kantian ethics; utilitarianism']],
    brief: ['Huntington\'s disease usually starts between the ages of 30 and 50, and there is not yet a cure. In the UK the predictive test is offered only to adults, after several appointments with a genetic counsellor, and many people at risk decide not to have it. The right not to know is part of respecting a person\'s autonomy.'],
    steps: [{ q: 'm6-final-1' }, { type: 'ethics', module: 'm06', check: { quote: 'Respect for autonomy supports Alex, an adult deciding about their own health. But it supports Sam too, because the right not to know is part of autonomy as well.', answer: 'principles', theories: ['principles', 'kant', 'utilitarian'],
      why: { principles: 'Yes: autonomy is the first of the four principles doctors weigh.', kant: 'A Kantian would ask whether a rule could be universal, or whether Sam is treated merely as a means.', utilitarian: 'A utilitarian would weigh the well-being of everyone affected.' } } }],
    after: 'I would work hard to help the twins reach a decision together. That\'s what counselling is: not telling people what to do.' }
];
