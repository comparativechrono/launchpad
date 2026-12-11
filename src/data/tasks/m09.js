/* Module 9, Data, databases and genes, with the biocurator, at the data institute on the Genome Campus. */
export default [
  { id: 'm9-date', guide: 'biocurator', title: 'A gene that turned into a date', strands: ['cs'], bp: 100,
    spec: [['aqa-cs', '4.10.1–4.10.4', 'Entity relationship models, relational databases, normalisation and SQL'], ['ocr-cs', '1.3.2', 'Databases, normalisation and SQL']],
    brief: ['Here\'s a cautionary tale. In 2016, researchers in Melbourne checked the gene lists published alongside 3,597 scientific papers. In about one paper in five, a spreadsheet had quietly changed some of the gene names into dates.', 'SEPT2 became 2-Sep. MARCH1 became 1-Mar.'],
    steps: [{ q: 'm9-warm' }, { q: 'm9-id' }],
    after: 'In the end it was easier to rename the genes than to change the spreadsheets: SEPT2 is now SEPTIN2.' },

  { id: 'm9-clean', guide: 'biocurator', title: 'Cleaning data', strands: ['cs', 'maths'], bp: 110,
    spec: [['maths', 'L4', 'Cleaning data: missing data, errors and outliers'], ['aqa-cs', '4.10.1–4.10.4', 'Relational databases and normalisation']],
    brief: ['Most of my day is checking that records are really what they say they are. Mistakes creep in when data are typed, copied or stored in the wrong shape.'],
    steps: [{ q: 'm9-outlier' }, { q: 'm9-norm' }],
    after: 'Never change data silently. Check the source, fix it, and write down what you changed.' },

  { id: 'm9-keys', guide: 'biocurator', title: 'Tables, keys and relationships', strands: ['cs'], bp: 120,
    spec: [['aqa-cs', '4.10.1–4.10.4', 'Entity relationship models and relational databases'], ['ocr-cs', '1.3.2', 'Databases, normalisation and SQL']],
    brief: ['Our variants database has four tables: patients, samples, variants and findings. Each finding links one sample to one variant. Keys hold it all together.'],
    steps: [{ q: 'm9-pk' }, { q: 'm9-final-1' }],
    after: 'Store each fact once, and link to it. Then a correction in one place is a correction everywhere.' },

  { id: 'm9-sql', guide: 'biocurator', at: 'sqlws', title: 'Asking questions in SQL', strands: ['cs'], bp: 140,
    spec: [['aqa-cs', '4.10.4', 'Structured Query Language (SQL)'], ['ocr-cs', '1.3.2', 'Databases, normalisation and SQL'], ['aqa-cs', '4.8.1', 'Personal information']],
    brief: ['This console is connected to a training copy of the database. A doctor has asked for every variant we hold in the cystic fibrosis gene, CFTR.'],
    steps: [
      { q: 'm9-where' },
      { type: 'sql', text: '<p>Write a query that returns every column of every row in <code>variants</code> where the gene is CFTR.</p>', schema: ['variants', '  variant_id      TEXT  (primary key)', '  gene            TEXT', '  hgvs            TEXT', '  classification  TEXT'],
        checks: [{ re: 'select', msg: 'syntax error: a query starts with SELECT' }, { re: 'select\\s+\\*', msg: 'every column: use SELECT *' }, { re: 'from\\s+variants', msg: 'relation not found: read FROM variants' },
          { re: 'where', msg: 'that returns every variant in the table: add a WHERE clause' }, { re: "gene\\s*=\\s*'cftr'", msg: "column or value wrong: the condition is gene = 'CFTR', with the text in single quotes" }],
        result: { cols: ['variant_id', 'gene', 'hgvs', 'classification'], rows: [['V0012', 'CFTR', 'c.1521_1523del (F508del)', 'Pathogenic'], ['V0347', 'CFTR', 'c.1652G>A (G551D)', 'Pathogenic'], ['V0881', 'CFTR', 'c.2991G>C', 'Uncertain significance']] },
        model: "SELECT * FROM variants WHERE gene = 'CFTR';", explain: 'SELECT chooses the columns, FROM the table, and WHERE keeps only the rows that match. These three rows are invented for training, apart from F508del and G551D, which you met with the clinical lecturer.' },
      { q: 'm9-danger' }],
    after: 'Without a WHERE clause, an UPDATE changes every row. That\'s why we have backups, permissions and audit logs.' },

  { id: 'm9-ontology', guide: 'biocurator', title: 'Describing patients as data', strands: ['cs', 'bio'], bp: 120,
    spec: [['aqa-cs', '4.2.4, 4.2.5', 'Graphs; trees'], ['ocr-cs', '1.4.2(b)', 'Graphs and trees'], ['aqa-bio', '3.8.3', 'Using genome projects']],
    brief: ['Doctors describe a child\'s features in their own words. For a computer to compare children, we use the Human Phenotype Ontology: thousands of terms, each linked to more general terms above it.'],
    steps: [{ q: 'm9-dfs' }, { q: 'm9-final-3' }],
    after: 'Because the terms are linked, a search for "abnormality of the nervous system" finds a child with seizures, even if nobody typed those words.' },

  { id: 'm9-ethics', guide: 'biocurator', title: 'Who owns your genome?', strands: ['ethics', 'cs'], bp: 100, kicker: 'Ethics, with the biocurator',
    spec: [['ocr-cs', '1.5.1', 'Computing-related legislation: data protection'], ['aqa-phil', '3.2.1', 'Kantian ethics; utilitarianism']],
    brief: ['Under UK data protection law, genetic data are special category data: organisations may only use them under strict conditions. Unlike a password, your genome can\'t be changed, so once it has leaked it has leaked for good.'],
    steps: [{ type: 'ethics', module: 'm09', check: { quote: 'Ticking a box years ago, for a different purpose, is not real consent to having your genome sold to an insurer: customers would be treated merely as a means.', answer: 'kant', theories: ['kant', 'utilitarian', 'virtue'],
      why: { kant: 'Yes: informed, freely given consent and not treating people merely as a means are Kantian ideas.', utilitarian: 'A utilitarian would weigh the research good against the harm of leaks and lost trust.', virtue: 'Virtue ethics would ask what a trustworthy organisation would do.' } } }],
    after: 'The data are about real people, and their relatives. I never forget that.' }
];
