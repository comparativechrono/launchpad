/* Cases: stories that run across several places, so you see how the jobs fit together. Each case is a list of
   tasks done in order; finishing a case earns a bonus. The last case, "A diagnosis for Maya", follows one child
   from the clinic to an answer through the whole team, like the Launchpad Challenge on the website.
   Families here are invented, and are never drawn. */

/* The variants left in a child's genome after the automatic filters (module 10's trio lab: invented variants in
   real genes). Inheritance: dn new in the child, mat from the mother, pat from the father, hom two copies. */
const TRIO = [
  ['ARID1B', 'frameshift', 'dn', 1], ['VPS13B', 'missense', 'pat', 1], ['VPS13B', 'missense', 'mat', 1], ['TTN', 'missense', 'dn', 0], ['TTN', 'missense', 'mat', 0],
  ['MUC16', 'missense', 'pat', 0], ['OBSCN', 'missense', 'mat', 0], ['SCN1A', 'missense', 'pat', 1], ['NEB', 'missense', 'pat', 0], ['DYNC2H1', 'missense', 'mat', 0],
  ['CFTR', 'missense', 'mat', 0], ['BRCA2', 'missense', 'pat', 0], ['KMT2D', 'missense', 'mat', 1], ['SYNE1', 'nonsense', 'pat', 0], ['USH2A', 'missense', 'pat', 0],
  ['MYO7A', 'missense', 'mat', 0], ['ANKRD11', 'missense', 'pat', 1], ['FLG', 'nonsense', 'mat', 0], ['PKHD1', 'missense', 'pat', 0], ['ABCA4', 'missense', 'hom', 0],
  ['DMD', 'missense', 'mat', 0], ['MED13L', 'missense', 'mat', 1], ['CHD7', 'missense', 'pat', 1], ['LRP1B', 'missense', 'dn', 0], ['SPTA1', 'missense', 'mat', 0],
  ['FBN1', 'missense', 'pat', 0], ['HERC2', 'missense', 'pat', 0], ['PCDH15', 'missense', 'mat', 0], ['APOB', 'missense', 'pat', 0], ['LAMA2', 'splice site', 'mat', 0],
  ['DNAH5', 'missense', 'pat', 0], ['CDH23', 'missense', 'mat', 0], ['RYR1', 'missense', 'pat', 0], ['ADGRV1', 'missense', 'mat', 0], ['ZNF717', 'frameshift', 'pat', 0],
  ['MACF1', 'missense', 'mat', 0], ['FAT4', 'missense', 'pat', 0], ['HMCN1', 'missense', 'mat', 0], ['POLG', 'missense', 'pat', 1], ['NSD1', 'missense', 'mat', 1]
].map(([gene, csq, inh, panel]) => ({ gene, csq, inh, panel: !!panel }));

