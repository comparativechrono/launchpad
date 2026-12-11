/* Module 3, Reading DNA: sequencing, with the laboratory manager, in the Genomic Laboratory's sequencing room. */
export default [
  { id: 'm3-choose', guide: 'laboratory-manager', title: 'Which machine for which job?', strands: ['bio'], bp: 110,
    spec: [['aqa-bio', '3.8.3', 'Using genome projects; sequencing methods are updated and automated'], ['ocr-bio', '6.1.3(a), (b)', 'From Sanger sequencing to high-throughput sequencing; bioinformatics']],
    brief: ['Some tests need one gene read perfectly, others need a whole genome read in a day, and some need very long stretches of DNA read in one go. I\'ve got three kinds of machine. Help me match the jobs to them.'],
    steps: [
      { q: 'm3-warm' },
      { type: 'sort', text: '<p>Which kind of sequencing suits each job best?</p>', bins: ['Sanger', 'Short reads', 'Long reads'], items: [
        { text: 'Check one known variant in one gene, quickly and cheaply', bin: 'Sanger' },
        { text: 'Confirm a variant found by genome sequencing, and test relatives for it', bin: 'Sanger' },
        { text: 'Read the whole genome of a child with a rare condition, at 30× depth', bin: 'Short reads' },
        { text: 'Read billions of short pieces in a single run', bin: 'Short reads' },
        { text: 'Work out how a large rearrangement fits together', bin: 'Long reads' },
        { text: 'Read right through a long repeat in one go', bin: 'Long reads' }],
        explain: 'Sanger for one short region, read very accurately; short reads for whole genomes, cheaply and in bulk; long reads to span repeats and rearrangements in one piece.' }],
    after: 'Good. I\'ll keep Sanger for confirming single variants, and send the rearrangements to the long-read machine.' },

  { id: 'm3-sanger', guide: 'laboratory-manager', at: 'sanger', title: 'Sanger sequencing', strands: ['bio', 'chem'], bp: 130,
    spec: [['ocr-bio', '6.1.3(a)', 'Sanger sequencing'], ['aqa-chem', '3.3.13.4', 'DNA: the sugar-phosphate chain']],
    brief: ['Sanger sequencing copies the DNA with a few special nucleotides mixed in: dideoxynucleotides, each with a fluorescent label. When one is added, the chain stops. Line the chains up by length and you can read the sequence by colour.'],
    steps: [{ q: 'm3-dd' }, { q: 'm3-little' }, { q: 'm3-double' }],
    after: 'Fred Sanger won two Nobel Prizes, both for sequencing: one for proteins, one for DNA. He worked here in Cambridge.' },

  { id: 'm3-depth', guide: 'laboratory-manager', at: 'novaseq', title: 'Sequencing at scale', strands: ['bio', 'cs', 'maths'], bp: 120,
    spec: [['aqa-bio', '3.8.3', 'Using genome projects'], ['aqa-cs', '4.11', 'Big Data'], ['aqa-cs', '4.5.3', 'Units of information'], ['ocr-cs', '2.1.5', 'Thinking concurrently']],
    brief: ['Our Sanger machine reads up to 96 samples at a time, each about 800 bases long. This one reads billions of pieces at once. That is why a whole genome now takes a day rather than a decade.'],
    steps: [{ q: 'm3-depth' }, { q: 'm3-why30' }, { q: 'm3-bigdata' }],
    after: 'Thirty times over, so that a wrong letter in one read is outvoted by the other twenty-nine.' },

  { id: 'm3-quality', guide: 'laboratory-manager', at: 'qc', title: 'How sure are we?', strands: ['maths'], bp: 130,
    spec: [['maths', 'F4', 'Laws of logarithms'], ['maths', 'M1', 'Independent events']],
    brief: ['Every base the machine reads comes with a quality score, Q = −10 log<sub>10</sub> P, where P is the probability that the base is wrong. In the files, each score is stored as one character: its ASCII code minus 33.'],
    steps: [{ q: 'm3-q30' }, { q: 'm3-p20' }, { q: 'm3-ascii' }, { q: 'm3-expect' }],
    after: 'Q30 means one error in a thousand. Most labs aim for that, and last night\'s run cleared it.' },

  { id: 'm3-cost', guide: 'laboratory-manager', title: 'The falling cost of a genome', strands: ['maths', 'cs'], bp: 110,
    spec: [['maths', 'F4', 'Laws of logarithms'], ['maths', 'F6, F7', 'Logarithmic graphs; exponential decay'], ['aqa-cs', '4.11', 'Big Data']],
    brief: ['The first human genome cost about $95 million. Now it costs a few hundred dollars. On an ordinary graph the line just falls off a cliff, so we plot it on a log scale.'],
    steps: [{ q: 'm3-moore' }, { q: 'm3-log' }],
    after: 'Sequencing got cheaper more than ten times faster than computing did. That changes who can be tested.' },

  { id: 'm3-ethics', guide: 'laboratory-manager', title: '1,000 genomes: who gets them?', strands: ['ethics'], bp: 100, kicker: 'Ethics, with the laboratory manager',
    spec: [['aqa-phil', '3.2.1', 'Utilitarianism: the utility calculus; Kantian ethics']],
    brief: ['A clinical genome also needs scientists to interpret it, counsellors to explain it and doctors to act on it. A health service with a fixed budget has to choose. Choosing how to share out limited resources is a question of justice.'],
    steps: [{ type: 'ethics', module: 'm03', check: { quote: 'Count the total benefit: how many years of good-quality life would each choice add, how intense, how certain and for how many people?', answer: 'utilitarian', theories: ['utilitarian', 'kant', 'virtue'],
      why: { utilitarian: 'Yes: adding up the benefit, with Bentham\'s utility calculus, is utilitarian.', kant: 'A Kantian would ask about duties, dignity and rules you could make universal.', virtue: 'Virtue ethics would ask what a fair and wise person would do.' } } }],
    after: 'Wise answers ask for evidence before deciding. That\'s most of my job, if I\'m honest.' }
];
