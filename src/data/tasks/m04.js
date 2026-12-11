/* Module 4, Algorithms that read genomes, with the bioinformatician, in the Genomic Laboratory's bioinformatics office. */
export default [
  { id: 'm4-reads', guide: 'bioinformatician', title: '600 million reads', strands: ['cs', 'maths'], bp: 100,
    spec: [['aqa-cs', '4.3.4.1', 'Linear search'], ['aqa-cs', '4.4.4.2, 4.4.4.3', 'Big-O notation; order of complexity'], ['ocr-cs', '2.3.1', 'Algorithms: Big O, searching']],
    brief: ['Last night the sequencer finished a patient\'s genome: about 600 million reads, each 150 letters long, in random order. By tomorrow the clinical scientist needs a short list of the places where this patient\'s DNA differs from the reference genome.', 'Nobody could do that by hand, so we write programs to do it.'],
    steps: [{ q: 'm4-warm' }, { q: 'm4-bigo' }],
    after: 'A good algorithm can finish in a day a job that a bad one would take centuries to do.' },

  { id: 'm4-revcomp', guide: 'bioinformatician', at: 'pipeline', title: 'Programming with DNA', strands: ['cs'], bp: 120,
    spec: [['aqa-cs', '4.1.1.7, 4.1.1.10', 'String handling; subroutines'], ['ocr-cs', '2.2.1, 2.2.2', 'Programming techniques; computational methods']],
    brief: ['To a program, DNA is a string. Two things we do all the time: count the G and C bases (the GC content), and work out the sequence of the other strand (the reverse complement).'],
    steps: [{ q: 'm4-gc' }, { q: 'm4-rc' }],
    after: 'In Python that\'s a dictionary for the complements and a slice, seq[::-1], to reverse it. You\'ve just done what my code does.' },

  { id: 'm4-search', guide: 'bioinformatician', at: 'kmerboard', title: 'Searching a genome', strands: ['cs', 'maths'], bp: 130,
    spec: [['aqa-cs', '4.2.6, 4.2.7', 'Hash tables; dictionaries'], ['ocr-cs', '1.4.2', 'Data structures: arrays, hash tables'], ['maths', 'M1', 'Independent events']],
    brief: ['Instead of checking every position, we cut the genome into short words of k letters, k-mers, and store where each one occurs. Then finding a read is a look-up, not a search.'],
    steps: [{ q: 'm4-4k' }, { q: 'm4-chance' }, { q: 'm4-final-1' }],
    after: 'About 16 letters before a k-mer is likely to be unique in a genome. That\'s why aligners use seeds about that long.' },

  { id: 'm4-align', guide: 'bioinformatician', title: 'Aligning two sequences', strands: ['cs', 'maths', 'bio'], bp: 130,
    spec: [['aqa-cs', '4.2.1.2', 'Two-dimensional arrays'], ['ocr-cs', '2.2.2', 'Computational methods, including heuristics'], ['aqa-bio', '3.4.7', 'Comparing DNA and amino acid sequences']],
    brief: ['To compare a patient\'s read with the reference, we line them up, allowing for gaps. Dynamic programming fills a grid, one cell for each pair of letters, and the best score comes out of the corner.'],
    steps: [{ q: 'm4-cells' }, { q: 'm4-gap' }, { q: 'm4-final-3' }, { q: 'm4-blast' }],
    after: 'A gap in the patient\'s sequence is a deletion; a mismatch is a substitution, unless it\'s a sequencing error. That\'s why depth matters.' },

  { id: 'm4-evolution', guide: 'bioinformatician', title: 'What sequences tell us about evolution', strands: ['bio', 'cs'], bp: 110,
    spec: [['aqa-bio', '3.4.7', 'Investigating diversity: comparing DNA and amino acid sequences'], ['ocr-bio', '4.2.2(c)', 'Molecular evidence in classification'], ['ocr-bio', '6.1.3(b)', 'Genome-wide comparisons; bioinformatics']],
    brief: ['The same alignment tools compare species. Line up beta-globin from humans, chimpanzees, gorillas, macaques, chickens, frogs and fish, and the differences build a family tree.'],
    steps: [{ q: 'm4-chimp' }, { q: 'm4-why-wrong' }],
    after: 'One short protein gives a rough tree. Thousands of genes give a much more reliable one.' },

  { id: 'm4-ethics', guide: 'bioinformatician', title: 'A risk score that works for some', strands: ['ethics', 'cs'], bp: 100, kicker: 'Ethics, with the bioinformatician',
    spec: [['aqa-cs', '4.8.1', 'Algorithms embed moral and cultural values'], ['ocr-cs', '1.5.2', 'Automated decision making; artificial intelligence'], ['aqa-phil', '3.2.1', 'Fairness and the risk of the tyranny of the majority']],
    brief: ['As of 2021, about 86% of the people in genome-wide studies were of European ancestry, and about 1% of African ancestry. Tools trained on those data work less well for everyone else. Choosing the training data is a decision with consequences.'],
    steps: [{ type: 'ethics', module: 'm04', check: { quote: 'A rule like "adopt tools that serve the majority, even if they fail minorities" could not be willed as a universal law by someone who might be in the minority.', answer: 'kant', theories: ['utilitarian', 'kant', 'virtue'],
      why: { kant: 'Yes: testing a rule by whether you could will it as a universal law is Kant\'s test.', utilitarian: 'A utilitarian would want the numbers: heart attacks prevented against harm done.', virtue: 'Virtue ethics would ask what a just and honest health service would do.' } } }],
    after: 'Many people argue for using a tool only where it has been shown to work, publishing how well it works for each group, and fixing the data.' }
];
