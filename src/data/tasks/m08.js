/* Module 8, Medicines by design, with the drug discovery scientist, at a drug discovery lab on the Science Park. */
export default [
  { id: 'm8-fusion', guide: 'drug-discovery-scientist', title: 'A cancer caused by a fused gene', strands: ['bio'], bp: 100,
    spec: [['aqa-bio', '3.8.2.3', 'Gene expression and cancer']],
    brief: ['My favourite story in medicine starts with a strange chromosome. In 1960, two scientists in Philadelphia noticed that people with chronic myeloid leukaemia had an unusually small chromosome, later named the Philadelphia chromosome.', 'It joins two genes together, BCR and ABL1, and the fused gene makes a kinase that is always switched on.'],
    steps: [{ q: 'm8-warm' }, { q: 'm8-final-1' }],
    after: 'A kinase that never switches off tells the white blood cells to keep dividing. Find a molecule that stops it, and you have a medicine.' },

  { id: 'm8-enzyme', guide: 'drug-discovery-scientist', at: 'modelling', title: 'Stopping an enzyme', strands: ['bio', 'chem'], bp: 130,
    spec: [['aqa-bio', '3.1.4.2', 'Enzymes and their inhibitors'], ['ocr-bio', '2.1.4(c), (f)', 'Mechanism of enzyme action; inhibitors'], ['aqa-chem', '3.3.13.3', 'Enzymes, inhibitor drugs and computer-aided drug design']],
    brief: ['Imatinib was designed to fit the BCR-ABL1 kinase. On this screen you can see it sitting in the pocket where ATP normally binds.'],
    steps: [{ q: 'm8-comp' }, { q: 'm8-t315i' }],
    after: 'One changed amino acid in the pocket, and the medicine no longer fits. So we design the next molecule.' },

  { id: 'm8-rates', guide: 'drug-discovery-scientist', at: 'robot', title: 'Rates and gradients', strands: ['maths', 'chem'], bp: 130,
    spec: [['maths', 'G1', 'The derivative as a gradient'], ['aqa-chem', '3.1.5', 'Kinetics'], ['ocr-chem', '5.1.1', 'Rates of reaction'], ['ocr-cs', '2.2.2', 'Computational methods: visualisation, heuristics']],
    brief: ['The robot measures how much product the enzyme makes over time. The rate at any moment is the gradient of that progress curve, and the shape of a rate graph tells you what kind of inhibitor you\'ve made.'],
    steps: [{ q: 'm8-grad' }, { q: 'm8-levels' }, { q: 'm8-vmax' }, { q: 'm8-final-2' }],
    after: 'Competitive inhibitors can be outcompeted with lots of substrate; non-competitive ones can\'t. The graphs show it at a glance.' },

  { id: 'm8-shape', guide: 'drug-discovery-scientist', at: 'hood', title: 'Shape and handedness', strands: ['chem'], bp: 130,
    spec: [['aqa-chem', '3.3.7', 'Optical isomerism'], ['ocr-chem', '6.2.2(c), (d)', 'Optical isomerism and chiral centres']],
    brief: ['A carbon atom with four different groups attached is a chiral centre: the molecule comes in two mirror-image forms, like your hands. The body can tell them apart, so a medicine\'s handedness matters.'],
    steps: [{ q: 'm8-chiral-q' }, { q: 'm8-final-3' }, { q: 'm8-racemic' }],
    after: 'Two enantiomers can have very different effects in the body. We test them separately.' },

  { id: 'm8-pgx', guide: 'drug-discovery-scientist', title: 'Your genes and your medicines', strands: ['bio', 'maths'], bp: 120,
    spec: [['aqa-bio', '3.8.4.2', 'Screening for drug responses; personalised medicine'], ['maths', 'B11', 'Functions in modelling']],
    brief: ['The same dose works differently in different people, partly because of their genes. Codeine, for example, only works once an enzyme, CYP2D6, turns some of it into morphine, and people\'s CYP2D6 genes differ.'],
    steps: [{ q: 'm8-pgx-q' }, { q: 'm8-half' }, { q: 'm8-final-4' }],
    after: 'Pharmacogenomics: choosing the medicine and the dose to fit the person.' },

  { id: 'm8-ethics', guide: 'drug-discovery-scientist', title: 'Testing on animals', strands: ['ethics'], bp: 100, kicker: 'Ethics, with the drug discovery scientist',
    spec: [['ocr-rs', 'H573/02', 'Business ethics'], ['aqa-rs', '7062 paper 1', 'Use of animals in scientific procedures']],
    brief: ['Before a new medicine is first given to people, the law requires safety tests, and some of these still use animals. In the UK, animal research is licensed under the Animals (Scientific Procedures) Act 1986 and must follow the 3Rs: replace, reduce and refine.'],
    steps: [{ type: 'ethics', module: 'm08', check: { quote: 'The question is not whether animals can reason or talk, but whether they can suffer, and their suffering must be counted along with everyone else\'s.', answer: 'utilitarian', theories: ['utilitarian', 'kant', 'virtue'],
      why: { utilitarian: 'Yes: Bentham asked "Can they suffer?", and utilitarians count all suffering.', kant: 'Kant thought we have no direct duties to animals, though cruelty is still wrong because of what it does to us.', virtue: 'Virtue ethics would ask what a compassionate and wise scientist would do.' } } }],
    after: 'We use cells and computer models wherever we can. It\'s the law, and it\'s right.' }
];
