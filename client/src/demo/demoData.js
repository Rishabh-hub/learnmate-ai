// Sample content for demo mode only. It is never written to the database
// and never mixed with a student's real data.

export const DEMO_SUBJECT = 'Engineering Chemistry';
export const DEMO_TOPICS = ['Water Treatment', 'Corrosion', 'Polymers', 'Fuels'];

export const DEMO_NOTES = {
  topic: 'Water Treatment',
  summary:
    'Water treatment makes raw water suitable for drinking or for industrial use. A major concern is hardness, caused by dissolved calcium and magnesium salts. Hard water wastes soap and leaves scale inside boilers, so it is softened before use. Common softening methods are the lime-soda, zeolite and ion-exchange processes.',
  detailed: {
    concepts: [
      'Temporary hardness is caused by bicarbonates of calcium and magnesium and can be removed by boiling.',
      'Permanent hardness is caused by chlorides and sulphates of calcium and magnesium and needs chemical softening.',
      'Boiler feed water must be soft, because hardness leads to scale, sludge, priming, foaming and caustic embrittlement.',
    ],
    definitions: [
      { term: 'Hardness', meaning: 'The property of water that stops it from forming lather easily with soap, due to dissolved Ca and Mg salts.' },
      { term: 'Zeolite', meaning: 'A sodium aluminosilicate that exchanges its sodium ions for calcium and magnesium ions in hard water.' },
      { term: 'Scale', meaning: 'A hard, adherent deposit that forms inside boilers from salts such as calcium sulphate.' },
    ],
    examples: ['Boiling converts soluble calcium bicarbonate into insoluble calcium carbonate, which removes temporary hardness.'],
    formulas: ['Ca(HCO3)2 → CaCO3 + H2O + CO2 (boiling)', 'Na2Z + Ca2+ → CaZ + 2Na+ (zeolite softening; Z is the zeolite framework)'],
    importantPoints: [
      'Total hardness is the sum of temporary and permanent hardness.',
      'A zeolite bed is regenerated with a strong sodium chloride solution.',
      'Ion-exchange gives water of very low hardness, suitable for high-pressure boilers.',
    ],
  },
  quickRevision: [
    'Temporary hardness: bicarbonates, removed by boiling.',
    'Permanent hardness: chlorides and sulphates, needs softening.',
    'Zeolite swaps Na+ for Ca2+ and Mg2+.',
    'Hard boiler water causes scale and sludge.',
  ],
  importantQuestions: [
    'Distinguish between temporary and permanent hardness of water.',
    'Explain the zeolite process of water softening with reactions.',
    'Why is hard water unsuitable for use in boilers?',
  ],
};

export const DEMO_QUESTIONS = [
  {
    type: 'mcq',
    question: 'Which salts are responsible for temporary hardness of water?',
    options: ['Bicarbonates of calcium and magnesium', 'Chlorides of calcium and magnesium', 'Sulphates of calcium and magnesium', 'Nitrates of sodium and potassium'],
    correctIndex: 0,
    explanation: 'Calcium and magnesium bicarbonates cause temporary hardness, which boiling removes.',
    topic: 'Water Treatment',
    marks: 1,
  },
  {
    type: 'mcq',
    question: 'In the zeolite softening process, which ions in the zeolite are exchanged for calcium and magnesium?',
    options: ['Hydrogen ions', 'Sodium ions', 'Chloride ions', 'Hydroxide ions'],
    correctIndex: 1,
    explanation: 'Sodium zeolite swaps its Na+ ions for Ca2+ and Mg2+ from the hard water.',
    topic: 'Water Treatment',
    marks: 1,
  },
  {
    type: 'mcq',
    question: 'Rusting of iron needs which of the following?',
    options: ['Oxygen only', 'Moisture only', 'Both oxygen and moisture', 'Neither, it happens in a vacuum'],
    correctIndex: 2,
    explanation: 'Iron rusts when it is in contact with both oxygen and water.',
    topic: 'Corrosion',
    marks: 1,
  },
  {
    type: 'mcq',
    question: 'In sacrificial anodic protection of iron, the anode metal should be:',
    options: ['Less reactive than iron', 'Equally reactive as iron', 'More reactive than iron', 'Chemically inert'],
    correctIndex: 2,
    explanation: 'A more reactive metal such as zinc or magnesium corrodes first and protects the iron.',
    topic: 'Corrosion',
    marks: 1,
  },
  {
    type: 'mcq',
    question: 'In addition polymerisation, the monomers join:',
    options: ['With loss of a small molecule such as water', 'Without loss of any small molecule', 'Only in the presence of oxygen', 'Only in aqueous solutions'],
    correctIndex: 1,
    explanation: 'Addition polymerisation joins unsaturated monomers directly, as ethene does to form polyethylene.',
    topic: 'Polymers',
    marks: 1,
  },
  {
    type: 'mcq',
    question: 'The calorific value of a fuel is the:',
    options: ['Temperature at which it ignites', 'Heat released on complete combustion of a unit mass or volume', 'Amount of ash it leaves behind', 'Speed at which it burns'],
    correctIndex: 1,
    explanation: 'Calorific value measures the heat liberated when a unit quantity of fuel burns completely.',
    topic: 'Fuels',
    marks: 1,
  },
];

export const DEMO_CARDS = [
  { id: 'c1', topic: 'Water Treatment', front: 'What is temporary hardness?', back: 'Hardness caused by bicarbonates of calcium and magnesium. Boiling removes it.' },
  { id: 'c2', topic: 'Water Treatment', front: 'What is permanent hardness?', back: 'Hardness caused by chlorides and sulphates of calcium and magnesium. It needs chemical softening.' },
  { id: 'c3', topic: 'Corrosion', front: 'What two things does iron need to rust?', back: 'Oxygen and moisture.' },
  { id: 'c4', topic: 'Corrosion', front: 'How does a sacrificial anode protect iron?', back: 'A more reactive metal, such as zinc, corrodes in place of the iron.' },
  { id: 'c5', topic: 'Polymers', front: 'What is a monomer?', back: 'A small molecule that joins with others to form a polymer.' },
  { id: 'c6', topic: 'Polymers', front: 'What does addition polymerisation produce?', back: 'A polymer formed by joining unsaturated monomers with no by-product, such as polyethylene from ethene.' },
  { id: 'c7', topic: 'Fuels', front: 'Define calorific value.', back: 'The heat liberated on complete combustion of a unit mass or volume of fuel.' },
  { id: 'c8', topic: 'Fuels', front: 'What does a high octane number show?', back: 'A petrol that resists knocking in the engine.' },
].map((card) => ({ ...card, status: 'new' }));
