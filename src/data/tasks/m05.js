/* Module 5, When one letter changes, with the clinical scientist, in the Genomic Laboratory's reporting office.
   The beta-globin sequence is real (HBB); codon 7 (GAG, glutamic acid) becomes GTG (valine) in sickle cell. */
const HBB = 'ATGGTGCATCTGACTCCTGAGGAG';
const SICKLE = HBB.slice(0, 19) + 'T' + HBB.slice(20);

export default [
  { id: 'm5-result', guide: 'clinical-scientist', case: 'sickle', title: 'A result to interpret', strands: ['bio'], bp: 130,
    spec: [['aqa-bio', '3.4.2', 'DNA and protein synthesis'], ['ocr-bio', '2.1.3(f), (g)', 'The genetic code; transcription and translation'], ['aqa-cs', '4.2.7', 'Dictionaries (a codon table)']],
    brief: ['This morning a baby\'s heel-prick screening test showed an unusual haemoglobin, and the family\'s DNA has come to us. We have found a single changed letter in the gene for beta-globin, one of the proteins that make up haemoglobin.', 'Before we look at the change, let\'s go from gene to protein: transcribe the start of the gene, then translate it.'],
    steps: [
      { q: 'm5-warm' },
      { type: 'strand', rna: true, text: '<p>This is the template strand for the first three codons of beta-globin, written 3′ to 5′. Build the mRNA that RNA polymerase makes from it, 5′ to 3′. Remember: RNA has U where DNA has T.</p>', template: 'TACCACGTAGAC', doneText: 'The mRNA reads AUG GUG CAU CUG, 5′ to 3′.' },
      { type: 'codons', text: '<p>Now translate the mRNA you made, codon by codon. The first codon, AUG, is the start codon.</p>', mrna: 'AUGGUGCAUCUG', doneText: 'Methionine, valine, histidine, leucine: the first four amino acids of beta-globin.' }],
    after: 'Gene to protein. Now we can ask what one changed letter does.' },

  { id: 'm5-mutation', guide: 'clinical-scientist', at: 'report', case: 'sickle', needs: ['m5-result'], title: 'Spot the mutation', strands: ['bio', 'cs'], bp: 140,
    spec: [['aqa-bio', '3.8.1', 'Gene mutations and their effect on the polypeptide'], ['ocr-bio', '6.1.1(a)', 'Types of gene mutation and their effects'], ['ocr-cs', '1.4.3', 'Boolean logic']],
    brief: ['Here is the start of the baby\'s beta-globin gene next to the reference sequence. One letter is different.'],
    steps: [
      { type: 'tap', text: '<p>Find the changed base: tap it in the baby\'s sequence.</p>', ref: HBB, refLabel: 'Reference', seq: SICKLE, seqLabel: 'The baby', targets: [19], width: 1,
        countText: (f) => (f ? 'Found it.' : 'Compare the two sequences letter by letter.'), hitText: () => 'Yes: base 20 has changed from A to T, so codon 7 has changed from GAG to GTG.', missText: 'That one matches the reference. Keep comparing.' },
      { type: 'mcq', text: '<p>Codon 7 has changed from GAG to GTG. GAG codes for glutamic acid. What does GTG code for, and what kind of mutation is this?</p>', options: [
        { text: 'Valine: a missense substitution', correct: true, why: 'Yes. One base is substituted, and one amino acid changes: glutamic acid to valine. This is the sickle cell variant.' },
        { text: 'Glutamic acid: a silent substitution', why: 'GAA would be silent, because it also codes for glutamic acid. GTG codes for valine.' },
        { text: 'A stop codon: a nonsense substitution', why: 'The stop codons are TAA, TAG and TGA. GTG is not one of them.' },
        { text: 'A frameshift', why: 'No base is added or lost, so the reading frame is kept.' }] },
      { q: 'm5-silent-q' }, { q: 'm5-fs-q' }],
    after: 'One letter: A to T at base 20. In the notation on our reports that is c.20A>T, p.Glu7Val.' },

  { id: 'm5-protein', guide: 'clinical-scientist', at: 'hb3d', title: 'Proteins in 3D', strands: ['chem', 'bio'], bp: 130,
    spec: [['aqa-bio', '3.1.4.1', 'General properties of proteins'], ['ocr-bio', '2.1.2(m), (n)', 'Levels of protein structure; haemoglobin'], ['aqa-chem', '3.3.13.1, 3.3.13.2', 'Amino acids; proteins, hydrogen bonds and S–S bonds'], ['ocr-chem', '6.2.2', 'Amino acids, amides and chirality']],
    brief: ['Haemoglobin is four chains, two alpha and two beta, each folded round a haem group that carries oxygen. To see why one amino acid matters, look at where it sits.'],
    steps: [
      { type: 'lab', lab: 'm05:hb3d', text: '<p>This is real haemoglobin, from the Protein Data Bank, and next to it sickle haemoglobin, where glutamic acid 6 of each beta chain is valine. Drag to turn the molecule, and pinch or scroll to zoom.</p>',
        todo: ['m5-hb1', 'm5-hb2', 'm5-hb3', 'm5-hb4'] },
      { q: 'm5-quat' }, { q: 'm5-bonds' }, { q: 'm5-why-sticky' }],
    after: 'A charged R group on the surface, swapped for a nonpolar one. That is enough to make haemoglobin molecules stick together into fibres.' },

  { id: 'm5-evidence', guide: 'clinical-scientist', title: 'Does this variant cause disease?', strands: ['bio', 'maths'], bp: 130,
    spec: [['aqa-bio', '3.8.1', 'Gene mutations and their effect on the polypeptide'], ['maths', 'M1', 'Probability']],
    brief: ['Each piece of evidence about a variant has a strength, worth points: supporting 1, moderate 2, strong 4, very strong 8. Ten points or more is pathogenic; 6 to 9 likely pathogenic; 0 to 5 uncertain. Behind the points is Bayes\' theorem: each piece of evidence multiplies the odds.'],
    steps: [{ q: 'm5-hgvs' }, { q: 'm5-odds' }, { q: 'm5-final-3' }],
    after: 'A variant of uncertain significance is not a diagnosis, and not a reassurance either. We keep it under review.' },

  { id: 'm5-ethics', guide: 'clinical-scientist', title: 'An uncertain result', strands: ['ethics'], bp: 100, kicker: 'Ethics, with the clinical scientist',
    spec: [['aqa-phil', '3.2.2', 'Applied ethics: telling lies'], ['aqa-phil', '3.2.1', 'Kantian ethics']],
    brief: ['Many of the variants we find turn out to be of uncertain significance. Some families find an uncertain result reassuring, others find it frightening, and some misunderstand it as a diagnosis.'],
    steps: [{ type: 'ethics', module: 'm05', check: { quote: 'Saying the variant is probably harmless, when nobody knows, would be a lie, and a world where everyone lied when it suited them would make trust impossible.', answer: 'kant', theories: ['utilitarian', 'kant', 'virtue'],
      why: { kant: 'Yes: Kant held that lying is always wrong, because the rule could not be universal.', utilitarian: 'A utilitarian would judge a lie by its consequences.', virtue: 'Virtue ethics would ask what an honest and compassionate doctor would do.' } } }],
    after: 'Doctors put great weight on honesty, and also on how and when difficult information is shared.' }
];
