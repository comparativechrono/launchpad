/* Module 12, Outbreak!, with the science communicator, at the Science Festival in the Guildhall, and at the spleen slide
   in the Teaching Laboratory on the Downing Site. */
export default [
  { id: 'm12-virus', guide: 'science-communicator', case: 'news', title: 'A new virus', strands: ['bio'], bp: 120,
    spec: [['aqa-bio', '3.2.4', 'Cell recognition, the immune system and vaccination'], ['ocr-bio', '4.1.1', 'Communicable diseases, vaccination and antibiotics']],
    brief: ['Tonight I\'m live on the news at ten. A new virus has been found in three towns, nobody knows yet how fast it spreads, and I have ninety seconds to explain what we know, what we do not know, and what people should do.', 'If I get it wrong in either direction, people get hurt. Help me get the basics straight.'],
    steps: [
      { q: 'm12-warm' },
      { type: 'lab', lab: 'm12:spike3d', text: '<p>Nobody has a structure for the new virus yet, so let\'s look at the one everyone knows: SARS-CoV-2, which causes COVID-19. Here the part of its spike protein that binds is holding on to ACE2, a protein on the surface of human cells. Both are real structures, from the Protein Data Bank.</p>', todo: ['m12-s1', 'm12-s2'] },
      { q: 'm12-memory' }, { q: 'm12-vaccine' }],
    after: 'Antibiotics don\'t touch viruses, and vaccines work by making memory cells. Two things I must not get wrong on air.' },

  { id: 'm12-model', guide: 'science-communicator', at: 'epi-screen', case: 'news', needs: ['m12-virus'], title: 'Modelling an epidemic', strands: ['maths', 'cs'], bp: 140,
    spec: [['maths', 'F7', 'Exponential growth'], ['maths', 'G6', 'Differential equations in context'], ['maths', 'I2', 'Iterative methods'], ['aqa-cs', '4.4.1.3', 'Abstraction'], ['ocr-cs', '2.1.1', 'Thinking abstractly']],
    brief: ['The modellers have sent me their graph. The key number is R₀: how many people each case infects when nobody is immune. Below one, an outbreak dies out; above one, it grows.'],
    steps: [{ q: 'm12-exp' }, { q: 'm12-hit' }, { q: 'm12-final-1' }],
    after: 'Doubling every three days means eight times as many cases in nine. That\'s why a few days\' delay matters so much.' },

  { id: 'm12-spleen', guide: 'science-communicator', at: 'tl-spleen', title: 'Inside the spleen', strands: ['bio', 'maths'], bp: 130,
    spec: [['aqa-bio', '3.2.4', 'Cell recognition, the immune system and vaccination'], ['aqa-bio', '3.2.1.3', 'Methods of studying cells: measuring with an optical microscope'], ['maths', 'OT2.5', 'Making reasoned estimates']],
    brief: ['Somebody always asks me where the immune response actually happens. The answer is lymphoid tissue: the lymph nodes, the tonsils, patches in the wall of the gut, and the spleen, which filters the blood. There\'s a slide of human spleen at station 7.',
      'Two kinds of tissue make up the spleen. The white pulp is packed with lymphocytes, around small arteries: here B cells and T cells meet antigens carried in the blood, and a B cell whose antibody fits divides again and again. The red pulp around it is full of blood, and there old and damaged red blood cells are taken out of circulation.'],
    steps: [
      { type: 'lab', lab: 'm12:spleen', text: '<p>Find the white pulp at low power, measure some patches of it, then compare the two kinds of tissue close up.</p>', todo: ['m12-sp-find', 'm12-sp-meas', 'm12-sp-40'] },
      { q: 'm12-sp-width' }, { q: 'm12-sp-stain' }, { q: 'm12-sp-sickle' }],
    after: 'A patch of white pulp less than half a millimetre across holds about a hundred thousand lymphocytes, each with its own receptor. When an infection comes along, the patches grow.' },

  { id: 'm12-graphs', guide: 'science-communicator', title: 'Graphs that tell the truth', strands: ['maths'], bp: 120,
    spec: [['maths', 'F7', 'Exponential growth'], ['ocr-cs', '1.5.2', 'Censorship and the internet']],
    brief: ['The same numbers can be made to look alarming or reassuring by choosing where the axis starts, whether it is logarithmic, and which dates are shown. I check every graph before it goes on screen.'],
    steps: [
      { q: 'm12-log' },
      { type: 'mcq', text: '<p>A newspaper\'s graph of daily cases starts its vertical axis at 9,000 instead of 0. Cases rose from 9,200 to 9,600. What does the graph make it look like?</p>', options: [
        { text: 'As if cases had roughly doubled, when they rose by about 4%', correct: true, why: 'Yes. Starting part-way up exaggerates the change. For counts that could sensibly be zero, the axis should usually start at zero, and it should always be clearly labelled.' },
        { text: 'Exactly what happened', why: 'The numbers are right, but the picture isn\'t: with the axis starting at 9,000, a small rise fills the whole height of the graph.' },
        { text: 'As if cases had fallen', why: 'The line still goes up. The problem is how steep it looks.' }] }],
    after: 'Honest graphs are part of telling the truth. Nobody remembers the numbers; they remember the shape.' },

  { id: 'm12-trees', guide: 'science-communicator', title: 'Genomes track the spread', strands: ['bio', 'cs'], bp: 120,
    spec: [['aqa-cs', '4.2.5', 'Trees'], ['aqa-bio', '3.7.3', 'Evolution and directional selection']],
    brief: ['Viruses change as they spread, a letter or two at a time. Sequencing their genomes shows which cases are closely linked. It doesn\'t tell you on its own who infected whom: for that you need dates and contacts too.'],
    steps: [{ q: 'm12-final-2' }, { q: 'm12-why-seq' }],
    after: 'Similar genomes link cases that may belong to the same outbreak. I\'ll say exactly that, and no more.' },

  { id: 'm12-superbugs', guide: 'science-communicator', title: 'Superbugs', strands: ['bio'], bp: 130,
    spec: [['aqa-bio', '3.4.4', 'Natural selection and antibiotic resistance'], ['ocr-bio', '4.2.2(h), (i)', 'Natural selection; evolution of resistance']],
    brief: ['Someone always asks about antibiotics. The virus doesn\'t care about them, but bacteria do, and the way resistance spreads is natural selection happening in front of us.'],
    steps: [{ q: 'm12-selection' }, { q: 'm12-course' }, { q: 'm12-final-3' }],
    after: 'The mutation comes first, by chance; the antibiotic selects for it. I\'ll get that across in one sentence.' },

  { id: 'm12-ethics', guide: 'science-communicator', case: 'news', needs: ['m12-model'], title: 'What should the scientist say?', strands: ['ethics'], bp: 110, kicker: 'Ethics, with the science communicator',
    spec: [['aqa-phil', '3.2.1', 'Utilitarianism: liberty, rights and the tyranny of the majority']],
    brief: ['Scientific advice early in an outbreak is uncertain, and it changes as evidence arrives. If you say too little, people are unprepared; if you speak too confidently, they stop trusting you when the advice changes.'],
    steps: [{ type: 'ethics', module: 'm12', check: { quote: 'Giving only the worst case, in order to frighten people into acting, uses the public as a means to an end, and it isn\'t honest.', answer: 'kant', theories: ['utilitarian', 'kant', 'virtue'],
      why: { kant: 'Yes: using people merely as a means, and the duty of truthfulness, are Kantian.', utilitarian: 'A utilitarian would weigh the lives saved now against trust lost later.', virtue: 'Virtue ethics would ask what an honest, courageous and wise expert would do.' } } }],
    after: 'Give the range, say what it depends on, and come back when you know more. That\'s what I\'ll do tonight.' }
];
