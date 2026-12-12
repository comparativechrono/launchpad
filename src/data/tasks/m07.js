/* Module 7, Cells, membranes and cystic fibrosis, with the clinical lecturer, at the Clinical School.
   Leo, 16, is an invented patient; he is never drawn. */
export default [
  { id: 'm7-ward', guide: 'clinical-lecturer', case: 'leo', title: 'A ward round', strands: ['bio'], bp: 100,
    spec: [['aqa-bio', '3.2.3', 'Transport across cell membranes'], ['ocr-bio', '2.1.5', 'Biological membranes, diffusion and osmosis']],
    brief: ['On this morning\'s ward round, my medical students and I saw Leo, who is 16 and has cystic fibrosis. He has come in with a chest infection. Most people with cystic fibrosis can now take medicines that repair the faulty protein, but Leo\'s variants mean they can\'t help him.', 'Let\'s start with what cystic fibrosis does to the body.'],
    steps: [{ q: 'm7-warm' }, { q: 'm7-o2' }],
    after: 'The lungs, the pancreas, the sweat. One protein, in the membranes of cells all over the body.' },

  { id: 'm7-membrane', guide: 'clinical-lecturer', at: 'membrane', case: 'leo', needs: ['m7-ward'], title: 'Across the membrane', strands: ['bio', 'chem'], bp: 130,
    spec: [['aqa-bio', '3.2.3', 'Transport across cell membranes'], ['ocr-bio', '2.1.5', 'Biological membranes, diffusion and osmosis'], ['aqa-chem', '3.3.13.2', 'Proteins: tertiary structure']],
    brief: ['The CFTR protein is a channel in the membrane of airway cells. To understand what goes wrong, you need the four ways things cross a membrane.'],
    steps: [
      { type: 'sort', text: '<p>How does each one cross the membrane?</p>', bins: ['Simple diffusion', 'Facilitated diffusion', 'Active transport', 'Osmosis'], items: [
        { text: 'Oxygen passing into a cell', bin: 'Simple diffusion', why: 'Small and nonpolar: straight through the phospholipid bilayer.' },
        { text: 'Carbon dioxide leaving a cell', bin: 'Simple diffusion' },
        { text: 'Chloride ions flowing through an open CFTR channel', bin: 'Facilitated diffusion', why: 'Down their gradient, through a channel protein.' },
        { text: 'Glucose crossing through a carrier protein, down its gradient', bin: 'Facilitated diffusion' },
        { text: 'Sodium ions pumped out of a cell against their gradient, using ATP', bin: 'Active transport', why: 'Against the gradient, so energy from ATP is needed.' },
        { text: 'Water moving out of an airway cell after ions have left it', bin: 'Osmosis', why: 'Water moves towards the lower water potential.' }] },
      { q: 'm7-cftr-type' }, { q: 'm7-osmosis' }],
    after: 'Chloride out, water follows by osmosis, and the airway stays wet enough for the cilia to clear mucus. Unless the channel fails.' },

  { id: 'm7-cftr', guide: 'clinical-lecturer', title: 'When a channel fails', strands: ['bio'], bp: 120,
    spec: [['aqa-bio', '3.3.2', 'Gas exchange'], ['ocr-bio', '3.1.1', 'Exchange surfaces'], ['maths', 'OT3.1', 'Making a mathematical model']],
    brief: ['The commonest cystic fibrosis variant, F508del, deletes three bases. The protein misfolds and is destroyed before it reaches the membrane.'],
    steps: [
      { type: 'lab', lab: 'm07:cftr3d', text: '<p>This is CFTR itself, as cryo-electron microscopy shows it: a channel that sits across the membrane of an airway cell, with parts inside the cell that bind ATP. This one carries F508del, so phenylalanine 508 is missing.</p>',
        todo: ['m7-3d1', 'm7-3d2', 'm7-3d3'] },
      { q: 'm7-inframe' }, { q: 'm7-sweat' }, { q: 'm7-fick' }],
    after: 'Thin the liquid on the airway, and the mucus becomes thick and sticky, and traps bacteria. That is Leo\'s chest infection.' },

  { id: 'm7-screen', guide: 'clinical-lecturer', at: 'screenchart', title: 'Screening every baby', strands: ['bio', 'maths'], bp: 120,
    spec: [['aqa-bio', '3.7.1, 3.7.2', 'Inheritance; Hardy–Weinberg'], ['maths', 'M1', 'Probability'], ['aqa-cs', '4.4.1.3', 'Abstraction']],
    brief: ['Every baby in the UK is screened for cystic fibrosis with the heel-prick blood test. Imagine 100,000 babies, about 40 of whom have the condition. A test that is right almost every time still gives surprising results.'],
    steps: [{ q: 'm7-screen-why' }, { q: 'm7-screen-dx' }, { q: 'm7-final-3' }],
    after: 'A positive screening result picks a baby out for a diagnostic test. It is not a diagnosis.' },

  { id: 'm7-pancreas', guide: 'clinical-lecturer', at: 'tl-pancreas', title: 'Where the damage happens', strands: ['bio'], bp: 130,
    spec: [['ocr-bio', '5.1.4(c)', 'The histology of the pancreas'], ['aqa-bio', '3.2.1.3', 'Methods of studying cells: measuring with an optical microscope'], ['aqa-bio', '3.2.3', 'Transport across cell membranes']],
    brief: ['CFTR matters in many organs, not just the lungs. I\'ve asked for a slide of human pancreas, from the GTEx project, to be put on the microscope at station 3.',
      'Most of the pancreas is made of acini, clusters of cells that make digestive enzymes. The enzymes flow along ducts into the small intestine, and the cells lining the ducts use CFTR to add chloride, bicarbonate and water, which wash them along. In cystic fibrosis the secretions are thick, the ducts block, and the enzymes never reach the food.'],
    steps: [
      { type: 'lab', lab: 'm07:organs', slide: 'pancreas', title: 'The pancreas under the microscope', text: '<p>Look round the pancreas at each objective. Scattered among the purple acini are paler groups of cells with no ducts at all: the islets of Langerhans, which make insulin and glucagon.</p>',
        todo: ['m7-org-islet', 'm7-org-acini', 'm7-org-duct'] },
      { q: 'm7-org-digest' }, { q: 'm7-org-islets' }],
    after: 'That\'s why most people with cystic fibrosis take enzyme capsules with their meals. Over the years the damage can spread to the islets, and many adults with cystic fibrosis develop diabetes.' },

  { id: 'm7-sweatgland', guide: 'clinical-lecturer', at: 'tl-skin', title: 'Salty sweat', strands: ['bio'], bp: 120,
    spec: [['aqa-bio', '3.2.1.3', 'Methods of studying cells: measuring with an optical microscope'], ['aqa-bio', '3.2.3', 'Transport across cell membranes'], ['ocr-bio', '2.1.5', 'Biological membranes, diffusion and osmosis']],
    brief: ['Cystic fibrosis is confirmed with a sweat test, so let\'s see where the salt comes from. Station 4 has a slide of human skin.',
      'Each sweat gland is a long tube coiled up deep in the dermis. The coiled part makes sweat that is about as salty as blood plasma. On its way up the duct to the surface, the cells lining the duct take chloride back through CFTR, and sodium follows, so the sweat that reaches your skin is much less salty.'],
    steps: [
      { type: 'lab', lab: 'm07:organs', slide: 'skin', title: 'The skin under the microscope', text: '<p>The epidermis is on top, and the dermis below it. Find a sweat gland, then measure across some of its tubes.</p>', todo: ['m7-org-sweat', 'm7-org-tubes'] },
      { q: 'm7-org-tube' },
      { type: 'mcq', text: '<p>Sweat made in the coiled part of a sweat gland is about as salty as blood plasma. What happens to it on its way up the duct, in someone who doesn\'t have cystic fibrosis?</p>', options: [
        { text: 'Chloride is taken back into the cells lining the duct, through CFTR, and sodium follows', correct: true, why: 'Yes. So the sweat that reaches the skin is much less salty than the sweat the gland made.' },
        { text: 'Water is taken back, so the sweat gets saltier', why: 'The sweat that reaches the skin is less salty, not more: it is the salt that is taken back.' },
        { text: 'More chloride is added to it through CFTR', why: 'In the duct, CFTR lets chloride out of the sweat, back into the cells.' },
        { text: 'Nothing: sweat on the skin is as salty as blood plasma', why: 'Only when CFTR doesn\'t work, as in cystic fibrosis.' }] }],
    after: 'Without working CFTR, the chloride stays in the sweat, and the sodium with it. That\'s what the sweat test measures: a chloride concentration of 60 mmol per litre or more points to cystic fibrosis.' },

  { id: 'm7-modulators', guide: 'clinical-lecturer', case: 'leo', needs: ['m7-membrane'], title: 'Medicines that repair a protein', strands: ['chem', 'bio'], bp: 130,
    spec: [['aqa-chem', '3.3.13.2', 'Proteins: tertiary structure'], ['ocr-chem', '2.2.2', 'Bonding and structure'], ['aqa-bio', '3.2.3', 'Transport across cell membranes']],
    brief: ['Modulators are medicines that act on the CFTR protein itself. Correctors help a misfolded protein reach the membrane; potentiators help a channel in the membrane to open.'],
    steps: [
      { type: 'lab', lab: 'm07:cftr3d', text: '<p>Kaftrio is three modulators in one tablet: two correctors, elexacaftor and tezacaftor, and a potentiator, ivacaftor. All three were bound to the CFTR in this structure.</p>', todo: ['m7-meds'] },
      { q: 'm7-pot' }, { q: 'm7-final-2' }, { q: 'm7-leo' }],
    after: 'No protein, nothing for the medicine to work on. That\'s why research on Leo\'s kind of variant goes on.' },

  { id: 'm7-ethics', guide: 'clinical-lecturer', case: 'leo', needs: ['m7-modulators'], title: 'Who pays for a medicine?', strands: ['ethics', 'maths'], bp: 110, kicker: 'Ethics, with the clinical lecturer',
    spec: [['ocr-rs', 'H573/02', 'Business ethics; utilitarianism'], ['aqa-phil', '3.2.1', 'Utilitarianism']],
    brief: ['The NHS has a fixed budget, so every medicine it pays for is money that cannot be spent on something else. In England, NICE decides whether new medicines are good value, measuring benefit in QALYs: quality-adjusted life years.'],
    steps: [{ q: 'm7-qaly' }, { type: 'ethics', module: 'm07', check: { quote: 'With a limited budget, the fairest thing is to count every year of healthy life the same, whoever gains it, and do the most good overall.', answer: 'utilitarian', theories: ['utilitarian', 'principles', 'virtue'],
      why: { utilitarian: 'Yes: doing the most good with a fixed budget is the utilitarian idea behind QALYs.', principles: 'The four principles would weigh justice, doing good and doing no harm, and might read justice differently.', virtue: 'Virtue ethics would ask what a wise and fair health service would do.' } } }],
    after: 'Hard questions with real patients behind them. I want my students to feel the weight of both sides.' }
];
