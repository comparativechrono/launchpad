/* The careers fair on Parker's Piece: the four routes into genomic medicine, from the "Next steps" page of the
   Launchpad website, and the guides who came by each one. */
export const ROUTES = {
  earn: { title: 'Earn while you learn', colour: 'bio', guides: ['laboratory-technician', 'laboratory-manager', 'science-communicator'],
    lines: ['Apprenticeships pay you a wage while you train and study, with no tuition fees.',
      'There are healthcare science assistant and associate apprenticeships (levels 2 and 4), degree apprenticeships in healthcare science (level 6), and laboratory scientist apprenticeships in industry.',
      'Requirements vary: good GCSEs in English, maths and science, then either A levels or a level 3 qualification such as a BTEC or a T Level in science.'] },
  nhs: { title: 'Degree, then NHS training', colour: 'chem', guides: ['clinical-scientist', 'bioinformatician', 'genetic-counsellor'],
    lines: ['A science degree, then a paid NHS scheme leading to registration as a clinical scientist.',
      'The Scientist Training Programme lasts three years and includes a funded master\'s degree. Its specialisms include genomics, clinical bioinformatics and genomic counselling.',
      'For bioinformatics, maths matters most, together with computer science, biology or chemistry.'] },
  med: { title: 'Medicine', colour: 'maths', guides: ['medical-student', 'clinical-lecturer', 'consultant-geneticist'],
    lines: ['Five years (or four after another degree), then the foundation years and specialty training.',
      'Clinical genetics, haematology, oncology, paediatrics and many others use genomics. Academic routes combine clinical work with research.',
      'Almost every medical school asks for chemistry, and nearly all want biology too. Your third subject can be anything, and most medical schools ask you to sit the UCAT.'] },
  res: { title: 'Research', colour: 'ethics', guides: ['phd-student', 'drug-discovery-scientist', 'biocurator'],
    lines: ['A degree, often a master\'s, then a funded PhD and research posts.',
      'Researchers work in universities, in research institutes and in companies. Research technician posts are another way in, straight after a degree or an apprenticeship.',
      'Most people didn\'t have it all planned at sixteen. If you choose subjects you enjoy and do well in them, you keep the most options open.'] }
};
