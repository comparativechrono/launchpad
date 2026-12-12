/* Module 11, Editing the genome, with the PhD student, at the research institute on the Genome Campus, and at the
   haemocytometer in the Teaching Laboratory on the Downing Site. */

// A stretch of an invented gene for designing guides. Every NGG on this strand is a PAM.
const GENE = 'ATGCTTAGGACCTGATCGGTATCCAAGGTTCATGCCTGGAACT';
const PAMS = [];
for (let i = 0; i + 2 < GENE.length; i++) if (GENE[i + 1] === 'G' && GENE[i + 2] === 'G') PAMS.push(i);

export default [
  { id: 'm11-question', guide: 'phd-student', title: 'A research question', strands: ['bio'], bp: 100,
    spec: [['aqa-bio', '3.8.4.1', 'Recombinant DNA technology and gene therapy'], ['ocr-bio', '6.1.3(f)', 'Genetic engineering']],
    brief: ['A PhD means spending three years on one question, and a lot of that time on experiments that don\'t work. Mine is about a gene we think protects nerve cells. We can see that it is switched on when cells are stressed, but that doesn\'t prove what it does.', 'The way to find out is to switch it off in cells in a dish and watch what changes.'],
    steps: [{ q: 'm11-warm' }, { q: 'm11-final-1' }],
    after: 'Ten years ago switching off a gene took months. With CRISPR it takes a few weeks.' },

  { id: 'm11-cut', guide: 'phd-student', at: 'cabinet', title: 'How CRISPR works', strands: ['bio', 'chem'], bp: 120,
    spec: [['aqa-bio', '3.8.4.1', 'Recombinant DNA technology'], ['aqa-chem', '3.3.13.4', 'Hydrogen bonding between bases']],
    brief: ['Cas9 is an enzyme that cuts both strands of DNA. A guide RNA of 20 bases leads it to the target by complementary base pairing, but only if the target sits next to a short sequence called a PAM: any base followed by GG.'],
    steps: [{ q: 'm11-pam' }, { q: 'm11-nhej' }],
    after: 'The cell repairs the cut, but not perfectly. For switching a gene off, that imperfection is exactly what I want.' },

  { id: 'm11-design', guide: 'phd-student', at: 'design', title: 'Designing a guide', strands: ['cs', 'bio'], bp: 140,
    spec: [['aqa-cs', '4.4.2.3', 'Regular expressions'], ['aqa-cs', '4.1.1.7', 'String handling'], ['ocr-cs', '2.3.1', 'Searching algorithms']],
    brief: ['Before I can design a guide, I need to know where Cas9 could cut: next to every PAM. My program searches for them with a pattern, but let\'s find them by eye first.'],
    steps: [
      { type: 'tap', text: '<p>Find every PAM on this strand of the gene: any base followed by <b>GG</b>. Tap any letter of a PAM to mark it.</p>', seq: GENE, targets: PAMS, width: 3,
        hitText: (i) => `Yes: ${GENE.slice(i, i + 3)}, at bases ${i + 1} to ${i + 3}. Cas9 would cut 3 bases before it.`, missText: 'There\'s no NGG there.', doneText: 'That\'s all of them. Each one is a place a guide could target.' },
      { q: 'm11-regex' }, { q: 'm11-where' }],
    after: 'Next I\'ll check each guide against the whole genome, so it doesn\'t cut anywhere else.' },

  { id: 'm11-odds', guide: 'phd-student', title: 'The odds of cutting the wrong place', strands: ['maths'], bp: 130,
    spec: [['maths', 'B1', 'Laws of indices'], ['maths', 'M1', 'Independent events']],
    brief: ['A guide of 20 bases should be unique in the genome. But how unique is unique? Time for some powers of four.'],
    steps: [{ q: 'm11-420' }, { q: 'm11-final-2' }, { q: 'm11-comb' }, { q: 'm11-why-check' }],
    after: 'Exact matches are rare; near-matches aren\'t. That\'s why every guide gets checked for off-target sites.' },

  { id: 'm11-therapy', guide: 'phd-student', case: 'sickle', title: 'From the lab to a patient', strands: ['bio'], bp: 130,
    spec: [['ocr-bio', '6.1.3(f), (g), (h)', 'Genetic engineering, its ethics, and somatic and germ line gene therapy'], ['ocr-bio', '2.1.6(j), (m)', 'Stem cells and their uses'], ['aqa-bio', '3.8.2.1', 'Stem cells']],
    brief: ['In 2023 the UK became the first country to approve a CRISPR medicine, Casgevy, for sickle cell disease and beta thalassaemia. The patient\'s own blood stem cells are taken out, edited, checked, and put back.'],
    steps: [{ q: 'm11-casgevy' }, { q: 'm11-exvivo' }, { q: 'm11-final-3' }],
    after: 'Editing somatic cells affects only that patient. Editing an embryo would be something else entirely.' },

  { id: 'm11-count', guide: 'phd-student', at: 'tl-haemo', title: 'Counting cells', strands: ['bio', 'maths'], bp: 140,
    spec: [['ocr-bio', '2.1.6(j), (m)', 'Stem cells and their uses'], ['aqa-bio', '3.8.4.1', 'Recombinant DNA technology and gene therapy'], ['maths', 'B1', 'Laws of indices']],
    brief: ['Before cells are edited, and again before they go back into a patient, the lab checks how many there are and how many are alive. One way is to count them under a microscope, in a haemocytometer. There\'s one at station 6.',
      'A haemocytometer is a thick slide with a grid of squares and a chamber exactly 0.1 mm deep, so the liquid over each 1 mm square has a volume of 0.1 mm³. The cells are mixed with an equal volume of trypan blue first: a living cell\'s membrane keeps the dye out, so it looks clear, and a dead cell turns blue. The one at station 6 is a drawing, but you count its cells just like real ones.'],
    steps: [
      { type: 'lab', lab: 'm11:count', text: '<p>Cells that sit on a line could be counted twice, in two squares, so there is a rule: count a cell that touches the top or left line of a square, but not one that touches the bottom or right line.</p>', todo: ['m11-ct-find', 'm11-ct-count'] },
      { q: 'm11-ct-live' }, { q: 'm11-ct-viab' }, { q: 'm11-ct-conc' }, { q: 'm11-ct-dose' }],
    after: 'In practice the edited cells are packed far more densely than this, millions in each mL, so a patient\'s dose fits in a few small bags.' },

  { id: 'm11-ethics', guide: 'phd-student', title: 'Should we edit an embryo?', strands: ['ethics'], bp: 100, kicker: 'Ethics, with the PhD student',
    spec: [['aqa-rs', '7062 paper 1', 'Embryo research, cloning and "designer" babies; natural moral law, situation ethics, virtue ethics'], ['ocr-rs', 'H573/02', 'Natural law; situation ethics'], ['aqa-phil', '3.2.1', 'Kantian ethics; utilitarianism']],
    brief: ['In the UK, research on embryos is allowed under licence from the Human Fertilisation and Embryology Authority, up to 14 days of development, and such embryos can never be placed in a womb. So it is legal to edit an embryo for research, but not to start a pregnancy with one.'],
    steps: [{ type: 'ethics', module: 'm11', check: { quote: 'Correcting a fault that stops a child living a full life serves the purposes built into human nature, such as preserving life.', answer: 'naturallaw', theories: ['utilitarian', 'naturallaw', 'situation'],
      why: { naturallaw: 'Yes: purposes built into human nature, such as preserving life, are natural law.', utilitarian: 'A utilitarian would weigh the outcomes for the child, their descendants and society.', situation: 'Situation ethics would ask what love requires for these particular people.' } } }],
    after: 'Embryo testing already lets most families at risk have an unaffected child without editing anything. The hard cases are the rare ones.' }
];
