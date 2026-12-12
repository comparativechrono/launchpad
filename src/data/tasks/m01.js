/* Module 1, The code of life, with the medical student, at the Medical School.
   Questions marked q: are the course's own (data/course.js). Specification points are from the module's list. */
export default [
  { id: 'm1-first', guide: 'medical-student', title: 'Your first lecture', strands: ['bio'], bp: 80,
    spec: [['aqa-bio', '3.4.1', 'DNA, genes and chromosomes'], ['ocr-bio', '2.1.1', 'Cell structure']],
    brief: ['On my first day the lecturer asked the whole theatre two questions, and half of us got the second one wrong. Let\'s see how you do.'],
    steps: [{ q: 'm1-where' }, { q: 'm1-sperm' }],
    after: 'Forty-six in a body cell, twenty-three in an egg or sperm. Meiosis halves the number, and fertilisation puts it back.' },

  { id: 'm1-zoom', guide: 'medical-student', at: 'lec-slides', title: 'From body to base pair', strands: ['bio', 'maths'], bp: 100,
    spec: [['maths', 'B1', 'Laws of indices (working in standard form)'], ['maths', 'OT2.5', 'Making reasoned estimates'], ['aqa-bio', '3.4.1', 'DNA, genes and chromosomes']],
    brief: ['The lecture slides zoom from a whole person down to a single base pair. Base pairs are stacked 0.34 nm apart (1 nm = 10<sup>−9</sup> m), and a cell with a nucleus has two sets of chromosomes: about 6.2 × 10<sup>9</sup> base pairs.', 'Time for some standard form.'],
    steps: [{ q: 'm1-length' }, { q: 'm1-estimate' }],
    after: 'About two metres of DNA in a nucleus a few micrometres across. That\'s like fitting 40 km of fine thread into a tennis ball.' },

  { id: 'm1-helix', guide: 'medical-student', at: 'dna-model', title: 'The double helix', strands: ['bio', 'chem'], bp: 130,
    spec: [['aqa-bio', '3.1.5.1', 'Structure of DNA and RNA'], ['ocr-bio', '2.1.3(a), (b), (d)', 'Nucleotides, polynucleotides and the structure of DNA'], ['aqa-chem', '3.3.13.4', 'DNA'], ['aqa-chem', '3.1.3.7', 'Forces between molecules (hydrogen bonding)'], ['ocr-chem', '2.2.2(l)', 'Hydrogen bonding as intermolecular bonding']],
    brief: ['This is the bit of chemistry that clicked for me in my first term. The two strands run in opposite directions, and their bases are held together by hydrogen bonds: A pairs with T through two, and C pairs with G through three.', 'Build the other strand for the start of the beta-globin gene, and count the hydrogen bonds as you go.'],
    steps: [
      { type: 'strand', text: '<p>The top strand is the first 24 bases of the human beta-globin gene, <i>HBB</i>, written 5′ to 3′. Add the bases of the other strand, one at a time, with the buttons or your keyboard.</p>', template: 'ATGGTGCATCTGACTCCTGAGGAG' },
      { type: 'lab', lab: 'm01:dna3d', text: '<p>Now a real DNA molecule, from the Protein Data Bank: twelve base pairs, with every atom where X-ray crystallography found it. Turn it round to see the two strands winding round each other, and the base pairs stacked between them.</p>',
        todo: [{ id: 'm1-3d', text: 'Look at the first three views of the molecule: the two strands, the base pairs, and every atom.' }] },
      { q: 'm1-chargaff' }, { q: 'm1-gc' }
    ],
    after: 'Every hydrogen bond is weak on its own, which is exactly why enzymes can unzip DNA to copy and read it.' },

  { id: 'm1-scope', guide: 'medical-student', at: 'tl-micrometer', title: 'Under the microscope', strands: ['bio', 'maths'], bp: 150,
    spec: [['aqa-bio', '3.2.1.3', 'Methods of studying cells: measuring with an optical microscope; the magnification formula'], ['ocr-bio', '2.1.1(b), (c), (e)', 'Light microscopy with an eyepiece graticule and stage micrometer; staining; the magnification formula'], ['maths', 'B1', 'Laws of indices (working in standard form)']],
    brief: ['This is where we have our histology practicals. Every microscope in here has a different slide on it. This one has a stage micrometer, and beside it a slice of human liver, thinner than a single cell, from the GTEx project: tissue from nearly a thousand donors, collected to find out which genes are used in which parts of the body.',
      'The liver is stained with two dyes. Haematoxylin sticks to the negatively charged phosphate groups of DNA, so it colours nuclei purple, and eosin colours most proteins pink. Every purple dot is a nucleus. Let\'s find one and measure it properly.'],
    steps: [
      { type: 'lab', lab: 'm01:scope', text: '<p>Look round the liver first. Then calibrate the eyepiece: it holds a graticule, a scale of 100 divisions with no units, and a division covers a different length of the slide at each objective. So before you measure anything, you line the graticule up with the stage micrometer, whose divisions are exactly 10 µm apart.</p>',
        todo: ['m1-mic-40', 'm1-mic-two', 'm1-mic-cal10', 'm1-mic-cal40'] },
      { q: 'm1-cal10' }, { q: 'm1-cal40' },
      { type: 'lab', lab: 'm01:scope', text: '<p>Now measure some nuclei: first by counting divisions of the graticule you have just calibrated, then with the microscope\'s Measure tool.</p>', todo: ['m1-mic-grat', 'm1-mic-meas'] },
      { q: 'm1-nucleus' }, { q: 'm1-mag' }
    ],
    after: 'About 8 µm across. The DNA inside one is about two metres long, a quarter of a million times the width of the nucleus, which is why it is wound round histones and folded up.' },

  { id: 'm1-data', guide: 'medical-student', title: 'A genome is data', strands: ['cs', 'maths'], bp: 120,
    spec: [['aqa-cs', '4.5.2, 4.5.3', 'Number bases; units of information'], ['aqa-cs', '4.5.6.9', 'Data compression'], ['ocr-cs', '1.4.1(b), (e), (f)', 'Binary and hexadecimal'], ['ocr-cs', '1.3.1(a), (b)', 'Compression, including run length encoding']],
    brief: ['The bioinformatician came to our lecture and said a genome is just a very long piece of text in four letters. Two bits are enough for each base: A = 00, C = 01, G = 10, T = 11.', 'I\'m better with bones than bytes, so help me with these.'],
    steps: [{ q: 'm1-bytes' }, { q: 'm1-triplet' }, { q: 'm1-lossy' }],
    after: 'Seven hundred and seventy-five megabytes: one set of your chromosomes would fit on a cheap USB stick.' },

  { id: 'm1-ethics', guide: 'medical-student', title: 'Whose genome is it?', strands: ['ethics'], bp: 100, kicker: 'Ethics, with the medical student',
    spec: [['aqa-phil', '3.2.1', 'Normative ethical theories: utilitarianism, Kantian ethics, virtue ethics'], ['ocr-rs', 'H573/02', 'Normative ethical theories']],
    brief: ['Your genome isn\'t only about you: you share half of it with each parent, and with any brother or sister. That raises questions science on its own can\'t answer.', 'Here\'s a case we argued about in a seminar.'],
    steps: [{ type: 'ethics', module: 'm01', check: { quote: 'Maya should tell her sister, because honesty and compassion are what a good sister shows.', answer: 'virtue', theories: ['utilitarian', 'kant', 'virtue'],
      why: { virtue: 'Yes: it asks what a person of good character would do, and names virtues.', utilitarian: 'A utilitarian argument would weigh up the consequences for everyone\'s well-being.', kant: 'A Kantian argument would talk about duties and universal rules, or treating people as ends.' } } }],
    after: 'There\'s no single right answer. Genetic counsellors often help families find a way to share information that respects everyone involved.' }
];