export const CASE_TASKS = [
  /* ---- The new baby ---- */
  { id: 'c1-clinic', guide: 'genetic-counsellor', case: 'baby', title: 'The family\'s question', strands: ['bio'], bp: 110,
    spec: [['aqa-bio', '3.8.4.2', 'Screening, genetic counselling'], ['aqa-bio', '3.8.4.3', 'Genetic fingerprinting and gel electrophoresis']],
    brief: ['A family is coming in this morning: Grace and Daniel Carter. Their son Theo has a rare inherited condition caused by a 200 base-pair deletion in one gene: he has two copies of it, and each parent carries one. They have a new baby, Isla, and they want to know whether she has inherited the condition.', 'The lab will test with PCR and a gel. Before the bloods go off, let\'s think about what we expect to see.'],
    steps: [{ q: 'm2-predict', text: '<p>The normal allele gives a 500 bp piece and the deletion allele a 300 bp piece. Which bands would you expect to see for one of the parents, who carries one copy of each?</p>' },
      { type: 'mcq', text: '<p>Isla is a few weeks old. Who decides whether she is tested?</p>', options: [
        { text: 'Her parents, once the counsellor has explained what the test can and can\'t tell them', correct: true, why: 'Yes. Parents consent for babies, as they do for vaccinations and the heel-prick test, and the counsellor\'s job is to make sure they understand what they are agreeing to.' },
        { text: 'The laboratory', why: 'The lab runs the test it is asked for; it does not decide who is tested.' },
        { text: 'Her GP, without asking the parents', why: 'Testing a baby needs the parents\' informed consent.' },
        { text: 'Nobody: every baby is tested for this automatically', why: 'Newborn screening covers a set list of conditions. A test for one family\'s variant is offered to that family.' }] }],
    after: 'The bloods are on their way to the lab. Well, they should be. Let me know when the result is back.' },

  { id: 'c1-labels', guide: 'laboratory-technician', at: 'samplebox', case: 'baby', kicker: 'On Mill Road, for the laboratory technician', title: 'The sample run', strands: ['bio'], bp: 110,
    spec: [['aqa-bio', '3.8.4.3', 'Genetic fingerprinting']],
    brief: ['The courier is stuck in the bike jam on Mill Road, with the Carters\' samples in a cool box. You can carry them the rest of the way, but the lab only tests a tube if its label matches the request form exactly.', '<b>The request form:</b> Grace Carter, born 12/03/1990 · Daniel Carter, born 05/11/1988 · Theo Carter, born 21/06/2019 · Isla Carter, born 02/10/2026. Barcodes LP-2611-01 to LP-2611-04.'],
    steps: [{ type: 'sort', text: '<p>Check each tube in the box against the form.</p>', bins: ['Matches the form', 'Doesn\'t match: don\'t test'], items: [
      { text: 'Grace Carter · 12/03/1990 · LP-2611-01', bin: 'Matches the form' },
      { text: 'Daniel Carter · 05/11/1988 · LP-2611-02', bin: 'Matches the form' },
      { text: 'Theo Carter · 21/06/2019 · LP-2611-03', bin: 'Matches the form' },
      { text: 'Isla Carter · 02/10/2026 · LP-2611-04', bin: 'Matches the form' },
      { text: 'Grace Carter · 12/03/1999 · LP-2611-01', bin: 'Doesn\'t match: don\'t test', why: 'The date of birth doesn\'t match the form.' },
      { text: 'Isla Carter · no date of birth · no barcode', bin: 'Doesn\'t match: don\'t test', why: 'A tube without a full label can\'t be traced.' }],
      explain: 'Two tubes go back with a note. It feels fussy, but a result from the wrong tube could mean the wrong diagnosis for a family.' },
      { type: 'mcq', text: '<p>Why does the lab refuse to test a tube whose label doesn\'t match the form, even when it\'s probably fine?</p>', options: [
        { text: 'Because a result from the wrong person could lead to a wrong answer for a family, and nobody would know', correct: true, why: 'Yes. A test result can only be trusted if every sample is labelled and tracked, from the needle to the report.' },
        { text: 'Because unlabelled blood goes off faster', why: 'The label doesn\'t change the blood. It changes whether anyone can be sure whose blood it is.' },
        { text: 'Because the machines can\'t read handwriting', why: 'The barcode is for the machines; the rule is about being certain whose sample it is.' }] }],
    after: 'Delivered to the lab, with two tubes flagged for a fresh sample. The PCR can go ahead on the rest.' },

  { id: 'c1-recessive', guide: 'genetic-counsellor', at: 'bateson-note', case: 'baby', kicker: 'At the Department of Genetics, for the genetic counsellor', title: 'Why Theo, and not his parents?', strands: ['bio'], bp: 120,
    spec: [['aqa-bio', '3.7.1', 'Inheritance: dominant and recessive alleles'], ['ocr-bio', '6.1.2(b)', 'Genetic diagrams']],
    brief: ['The gel is back. Grace and Daniel each have one copy of the deletion, and Theo has two. Before I see them again, I want to be able to explain why Theo has the condition and his parents don\'t.', 'The Department of Genetics has a case about the first person to work this out for a human condition, in 1902. Have a look at it for me.'],
    steps: [
      { type: 'mcq', text: '<p>Grace and Daniel each have one usual copy of the gene and one copy of the deletion, and neither has the condition. Theo has two copies of the deletion, and he has it. What does that tell you about the deletion?</p>', options: [
        { text: 'It is recessive: one working copy of the gene is enough, so only someone with two copies of the deletion has the condition', correct: true, why: 'Yes. The condition appears only when there is no working copy left.' },
        { text: 'It is dominant', why: 'Then Grace and Daniel, with one copy each, would have the condition too.' },
        { text: 'It is on the Y chromosome', why: 'Then only males could carry it, passed from father to son. Grace carries it too.' },
        { text: 'Theo has a new mutation that his parents don\'t have', why: 'The gel shows that both parents carry the deletion. Theo inherited one copy from each of them.' }] },
      { type: 'mcq', text: '<p>In 1902 the physician Archibald Garrod noticed that many children with alkaptonuria, a rare condition, had parents who were first cousins. William Bateson explained why in a report the same year. What was his explanation?</p>', options: [
        { text: 'Cousins share grandparents, so both may carry the same rare recessive allele, and their children are more likely to inherit two copies', correct: true, why: 'Yes. A rare recessive allele usually meets another copy of itself only when both parents inherited it from the same ancestor. Garrod went on to call conditions like this "inborn errors of metabolism".' },
        { text: 'Marrying a cousin causes new mutations', why: 'Being related doesn\'t cause mutations. It makes it more likely that both parents carry the same one.' },
        { text: 'Alkaptonuria is caught from relatives, like an infection', why: 'It is inherited, not infectious.' },
        { text: 'Alkaptonuria is dominant, and runs in families', why: 'A dominant condition would show in one of the parents too. The parents Garrod saw were usually unaffected.' }] }],
    after: 'Recessive, with one copy from each of them. Grace and Daniel aren\'t related: carrying a rare recessive allele is common, and usually nobody knows until a child has two copies.' },

  { id: 'c1-words', guide: 'genetic-counsellor', at: 'report-1902', case: 'baby', kicker: 'At Newnham College, for the genetic counsellor', title: 'The words for it', strands: ['bio'], bp: 120,
    spec: [['aqa-bio', '3.7.1', 'Inheritance: genotype, phenotype, alleles, homozygous and heterozygous'], ['aqa-bio', '3.4.1', 'DNA, genes and chromosomes']],
    brief: ['When I talk to the Carters I\'ll use the proper words, and then say what they mean in plain ones. Most of those words were first used in Cambridge, in a report by William Bateson and Edith Saunders of Newnham College.', 'The college library has a copy of the report. Check that I\'ve got the words right.'],
    steps: [
      { type: 'sort', text: '<p>Bateson and Saunders called a plant or animal with two different forms of a character a <b>heterozygote</b>, and one with two the same a <b>homozygote</b>. Sort the Carters, and one more child.</p>', bins: ['Heterozygous', 'Homozygous'], items: [
        { text: 'Grace: bands at 500 and 300 base pairs', bin: 'Heterozygous' },
        { text: 'Daniel: bands at 500 and 300 base pairs', bin: 'Heterozygous' },
        { text: 'Isla: bands at 500 and 300 base pairs', bin: 'Heterozygous', why: 'Two different alleles: a carrier, like her parents.' },
        { text: 'Theo: only the 300 bp band', bin: 'Homozygous', why: 'Two copies of the deletion.' },
        { text: 'A child with only the 500 bp band', bin: 'Homozygous', why: 'Two usual alleles: homozygous too, just for the other allele.' }],
        explain: 'Heterozygous means two different alleles; homozygous means two the same, whichever allele it is.' },
      { type: 'mcq', text: '<p>In the same report they called the forms themselves "allelomorphs". The word was soon shortened to "alleles". What is an allele?</p>', options: [
        { text: 'One of the different forms of a gene, found at the same place on a pair of chromosomes', correct: true, why: 'Yes. In the Carter family, Theo\'s gene comes in two forms: the usual allele and the deletion.' },
        { text: 'The place on a chromosome where a gene is found', why: 'That is the gene\'s locus. Alleles are the different versions that can sit there.' },
        { text: 'A gene that is always dominant', why: 'An allele can be dominant, recessive or codominant.' },
        { text: 'A pair of matching chromosomes', why: 'Those are homologous chromosomes. Each one carries one allele of each gene.' }] },
      { type: 'order', text: '<p>The words of genetics, in the order they were first used. Earliest at the top.</p>', items: [
        '"Allelomorph", in Bateson and Saunders\' report',
        '"Genetics", Bateson\'s name for the new science',
        '"Gene", from the Danish botanist Wilhelm Johannsen',
        '"Genome", for a complete set of chromosomes, from the German botanist Hans Winkler',
        '"Genomics", from the American geneticist Thomas Roderick'],
        explain: '<p>1902, 1905, 1909, 1920 and 1986.</p>' }],
    after: 'Heterozygous and homozygous: two words from 1902 that I use nearly every day. Then I explain them in plain English.' },

  { id: 'c1-cross', guide: 'genetic-counsellor', at: 'stocks-bed', case: 'baby', kicker: 'At the Botanic Garden, for the genetic counsellor', title: 'Saunders\' stocks', strands: ['bio', 'maths'], bp: 130,
    spec: [['aqa-bio', '3.7.1', 'Inheritance: monohybrid crosses and genetic diagrams'], ['ocr-bio', '6.1.2(b)', 'Genetic diagrams'], ['maths', 'M1', 'Independent events']],
    brief: ['Families often find a picture easier than words. Edith Saunders crossed stocks at the Botanic Garden for years, and some of her plants carried a hidden allele, just as Grace and Daniel do.', 'Work out one of her crosses the way Reginald Punnett drew them: in a square.'],
    steps: [
      { type: 'punnett', text: '<p>In stocks, hoary leaves (<b>H</b>), covered in fine hairs, are dominant to smooth, glabrous ones (<b>h</b>). Both parent plants are hoary, and each carries one <b>h</b>. Fill in the square.</p>', mum: ['H', 'h'], dad: ['H', 'h'], mumLabel: 'Seed parent', dadLabel: 'Pollen parent',
        meaning: { HH: 'hoary', Hh: 'hoary', hh: 'glabrous' }, doneText: 'Three hoary to one glabrous: only the hh seedlings, one in four, have smooth leaves.' },
      { type: 'num', text: '<p>Suppose 120 seeds from this cross are sown. About how many seedlings would you expect to have smooth, glabrous leaves?</p>', answer: '30', tol: '0', hint: 'One in four.', model: '120 × 1/4 = 30. A real count is close to 30 rather than exactly 30, because chance decides each seed.' },
      { type: 'mcq', text: '<p>Grace and Daniel are like the two hoary parent plants: each has one copy of a recessive allele. What is the chance that a child of theirs has two copies of the deletion, like Theo?</p>', options: [
        { text: '1 in 4 for every child, whatever has happened before', correct: true, why: 'Yes. Each child gets one allele from each parent, at random, and chance has no memory.' },
        { text: '1 in 2', why: '1 in 2 is the chance that a child is a carrier, like Grace and Daniel. Two copies of the deletion is 1 in 4.' },
        { text: 'Lower now, because Theo already has it', why: 'Each pregnancy is independent: the chance is 1 in 4 every time.' },
        { text: '1 in 4 for stocks, but different for people', why: 'The same rules work for stocks, sweet peas, fruit flies and people. Garrod and Bateson showed it for a human condition in 1902.' }] }],
    after: 'One in four, for every pregnancy. I\'ll draw this square for Grace and Daniel, with their own letters in it.' },

  { id: 'c1-result', guide: 'genetic-counsellor', case: 'baby', title: 'Telling the family', strands: ['bio', 'maths', 'ethics'], bp: 120,
    spec: [['aqa-bio', '3.7.1', 'Inheritance'], ['aqa-bio', '3.8.4.2', 'Genetic counselling'], ['maths', 'M1', 'Independent events']],
    brief: ['The lab has sent Isla\'s result: two bands, at 500 and 300 base pairs. Grace and Daniel are on their way in. Help me think about how to explain it.'],
    steps: [
      { type: 'mcq', text: '<p>Which is the best way to explain Isla\'s result to her parents?</p>', options: [
        { text: 'Isla is a carrier, like both of you. Carriers don\'t usually have the condition, but it could matter when she has children of her own, and she can talk about that with us when she\'s older.', correct: true, why: 'Yes: accurate, plain, and it leaves the future decisions to Isla.' },
        { text: 'Isla has a mild form of the condition.', why: 'One copy of a recessive variant doesn\'t usually cause the condition. Theo has two copies.' },
        { text: 'Isla is fine, so your next baby will be too.', why: 'Each pregnancy is independent: the chance is the same every time.' },
        { text: 'The test can\'t tell carriers apart from children who have the condition.', why: 'It can: two bands for a carrier, only the 300 bp band for two copies of the deletion.' }] },
      { type: 'num', text: '<p>If Grace and Daniel have another baby, what is the probability that the baby will have two copies of the deletion? Give a decimal.</p>', answer: '0.25', tol: '0.001', hint: 'Each parent passes on the deletion with probability 1/2, independently.', model: '1/2 × 1/2 = 1/4 = 0.25, for every pregnancy.' }],
    after: 'They were relieved, and they had good questions. That\'s the best kind of appointment.' },

  /* ---- An unusual haemoglobin ---- */
  { id: 'c2-counsel', guide: 'genetic-counsellor', case: 'sickle', title: 'What it means for the family', strands: ['bio', 'maths'], bp: 130,
    spec: [['aqa-bio', '3.7.1', 'Inheritance, including codominance'], ['aqa-bio', '3.4.4', 'Natural selection']],
    brief: ['The lab has found that the baby with the unusual haemoglobin has one sickle cell allele (HbS) and one usual allele (HbA). Both parents turn out to carry HbS too. They\'d like to know what that means for any more children.', 'A baby with two copies of HbS has sickle cell anaemia, the commonest form of sickle cell disease.'],
    steps: [
      { type: 'punnett', text: '<p>Both parents are carriers: <b>A</b> stands for HbA, and <b>S</b> for HbS. Fill in each child\'s genotype.</p>', mum: ['A', 'S'], dad: ['A', 'S'], mumLabel: 'Mother', dadLabel: 'Father', meaning: { AA: 'no HbS', AS: 'carrier', SS: 'sickle cell anaemia' }, doneText: 'One in four for two copies of HbS (SS), two in four carriers (AS), one in four with no HbS (AA).' },
      { type: 'mcq', text: '<p>The HbS allele is much more common in families whose ancestors lived where malaria was common. Why?</p>', options: [
        { text: 'Carriers are protected against severe malaria, so in those places they were more likely to survive and have children', correct: true, why: 'Yes: natural selection. Where malaria was common, the advantage to carriers outweighed the harm to the one child in four with two copies.' },
        { text: 'Malaria causes the mutation', why: 'Mutations are random. Malaria selects for the allele; it doesn\'t create it.' },
        { text: 'The allele is passed on more often by mothers', why: 'Both parents pass it on in the same way: it is on an autosome.' }] }],
    after: 'One in four, every pregnancy. And now they know there are treatments, including a new one made with CRISPR.' },

  { id: 'c2-model', guide: 'science-communicator', at: 'crew', case: 'sickle', kicker: 'At the Old Cavendish, for the science communicator', title: 'One pair on the big model', strands: ['bio', 'chem'], bp: 120,
    spec: [['aqa-bio', '3.1.5.1', 'Structure of DNA'], ['aqa-bio', '3.8.1', 'Gene mutations'], ['aqa-chem', '3.3.13.4', 'Hydrogen bonding between bases']],
    brief: ['For the festival\'s film about sickle cell disease we\'re filming at the Old Cavendish, by the big model of DNA, where the first model was built in 1953. I want to show the changed letter on the model itself, on both strands.', 'The crew are by the camera. Help them set up the right pairs.'],
    steps: [
      { type: 'strand', text: '<p>These are codons 6 to 8 of the sickle cell allele of the haemoglobin gene, on the coding strand. Build the other strand, base by base.</p>', template: 'CCTGTGGAG', doneText: 'Codons 6 to 8, both strands. The change is in the middle codon: GTG, where the usual allele has GAG.' },
      { type: 'mcq', text: '<p>In the usual allele, the middle base of codon 7 is an A, paired with a T on the other strand. In the sickle cell allele, what is the pair at that position?</p>', options: [
        { text: 'A T paired with an A: the pair has turned round, and it is still two hydrogen bonds and the same width', correct: true, why: 'Yes. Every pair is a purine (A or G) with a pyrimidine (T or C), so every rung of the ladder is the same width. The change can\'t be seen in the shape of the helix, only in the sequence.' },
        { text: 'A T with nothing opposite it', why: 'DNA is copied by pairing, so after the change has been copied the T has an A opposite it, in every cell.' },
        { text: 'A G paired with a C', why: 'An A to T change gives a T–A pair, not a G–C one.' },
        { text: 'A wider pair, so the helix bulges', why: 'T is a pyrimidine and A a purine, as before. The pair is the same width the other way round.' }] }],
    after: 'One rung of the ladder, turned round. On film you can see exactly what changed, and how little.' },

  { id: 'c2-onair', guide: 'science-communicator', case: 'sickle', title: 'Sickle cell in one sentence', strands: ['bio', 'ethics'], bp: 120,
    spec: [['aqa-bio', '3.8.1', 'Gene mutations and their effect on the polypeptide']],
    brief: ['The festival has a slot on sickle cell disease, and the new CRISPR treatment has been in the news. I need one clear sentence that a ten-year-old and a professor would both accept.'],
    steps: [
      { type: 'mcq', text: '<p>Which is the best one-sentence explanation of what causes sickle-shaped red blood cells?</p>', options: [
        { text: 'One changed letter in the haemoglobin gene swaps one amino acid, which makes haemoglobin molecules stick together into fibres and bend the cell', correct: true, why: 'Yes: accurate and plain. Gene, protein, cell, in one sentence.' },
        { text: 'A virus damages the red blood cells', why: 'Sickle cell is inherited. No virus is involved.' },
        { text: 'The blood cells are missing their DNA', why: 'Red blood cells have no nucleus anyway; the change is in the gene for haemoglobin, in every cell.' },
        { text: 'A whole gene is missing, so no haemoglobin is made', why: 'Haemoglobin is made; one of its amino acids is different.' }] },
      { type: 'mcq', text: '<p>A viewer asks: "Has CRISPR cured sickle cell?" What is the most honest answer?</p>', options: [
        { text: 'A CRISPR treatment has been approved for some patients and has worked very well for many of them, but it is complicated, expensive and not suitable for everyone', correct: true, why: 'Yes: hopeful, and honest about the limits. The patient\'s own blood stem cells are collected, edited and given back after strong chemotherapy, which is a long and demanding treatment.' },
        { text: 'Yes, sickle cell disease has been cured', why: 'That overstates it: the treatment suits some patients, not everyone, and it is not simple.' },
        { text: 'No, CRISPR has never been used in a patient', why: 'It has: Casgevy was approved in the UK in 2023.' }] }],
    after: 'Hope, with the caveats. That\'s my whole job in one answer.' },

  /* ---- Leo's chest infection ---- */
  { id: 'c3-design', guide: 'drug-discovery-scientist', case: 'leo', title: 'Designing for the channel', strands: ['chem', 'bio'], bp: 130,
    spec: [['aqa-chem', '3.3.13.3', 'Enzymes, inhibitor drugs and computer-aided drug design'], ['aqa-chem', '3.3.13.2', 'Proteins: tertiary structure']],
    brief: ['The clinical lecturer asked me to explain to the medical students how CFTR medicines were designed. Different variants break the channel in different ways, so different molecules are needed.'],
    steps: [
      { type: 'mcq', text: '<p>A variant makes CFTR misfold, so it is destroyed before it reaches the membrane. Which kind of medicine would you design?</p>', options: [
        { text: 'A corrector, which helps the protein fold so it reaches the membrane', correct: true, why: 'Yes. F508del, the commonest variant, needs a corrector (usually with a potentiator too).' },
        { text: 'A potentiator, which helps a channel in the membrane to open', why: 'A potentiator needs a channel already in the membrane. These are destroyed before they get there.' },
        { text: 'An antibiotic', why: 'Antibiotics treat the infections, not the channel.' }] },
      { type: 'mcq', text: '<p>Leo\'s two variants each create an early stop codon, so his cells make almost no CFTR protein. What kind of approach are researchers working on for people like him?</p>', options: [
        { text: 'Delivering a working copy of the gene, or of its mRNA, to the airway cells', correct: true, why: 'Yes. With no protein for a modulator to act on, the instructions themselves have to be replaced.' },
        { text: 'A stronger potentiator', why: 'A potentiator needs CFTR protein in the membrane, and Leo has almost none.' },
        { text: 'More salt in the diet', why: 'That doesn\'t touch the channel. Some people with cystic fibrosis do need extra salt, for a different reason.' }] }],
    after: 'Most of our molecules fail. The ones that worked for cystic fibrosis changed lives. And there\'s still Leo\'s kind to solve.' },

  { id: 'c3-cricket', guide: 'clinical-lecturer', at: 'drinks', case: 'leo', kicker: 'On Parker\'s Piece, for the clinical lecturer', title: 'Back at the crease', strands: ['bio', 'maths'], bp: 120,
    spec: [['aqa-bio', '3.2.3', 'Transport across cell membranes'], ['ocr-bio', '2.1.5', 'Biological membranes, diffusion and osmosis']],
    brief: ['Good news: Leo is out of hospital, and today he\'s playing cricket for his club on Parker\'s Piece. It\'s the hottest day of the year so far.', 'People with cystic fibrosis lose far more salt in their sweat than other people. His coach has set up a drinks table; would you check it with him?'],
    steps: [
      { type: 'mcq', text: '<p>Why does Leo lose more salt in his sweat than his teammates do?</p>', options: [
        { text: 'In the sweat duct, CFTR lets chloride back into the cells before the sweat reaches the skin, and sodium follows. Without working CFTR, the salt stays in the sweat.', correct: true, why: 'Yes. In the airways CFTR lets chloride out of the cells; in the sweat duct it lets chloride back in. One faulty channel explains both the sticky mucus and the salty sweat, which is why a sweat test is used to diagnose cystic fibrosis.' },
        { text: 'He sweats more than they do', why: 'It is how salty his sweat is that is different, not how much of it there is.' },
        { text: 'His kidneys put salt into his sweat', why: 'Sweat is made by sweat glands in the skin. The kidneys make urine.' },
        { text: 'His CFTR pumps too much salt into the sweat', why: 'His CFTR works too little, not too much: salt that should be taken back stays in the sweat.' }] },
      { type: 'num', text: '<p>In one study, sweat from people with cystic fibrosis had about 130 millimoles of sodium per litre, and sweat from people without it about 45. How many times as much sodium is that? Give your answer to one decimal place.</p>', answer: '2.9', tol: '0.1', hint: 'Divide one by the other.', model: '130 ÷ 45 = 2.89: nearly three times as much sodium in every litre of sweat.' },
      { type: 'mcq', text: '<p>What should Leo do on a hot afternoon of cricket?</p>', options: [
        { text: 'Drink plenty, and take extra salt, such as salty snacks or the salt supplements his CF team recommends', correct: true, why: 'Yes. Cystic fibrosis teams advise extra salt and fluids in hot weather and during exercise, because sweat takes so much salt with it.' },
        { text: 'Drink as much plain water as he can, and nothing else', why: 'He needs fluids, but water alone doesn\'t replace the salt, and drinking a great deal can dilute the sodium in his blood further.' },
        { text: 'Not play: people with cystic fibrosis shouldn\'t do sport', why: 'Exercise is good for people with cystic fibrosis: it helps to clear mucus from the lungs. The aim is to do it safely.' },
        { text: 'Take antibiotics before the match', why: 'Antibiotics treat infections. They don\'t replace salt.' }] }],
    after: 'Leo made 23 before he was caught on the boundary, and he finished the crisps. His coach has taped the list to the drinks table.' },

  /* ---- Live on the news ---- */
  { id: 'c4-tree', guide: 'bioinformatician', case: 'news', title: 'Do the ward cases link?', strands: ['bio', 'cs'], bp: 120,
    spec: [['aqa-cs', '4.2.5', 'Trees'], ['ocr-bio', '6.1.3(b)', 'Bioinformatics']],
    brief: ['The science communicator rang: two patients on the same ward have the new virus, and a reporter wants to know if one gave it to the other. We\'ve sequenced both viruses. The virus changes about twice a month.'],
    steps: [{ q: 'm12-tree-q' }],
    after: 'Fourteen differences: months apart. They caught it separately. That\'s worth knowing before anyone writes a headline.' },

  { id: 'c4-ward', guide: 'clinical-lecturer', case: 'news', title: 'Antibiotics and a virus', strands: ['bio'], bp: 110,
    spec: [['aqa-bio', '3.2.4', 'The immune system'], ['ocr-bio', '4.1.1', 'Communicable diseases, vaccination and antibiotics']],
    brief: ['The science communicator wants a doctor\'s view for tonight. Patients with the new virus keep asking us for antibiotics.'],
    steps: [{ type: 'mcq', text: '<p>A patient with the new virus asks for antibiotics. What should the doctor say?</p>', options: [
      { text: 'Antibiotics won\'t treat a virus; they are only used if a bacterial infection develops as well', correct: true, why: 'Yes. Antibiotics attack features of bacteria, which viruses don\'t have, and needless antibiotics help resistance spread.' },
      { text: 'A short course can\'t hurt, so take some just in case', why: 'Needless antibiotics do harm: side effects, and selection for resistant bacteria.' },
      { text: 'Only the strongest antibiotics work on viruses', why: 'No antibiotic works on a virus.' }] }],
    after: 'Clear, kind and firm. I\'ll say that on air if they ask me.' },

  { id: 'c4-script', guide: 'science-communicator', at: 'script', case: 'news', kicker: 'On the Cam, for the science communicator', title: 'Stuck on the Cam', strands: ['bio', 'ethics'], bp: 120,
    spec: [['ocr-bio', '4.1.1', 'Communicable diseases, vaccination and antibiotics'], ['aqa-bio', '3.2.4', 'The immune system']],
    brief: ['A reporter doing a piece on the virus for the evening news is stuck in the punt jam on the Backs, and wants to go out live from there. They\'ve sent me their script, and some of it is wrong.', 'You can reach them across the punts. Help them fix it before they go on air.'],
    steps: [
      { type: 'sort', text: '<p>Which lines can stay in the script?</p>', bins: ['Keep it in', 'Take it out'], items: [
        { text: 'Antibiotics won\'t treat it: they work on bacteria, not viruses.', bin: 'Keep it in' },
        { text: 'The two patients on the same ward gave it to each other.', bin: 'Take it out', why: 'Their viruses\' genomes are fourteen differences apart: months of change. They caught it separately.' },
        { text: 'Scientists have read the virus\'s genome, and are using it to track the spread.', bin: 'Keep it in' },
        { text: 'If nothing changes, cases could double every three days.', bin: 'Keep it in', why: 'That is what the modellers\' graph shows, and "could" says it is an estimate.' },
        { text: 'A vaccine will be ready next week.', bin: 'Take it out', why: 'Nobody has said so. Making and testing a vaccine takes far longer than a week.' },
        { text: 'Once you\'ve had it, you can never catch it again.', bin: 'Take it out', why: 'Nobody knows yet how long immunity to this virus lasts.' },
        { text: 'If you feel ill, stay at home and wash your hands often.', bin: 'Keep it in' }],
        explain: 'Keep what the evidence shows, say how sure you are, and leave out guesses dressed up as facts.' },
      { type: 'mcq', text: '<p>Which line should the reporter end on?</p>', options: [
        { text: '"That\'s what we know, what we don\'t know yet, and what you can do. We\'ll tell you more as the scientists find out."', correct: true, why: 'Yes: honest about the uncertainty, and useful. When the advice changes, people will still trust it.' },
        { text: '"There\'s nothing to worry about."', why: 'Nobody knows that yet. If it turns out to be wrong, people stop trusting what you say next.' },
        { text: '"This could be the worst outbreak in history."', why: 'There is no evidence for that. Frightening people without evidence is not honest either.' },
        { text: '"Scientists have no idea what is going on."', why: 'They know quite a lot already, and they know what they still need to find out.' }] }],
    after: 'They went out live from a punt, and got it right. By the time they\'d finished, the river was moving again.' },

  /* ---- A diagnosis for Maya: the final case ---- */
  { id: 'cap-referral', guide: 'consultant-geneticist', case: 'maya', title: 'Maya\'s referral', strands: ['bio', 'ethics'], bp: 130, kicker: 'A diagnosis for Maya · with the consultant clinical geneticist',
    spec: [['aqa-bio', '3.8.3', 'Using genome projects'], ['ocr-bio', '6.1.3(b)', 'Genome-wide comparisons']],
    brief: ['Maya is four. She was slow to sit, crawl and walk, says only a few words, and has some unusual features. Years of tests have all been normal. I\'d like to sequence her whole genome, and both her parents\'. This is a case for the whole team, and I\'d like you to follow it all the way through.'],
    steps: [{ q: 'm10-trio-why' }, { type: 'mcq', text: '<p>Maya is too young to consent. Before her genome is sequenced, what must happen?</p>', options: [
      { text: 'Her parents give informed consent, after we have explained what the test might find, including results nobody expected', correct: true, why: 'Yes. Consent includes explaining that a genome can reveal unexpected things, and what the family would want to be told.' },
      { text: 'Nothing: a doctor can order any test for a child', why: 'Tests need consent; for a child, from the people with parental responsibility.' },
      { text: 'Maya must wait until she is 18', why: 'Testing to diagnose a child\'s condition now is in her interests; it doesn\'t need to wait.' }] }],
    after: 'Her parents agreed. Bloods from all three of them are going to the lab today.' },

  { id: 'cap-sequence', guide: 'laboratory-manager', case: 'maya', title: 'Three genomes', strands: ['bio', 'maths'], bp: 130, kicker: 'A diagnosis for Maya · with the laboratory manager',
    spec: [['aqa-bio', '3.8.3', 'Sequencing methods are updated and automated'], ['aqa-cs', '4.11', 'Big Data']],
    brief: ['Maya\'s trio is on tonight\'s run. Each genome needs about 600 million reads of 150 bases, for about 30× depth.'],
    steps: [
      { type: 'num', text: '<p>How many reads will the run need for Maya and both her parents?</p>', answer: '1.8e9', tolpct: '1', placeholder: 'A number', hint: 'Three genomes, each 600 million reads.', model: '3 × 600 × 10⁶ = 1.8 × 10⁹ reads: one point eight billion.' },
      { type: 'mcq', text: '<p>At one position in Maya\'s genome, 14 of the 29 reads show a variant. What does that suggest?</p>', options: [
        { text: 'She is heterozygous: one of her two copies of the gene has the variant', correct: true, why: 'Yes. A true heterozygous variant shows up in about half the reads.' },
        { text: 'Both copies have the variant', why: 'Then nearly all the reads would show it.' },
        { text: 'It is a sequencing error', why: 'An error turns up in one or two reads, not in half of them.' }] }],
    after: 'Run finished overnight, all three genomes above 30×. Over to the bioinformatician.' },

  { id: 'cap-filter', guide: 'bioinformatician', case: 'maya', title: 'One change among millions', strands: ['cs', 'bio'], bp: 150, kicker: 'A diagnosis for Maya · with the bioinformatician',
    spec: [['aqa-cs', '4.1.1.5', 'Boolean operations'], ['ocr-cs', '1.4.3', 'Boolean algebra'], ['ocr-cs', '2.1.4', 'Thinking logically']],
    brief: ['Maya\'s genome differs from the reference at about 4.5 million places. My pipeline has thrown out poor-quality calls, common variants and changes that don\'t affect a protein, which leaves 40 in genes known to cause disease. Now we need a filter that keeps the real cause and very little else.'],
    steps: [{ type: 'filter', text: '<p>Tick the conditions for keeping a variant. A condition that neither parent has could come from a variant that is new in Maya, or from two variant copies, one from each carrier parent.</p>', rows: TRIO, cause: 'ARID1B',
      explain: 'A short list: a new frameshift in ARID1B, and two different variants in VPS13B, one from each parent. Next, the clinical scientist weighs the evidence.' }, { q: 'm10-bool' }],
    after: 'Two genes on the short list, from four and a half million variants. Off to the reporting office.' },

  { id: 'cap-classify', guide: 'clinical-scientist', case: 'maya', title: 'Weigh the evidence', strands: ['bio', 'maths'], bp: 150, kicker: 'A diagnosis for Maya · with the clinical scientist',
    spec: [['aqa-bio', '3.8.1', 'Gene mutations and their effect on the polypeptide'], ['maths', 'M2', 'Conditional probability']],
    brief: ['The ARID1B variant is a frameshift, new in Maya: neither parent has it. Loss of ARID1B is known to cause a condition called Coffin–Siris syndrome. Let\'s classify it the way UK labs do: each piece of evidence is worth points, and 10 or more is pathogenic.'],
    steps: [
      { type: 'multi', text: '<p>Which pieces of evidence apply to Maya\'s ARID1B variant? Choose all that apply.</p>', options: [
        { text: 'PVS1, very strong (8): it stops the gene working, in a gene where loss of function causes the condition', correct: true, why: 'A frameshift in ARID1B: yes.' },
        { text: 'PS2, strong (4): it is new in the patient, and both parents were tested', correct: true, why: 'De novo, with both parents sequenced: yes.' },
        { text: 'PM2, moderate (2): it is absent from large databases of healthy people', correct: true, why: 'It isn\'t found in population databases: yes.' },
        { text: 'PP4, supporting (1): the patient\'s features fit this gene very well', correct: true, why: 'Maya\'s features fit Coffin–Siris syndrome: yes.' },
        { text: 'PP1, supporting (1): in the family, it is passed down together with the condition', correct: false, why: 'It is new in Maya, so it hasn\'t been passed down.' },
        { text: 'BS2, benign strong (−4): it is seen in healthy adults', correct: false, why: 'It hasn\'t been seen in anyone else.' }] },
      { type: 'num', text: '<p>Add up the points for the evidence that applies.</p>', answer: '15', tol: '0', hint: '8 + 4 + 2 + 1.', model: '8 + 4 + 2 + 1 = 15 points: well over 10, so the variant is classified as pathogenic.' }],
    after: 'Pathogenic. I\'ll write the report, and take it to the team meeting.' },

  { id: 'cap-match', guide: 'consultant-geneticist', case: 'maya', title: 'Does it fit Maya?', strands: ['bio', 'maths'], bp: 130, kicker: 'A diagnosis for Maya · with the consultant clinical geneticist',
    spec: [['aqa-bio', '3.8.3', 'Using genome projects'], ['maths', 'M3', 'Modelling with probability']],
    brief: ['A variant can only explain a child\'s condition if the child looks like other children with that condition. Maya\'s features, in standard terms: global developmental delay; delayed speech and language development; coarse facial features; hypertrichosis (extra body hair); a hypoplastic (small) fifth fingernail.'],
    steps: [{ type: 'mcq', text: '<p>ARID1B causes Coffin–Siris syndrome, whose typical features include all five of Maya\'s. VPS13B causes Cohen syndrome, whose features include developmental delay, a small head, low neutrophils and eye problems. Which fits Maya better, and why?</p>', options: [
      { text: 'ARID1B: it matches all five features, including rare ones like the small fifth fingernail', correct: true, why: 'Yes. The rare, specific features are the strongest evidence; developmental delay alone fits hundreds of conditions.' },
      { text: 'VPS13B: two variants are better evidence than one', why: 'The number of variants doesn\'t decide it. Maya doesn\'t have the features of Cohen syndrome.' },
      { text: 'Both fit equally, because both cause developmental delay', why: 'Developmental delay is common in children referred for testing, so it says little. The rare features decide it.' }] }, { q: 'm10-dx' }],
    after: 'ARID1B fits. A diagnosis won\'t cure Maya, but it ends years of searching, and it tells us what to look out for.' },

  { id: 'cap-recur', guide: 'genetic-counsellor', case: 'maya', title: 'Another baby?', strands: ['bio', 'maths'], bp: 130, kicker: 'A diagnosis for Maya · with the genetic counsellor',
    spec: [['aqa-bio', '3.4.3', 'Genetic diversity from mutation and meiosis'], ['aqa-bio', '3.8.4.2', 'Genetic counselling']],
    brief: ['Maya\'s parents have one question above all: if they have another child, could it happen again?'],
    steps: [{ q: 'm10-recur' }],
    after: 'Low, but not zero. They wanted honesty more than comfort, and they got both.' },

  { id: 'cap-mdt', guide: 'consultant-geneticist', at: 'mdt-screen', case: 'maya', title: 'The team meeting', strands: ['bio', 'cs', 'ethics'], bp: 200, kicker: 'A diagnosis for Maya · the genomics meeting',
    spec: [['aqa-bio', '3.8.3', 'Using genome projects'], ['aqa-cs', '4.4.1.3', 'Abstraction']],
    brief: ['Everyone who worked on Maya\'s genome is in the room. Before we sign off the result, let\'s put the whole journey in order, from the first appointment to the family hearing the answer.'],
    steps: [{ type: 'order', text: '<p>Put Maya\'s journey in order.</p>', items: [
      'The consultant sees Maya and her parents, and they agree to genome sequencing',
      'Blood samples from Maya and both parents are labelled, tracked and sent to the lab',
      'The lab extracts the DNA and sequences the three genomes at about 30× depth',
      'The bioinformatics pipeline finds the variants and filters them to a short list',
      'The clinical scientist weighs the evidence and classifies the ARID1B variant as pathogenic',
      'The team meets and agrees that the variant explains Maya\'s condition',
      'The consultant and the genetic counsellor explain the result to Maya\'s family'],
      explain: 'A diagnosis takes a whole team: doctors, scientists, technicians, programmers and counsellors, each doing their part. Every one of them got there by a different route.' }],
    after: 'That\'s Maya\'s diagnosis, from four and a half million variants to one answer, and a family who can stop searching. You\'ve seen every part of it. Thank you.' }
];

