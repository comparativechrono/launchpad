/* Module 2, Copying DNA: PCR and gels, with the laboratory technician, in the Genomic Laboratory's PCR lab.
   The family in this module is invented. Their son has two copies of a 200-base-pair deletion; both parents carry
   one copy each; the new baby is being tested. (The course calls the son Leo; module 7 has a different Leo.) */
export default [
  { id: 'm2-replication', guide: 'laboratory-technician', title: 'How cells copy DNA', strands: ['bio', 'chem'], bp: 120,
    spec: [['aqa-bio', '3.1.5.2', 'DNA replication'], ['ocr-bio', '2.1.3(e)', 'Semi-conservative DNA replication']],
    brief: ['Before you copy DNA in a tube, it helps to know how a cell does it. In 1958 Meselson and Stahl grew bacteria on heavy nitrogen (<sup>15</sup>N), moved them to light nitrogen (<sup>14</sup>N), and spun their DNA to see how heavy it was after each generation.', 'Three hypotheses: conservative, semi-conservative and dispersive. Which survive?'],
    steps: [{ q: 'm2-ms1' }, { q: 'm2-ms2' }, { q: 'm2-final-1' }],
    after: 'Semi-conservative: each new double helix keeps one old strand and gets one new one. In PCR, heat does the helicase\'s job.' },

  { id: 'm2-pcr', guide: 'laboratory-technician', at: 'cycler', title: 'Set up the PCR', strands: ['bio', 'chem'], bp: 130,
    spec: [['aqa-bio', '3.8.4.1', 'The principles of PCR'], ['ocr-bio', '6.1.3(c), (d), (e)', 'DNA profiling, PCR and electrophoresis'], ['aqa-chem', '3.3.13.3', 'Enzymes as catalysts'], ['aqa-chem', '3.1.3.7', 'Hydrogen bonding']],
    brief: ['I set up PCRs most days. The tube holds the patient\'s DNA, two primers, the four DNA nucleotides, a heat-proof DNA polymerase and a buffer. The thermal cycler heats and cools it about 30 times.', 'Get the cycle in the right order, then tell me why it works.'],
    steps: [
      { type: 'order', text: '<p>Put one cycle of PCR in order, starting from the double-stranded DNA in the tube.</p>', items: [
        'Heat to 95 °C: the hydrogen bonds break and the two strands separate',
        'Cool to about 58 °C: the primers form hydrogen bonds with their complementary sequences',
        'Warm to about 72 °C: Taq polymerase adds nucleotides to the end of each primer',
        'Repeat, about 30 times: each cycle doubles the number of copies'],
        explain: 'Separate, bind, extend, repeat. Each cycle doubles the target, so 30 cycles turn one copy into about a billion.' },
      { q: 'm2-taq' }, { q: 'm2-anneal' }],
    after: 'Taq comes from a bacterium that lives in hot springs, which is why its polymerase survives 95 °C.' },

  { id: 'm2-doubling', guide: 'laboratory-technician', title: 'The maths of doubling', strands: ['maths', 'cs'], bp: 110,
    spec: [['maths', 'D5', 'Geometric sequences'], ['maths', 'F4, F6, F7', 'Laws of logarithms; logarithmic graphs; exponential growth'], ['aqa-cs', '4.1.1.2', 'Programming concepts: iteration']],
    brief: ['Every perfect cycle doubles the DNA, so after <i>n</i> cycles one copy becomes 2<sup><i>n</i></sup>. Our real-time machine also watches the copies build up, and records the cycle where they cross a threshold: the Ct.'],
    steps: [{ q: 'm2-ten' }, { q: 'm2-eff' }, { q: 'm2-ct' }],
    after: 'A small drop in efficiency makes a big difference after many cycles: exponential growth works both ways.' },

  { id: 'm2-gel', guide: 'laboratory-technician', at: 'imager', case: 'baby', title: 'Read the gel', strands: ['bio', 'chem', 'maths'], bp: 140,
    spec: [['aqa-bio', '3.8.4.3', 'Genetic fingerprinting and gel electrophoresis'], ['ocr-bio', '6.1.3(c), (d), (e)', 'DNA profiling, PCR and electrophoresis']],
    brief: ['The family\'s PCR has run on a gel. The normal allele gives a 500 base-pair piece and the deletion allele a 300 base-pair piece. The first lane is a ladder of known sizes; the last lane had water instead of DNA.'],
    steps: [
      { type: 'gel', text: '<p>The gel, photographed under blue light. DNA moved down the gel, away from the negative electrode.</p>',
        lanes: [{ label: 'Mother', bands: [500, 300] }, { label: 'Father', bands: [500, 300] }, { label: 'Son', bands: [300] }, { label: 'Baby', bands: [500, 300] }, { label: 'Water', bands: [] }],
        ask: { text: '<p>The new baby\'s lane has two bands, at 500 and 300 base pairs. What does this mean?</p>', options: [
          { text: 'The baby is a carrier, with one normal allele and one with the deletion', correct: true, why: 'Right. One normal allele (500) and one deletion allele (300): the baby is a carrier like the parents. A carrier of a recessive condition does not usually have it.' },
          { text: 'The baby has the condition', why: 'Their son has the condition, and he has only the 300 bp band: two copies of the deletion.' },
          { text: 'The baby has two normal alleles', why: 'A baby with two normal alleles would have only the 500 bp band.' },
          { text: 'The test has failed', why: 'The result is clear, and it matches what we expect from carrier parents.' }] } },
      { q: 'm2-water' }, { q: 'm2-final-3' }],
    after: 'A carrier, like both parents. That result goes back to the family\'s genetic counsellor, who will explain what it means for them.' },

  { id: 'm2-ethics', guide: 'laboratory-technician', title: 'Everyone on the database?', strands: ['ethics', 'cs'], bp: 100, kicker: 'Ethics, with the laboratory technician',
    spec: [['aqa-cs', '4.8.1', 'Moral, ethical, legal and cultural issues'], ['ocr-cs', '1.5.2', 'Moral and ethical issues: analysing personal information'], ['aqa-phil', '3.2.1', 'Utilitarianism: individual liberty and rights']],
    brief: ['The UK\'s National DNA Database was set up in 1995, the first in the world. It stores DNA profiles (a list of repeat numbers at several regions, not the whole genome). In 2008 the European Court of Human Rights ruled that keeping the DNA of innocent people indefinitely breached their right to a private life.'],
    steps: [{ q: 'm2-eth-cs' }, { type: 'ethics', module: 'm02', check: { quote: 'Keeping every citizen\'s DNA in case they commit a crime treats everyone as a suspect: a means to solving crimes, without their consent.', answer: 'kant', theories: ['utilitarian', 'kant', 'virtue'],
      why: { kant: 'Yes: treating people merely as a means, and asking whether the rule could be universal, is Kant.', utilitarian: 'A utilitarian would weigh crimes solved against harms, adding up well-being.', virtue: 'Virtue ethics would ask what a good and wise society would do.' } } }],
    after: 'Some people argue for a middle way: a database only of convicted offenders, with strict rules on who can search it.' }
];
