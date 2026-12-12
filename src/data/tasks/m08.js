/* Module 8, Medicines by design, with the drug discovery scientist, at a drug discovery lab on the Science Park, and in
   the Teaching Laboratory on the Downing Site: the organ bath (a simulation from the BMS workbench) and a slide of liver. */
export default [
  { id: 'm8-fusion', guide: 'drug-discovery-scientist', title: 'A cancer caused by a fused gene', strands: ['bio'], bp: 100,
    spec: [['aqa-bio', '3.8.2.3', 'Gene expression and cancer']],
    brief: ['My favourite story in medicine starts with a strange chromosome. In 1960, two scientists in Philadelphia noticed that people with chronic myeloid leukaemia had an unusually small chromosome, later named the Philadelphia chromosome.', 'It joins two genes together, BCR and ABL1, and the fused gene makes a kinase that is always switched on.'],
    steps: [{ q: 'm8-warm' }, { q: 'm8-final-1' }],
    after: 'A kinase that never switches off tells the white blood cells to keep dividing. Find a molecule that stops it, and you have a medicine.' },

  { id: 'm8-enzyme', guide: 'drug-discovery-scientist', at: 'modelling', title: 'Stopping an enzyme', strands: ['bio', 'chem'], bp: 130,
    spec: [['aqa-bio', '3.1.4.2', 'Enzymes and their inhibitors'], ['ocr-bio', '2.1.4(c), (f)', 'Mechanism of enzyme action; inhibitors'], ['aqa-chem', '3.3.13.3', 'Enzymes, inhibitor drugs and computer-aided drug design']],
    brief: ['Imatinib was designed to fit the BCR-ABL1 kinase. On this screen you can see it sitting in the pocket where ATP normally binds.'],
    steps: [
      { type: 'lab', lab: 'm08:kinase3d', text: '<p>This is the ABL kinase with imatinib bound, from the Protein Data Bank. Turn it round to find the drug in its pocket, and the threonine that guards the way in.</p>', todo: ['m8-k1', 'm8-k2', 'm8-k3'] },
      { q: 'm8-comp' }, { q: 'm8-t315i' }],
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

  { id: 'm8-bath', guide: 'drug-discovery-scientist', at: 'organbath', title: 'Blocking a receptor', strands: ['bio', 'maths'], bp: 160,
    spec: [['aqa-bio', '3.6.2.2', 'Synaptic transmission: predicting the effects of drugs'], ['aqa-bio', '3.1.4.2', 'Enzymes and their inhibitors'], ['aqa-rs', '7062 paper 1', 'Use of animals in scientific procedures']],
    brief: ['Most of my work is on enzymes, but many medicines act on receptors instead. A drug that binds to a receptor and activates it, as the body\'s own messenger does, is an agonist. A drug that binds without activating it, and so blocks the messenger, is an antagonist.',
      'Acetylcholine makes the smooth muscle of the gut contract, through muscarinic receptors, and atropine, first found in deadly nightshade, blocks the same receptors. For about a century, pharmacologists measured drugs like these on a strip of guinea-pig ileum in an organ bath. The one in the Teaching Laboratory is a simulation, so no animal is needed: the first of the 3Rs, replacing animals with another method.'],
    steps: [
      { type: 'lab', lab: 'm08:bath', text: '<p>Build a concentration–response curve for acetylcholine. The concentrations go up in steps of about three times, from 10<sup>−9</sup> M to 10<sup>−4</sup> M, so they are plotted on a log scale, where the curve comes out S-shaped. The EC<sub>50</sub> is the concentration that gives half of the largest response.</p>', todo: ['m8-bath-ctrl'] },
      { q: 'm8-bath-log' },
      { type: 'lab', lab: 'm08:bath', text: '<p>Now block the receptors with atropine, then try papaverine, which relaxes smooth muscle from inside the cells.</p>', todo: ['m8-bath-atr', 'm8-bath-pap', 'm8-bath-hist'] },
      { q: 'm8-bath-shift' }, { q: 'm8-bath-dr' }, { q: 'm8-bath-pap' }],
    after: 'Atropine competes with acetylcholine for the same receptors, so enough acetylcholine still gives the full response, and the curve moves to the right. Papaverine works inside the muscle cells, so no amount of acetylcholine brings the maximum back.' },

  { id: 'm8-liver', guide: 'drug-discovery-scientist', at: 'tl-liver', title: 'Inside the liver', strands: ['bio', 'maths'], bp: 140,
    spec: [['ocr-bio', '5.1.2(b)', 'The structure and histology of the liver'], ['ocr-bio', '2.1.1(f)', 'Magnification and resolution'], ['aqa-bio', '3.2.1.3', 'Methods of studying cells: magnification and resolution']],
    brief: ['CYP2D6, the enzyme that turns codeine into morphine, is made in hepatocytes, the main cells of the liver. There\'s a slide of human liver at station 2.',
      'Blood reaches the liver by two routes: the hepatic artery, from the heart, and the hepatic portal vein, from the intestines, carrying whatever has just been absorbed. Branches of both run through the liver in portal tracts. From a portal tract, blood seeps between plates of hepatocytes and drains into a central vein. So a medicine you swallow passes the hepatocytes before it reaches the rest of your body.'],
    steps: [
      { type: 'lab', lab: 'm08:liver', text: '<p>Follow the blood: find a portal tract and a central vein, and measure how far apart they are.</p>', todo: ['m8-liv-pt', 'm8-liv-cv', 'm8-liv-dist'] },
      { q: 'm8-liv-far' },
      { type: 'lab', lab: 'm08:liver', text: '<p>Now the cells that make CYP2D6. Measure from one edge of a hepatocyte to the other, through its nucleus.</p>', todo: ['m8-liv-cells'] },
      { q: 'm8-liv-width' }, { q: 'm8-liv-resolve' }],
    after: 'For some medicines, the liver breaks down a large part of each dose on this first pass. Hepatocytes are big enough to measure, but the enzyme inside them is far too small for any light microscope to resolve.' },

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