export const CASES = [
  { id: 'baby', title: 'The new baby', colour: '#17803a', bonus: 150, steps: ['c1-clinic', 'c1-labels', 'm2-gel', 'c1-recessive', 'c1-words', 'c1-cross', 'c1-result'],
    blurb: 'A family wants to know whether their new baby has inherited her brother\'s condition. Take their question at Clinical Genetics, rescue the samples from a bike jam and read the gel in the PCR lab. Then follow the words and the square back to where they began, at the Department of Genetics, Newnham College and the Botanic Garden, and help explain the result.' },
  { id: 'sickle', title: 'An unusual haemoglobin', colour: '#c8102e', bonus: 150, steps: ['m5-result', 'm5-mutation', 'c2-counsel', 'm11-therapy', 'c2-model', 'c2-onair'],
    blurb: 'A baby\'s heel-prick test shows an unusual haemoglobin. Find the changed letter in the reporting office, work out what it means for the family, see how CRISPR is used to treat it, film the change on the big model at the Old Cavendish, and explain it at the festival.' },
  { id: 'leo', title: 'Leo\'s chest infection', colour: '#1f5fd1', bonus: 150, steps: ['m7-ward', 'm7-membrane', 'c3-design', 'm7-modulators', 'm7-ethics', 'c3-cricket'],
    blurb: 'Leo, who is 16, has cystic fibrosis and a chest infection. Follow his case from the ward round to the lab, to the company that designs the medicines and to the question of who pays for them, and then see him back playing cricket on Parker\'s Piece.' },
  { id: 'news', title: 'Live on the news', colour: '#e08a00', bonus: 150, steps: ['m12-virus', 'c4-tree', 'm12-model', 'c4-ward', 'c4-script', 'm12-ethics'],
    blurb: 'A new virus, and ninety seconds on the news. Help the science communicator get the facts straight: from the bioinformatician\'s genomes, the modellers\' graph and a doctor on the ward, to a reporter stuck in a punt jam on the Cam.' },
  { id: 'maya', title: 'A diagnosis for Maya', colour: '#6b46c1', bonus: 300, final: true, steps: ['cap-referral', 'cap-sequence', 'cap-filter', 'cap-classify', 'cap-match', 'cap-recur', 'cap-mdt'],
    blurb: 'The final case. Maya, who is four, has a condition nobody has been able to explain. Follow her genome through the whole team, from the clinic to the lab, the code, the evidence and the meeting where it all comes together.' }
];
export const caseById = Object.fromEntries(CASES.map((c) => [c.id, c]));
