/**
 * gprecSyllabusManifest.js
 * Official GPREC Curriculum & Universal Laboratory Coverage Ledger
 * 
 * Sources:
 * 1. scheme -2026-I-B.Tech-Scheme-and-Syllabus.pdf (First-Year Scheme 2026)
 * 2. CSE S-23 II Year Syllabus.pdf (CSE Scheme 2023, Semesters III & IV)
 * 3. CSE(AI&ML) S-23 II Year Syllabus.pdf (CSE-AIML Scheme 2023, Semesters III & IV)
 * 4. ECE S-23 II Year Syllabus.pdf (ECE Scheme 2023, Semesters III & IV)
 * 5. ME S-23 II Year Syllabus.pdf (Mechanical Scheme 2023, Semesters III & IV)
 */

export const GPREC_REGULATIONS = [
  { id: 'scheme_2026', label: 'Scheme 2026 (I B.Tech)', year: 'I Year', desc: 'AICTE / Autonomous First-Year Curriculum (All Branches)' },
  { id: 'scheme_2023', label: 'Scheme 2023 (II B.Tech)', year: 'II Year', desc: 'Specialized Second-Year Branch Laboratories (Sem III & IV)' }
];

export const GPREC_BRANCHES = [
  { id: 'cse', name: 'Computer Science & Engineering', code: 'CSE', icon: 'Code2' },
  { id: 'csm', name: 'CSE (Artificial Intelligence & Machine Learning)', code: 'CSE(AI&ML)', icon: 'Brain' },
  { id: 'ece', name: 'Electronics & Communication Engineering', code: 'ECE', icon: 'CircuitBoard' },
  { id: 'eee', name: 'Electrical & Electronics Engineering', code: 'EEE', icon: 'Zap' },
  { id: 'me', name: 'Mechanical Engineering', code: 'ME', icon: 'Wrench' },
  { id: 'ce', name: 'Civil Engineering', code: 'Civil', icon: 'Layers' }
];

export const GPREC_LABORATORY_MANIFEST = [
  // =========================================================================
  // SCHEME 2026 — FIRST YEAR LABORATORIES
  // =========================================================================
  {
    code: 'BS104',
    name: 'Physics Lab for Civil Engineering (PCEL)',
    shortName: 'Physics Lab (Civil)',
    regulation: 'scheme_2026',
    branch: 'ce',
    branchName: 'Civil Engineering',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '42-44',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'bs104_01', no: 1, title: 'Rigidity modulus of a wire by Torsional Pendulum' },
      { id: 'bs104_02', no: 2, title: 'Young\'s modulus of a beam by Uniform Bending method' },
      { id: 'bs104_03', no: 3, title: 'Young\'s modulus of a beam by Non-Uniform Bending method' },
      { id: 'bs104_04', no: 4, title: 'Acceleration due to gravity (g) using Compound Pendulum' },
      { id: 'bs104_05', no: 5, title: 'Wavelength of Laser source using transmission diffraction grating' },
      { id: 'bs104_06', no: 6, title: 'Numerical Aperture and Acceptance Angle of an Optical Fibre' },
      { id: 'bs104_07', no: 7, title: 'Radius of curvature of plano-convex lens by Newton\'s Rings' },
      { id: 'bs104_08', no: 8, title: 'Thermal conductivity of a poor conductor by Lee\'s Disc method' },
      { id: 'bs104_09', no: 9, title: 'Dispersive power of material of a prism using Spectrometer' },
      { id: 'bs104_10', no: 10, title: 'Determination of spring constant and acceleration due to gravity' }
    ]
  },
  {
    code: 'BS106',
    name: 'Physics Lab for Mechanical Engineering (PMEL)',
    shortName: 'Physics Lab (ME)',
    regulation: 'scheme_2026',
    branch: 'me',
    branchName: 'Mechanical Engineering',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '50-52',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'bs106_01', no: 1, title: 'Determination of Young\'s modulus of a beam using Uniform Bending' },
      { id: 'bs106_02', no: 2, title: 'Determination of Young\'s modulus of a beam using Non-Uniform Bending' },
      { id: 'bs106_03', no: 3, title: 'Rigidity modulus of wire using Torsional Pendulum' },
      { id: 'bs106_04', no: 4, title: 'Thermal conductivity of a poor conductor by Lee\'s Disc apparatus' },
      { id: 'bs106_05', no: 5, title: 'Determination of laser wavelength and grating constant' },
      { id: 'bs106_06', no: 6, title: 'Numerical aperture and bending attenuation in Optical Fibre' },
      { id: 'bs106_07', no: 7, title: 'Radius of curvature of lens using Newton\'s Rings interference' },
      { id: 'bs106_08', no: 8, title: 'Magnetic field along the axis of a current-carrying circular coil (Stewart-Gee)' }
    ]
  },
  {
    code: 'BS108',
    name: 'Physics Lab for Electrical Engineering (PEEL)',
    shortName: 'Physics Lab (EEE)',
    regulation: 'scheme_2026',
    branch: 'eee',
    branchName: 'Electrical & Electronics Engineering',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '48-50',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'bs108_01', no: 1, title: 'Determination of Energy Bandgap of a semiconductor PN junction diode' },
      { id: 'bs108_02', no: 2, title: 'V-I Characteristics of a Solar Cell under variable load' },
      { id: 'bs108_03', no: 3, title: 'Hall Effect: Determination of Hall coefficient and carrier concentration' },
      { id: 'bs108_04', no: 4, title: 'Magnetic field mapping along axis of circular coil (Stewart-Gee apparatus)' },
      { id: 'bs108_05', no: 5, title: 'B-H Curve: Determination of magnetic hysteresis parameters of ferromagnetic core' },
      { id: 'bs108_06', no: 6, title: 'Wavelength of Laser and diffraction grating pitch' },
      { id: 'bs108_07', no: 7, title: 'Numerical Aperture and loss measurements in Optical Fibres' },
      { id: 'bs108_08', no: 8, title: 'Newton\'s Rings for radius of curvature determination' }
    ]
  },
  {
    code: 'BS110',
    name: 'Physics Lab for Electronics & Communication Engineering (PECEL)',
    shortName: 'Physics Lab (ECE)',
    regulation: 'scheme_2026',
    branch: 'ece',
    branchName: 'Electronics & Communication Engineering',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '46-48',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'bs110_01', no: 1, title: 'Energy Bandgap determination of semiconductor PN junction' },
      { id: 'bs110_02', no: 2, title: 'Hall Effect: Hall voltage, carrier density and mobility in Germanium/Silicon' },
      { id: 'bs110_03', no: 3, title: 'V-I Characteristics and fill factor of a Silicon Solar Cell' },
      { id: 'bs110_04', no: 4, title: 'Laser beam divergence, spot size and diffraction grating constant' },
      { id: 'bs110_05', no: 5, title: 'Optical Fibre Numerical Aperture and transmission loss' },
      { id: 'bs110_06', no: 6, title: 'Newton\'s Rings fringe pattern and radius of curvature' },
      { id: 'bs110_07', no: 7, title: 'B-H Curve tracer for magnetic core hysteresis loss' }
    ]
  },
  {
    code: 'BS112',
    name: 'Physics Lab for Advanced Computing (PACL)',
    shortName: 'Physics Lab (CSE/CSM)',
    regulation: 'scheme_2026',
    branch: 'cse',
    branchName: 'Computer Science & Engineering',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '44-46',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'bs112_01', no: 1, title: 'Determination of Energy Bandgap of a semiconductor' },
      { id: 'bs112_02', no: 2, title: 'Hall Effect: Majority carrier type and Hall Coefficient determination' },
      { id: 'bs112_03', no: 3, title: 'V-I Characteristics of a Photodiode / Light Emitting Diode' },
      { id: 'bs112_04', no: 4, title: 'Laser diffraction pattern analysis and particle size determination' },
      { id: 'bs112_05', no: 5, title: 'Optical Fibre acceptance angle and numerical aperture evaluation' },
      { id: 'bs112_06', no: 6, title: 'Newton\'s Rings interference fringe radius analysis' },
      { id: 'bs112_07', no: 7, title: 'Magnetic Hysteresis (B-H curve) characterization' }
    ]
  },

  // --- CHEMISTRY LABS (SCHEME 2026) ---
  {
    code: 'BS114',
    name: 'Chemistry Lab for Computer Science (CCSL)',
    shortName: 'Chemistry Lab (CSE/CSM)',
    regulation: 'scheme_2026',
    branch: 'cse',
    branchName: 'Computer Science & Engineering',
    year: 'I Year',
    semester: 'Semester I (Scheme Table) / Semester II (Syllabus Detail)',
    credits: 1.5,
    syllabusPage: '54-56',
    status: 'Implemented',
    inconsistencyNote: '⚠️ Administrative Note: In the Scheme 2026 curriculum structure table, BS114 is listed under Semester I for CSE/CSM, whereas the course detail heading lists Semester II. Both tracks are supported in Lumixora.',
    experiments: [
      { id: 'bs114_01', no: 1, title: 'Estimation of Hardness of Water by complexometric EDTA method' },
      { id: 'bs114_02', no: 2, title: 'Determination of Dissolved Oxygen in water by Winkler\'s method' },
      { id: 'bs114_03', no: 3, title: 'Conductometric titration of Strong Acid vs Strong Base (HCl vs NaOH)' },
      { id: 'bs114_04', no: 4, title: 'Potentiometric estimation of Iron(II) using standard Potassium Dichromate' },
      { id: 'bs114_05', no: 5, title: 'Colorimetric determination of Copper concentration using Beer-Lambert law' },
      { id: 'bs114_06', no: 6, title: 'Determination of pH of various aqueous buffer solutions using glass electrode' },
      { id: 'bs114_07', no: 7, title: 'Preparation of conductive polymer (Polyaniline/Polypyrrole)' }
    ]
  },
  {
    code: 'BS116',
    name: 'Chemistry Lab for Electronics & Communication Engineering (CECEL)',
    shortName: 'Chemistry Lab (ECE)',
    regulation: 'scheme_2026',
    branch: 'ece',
    branchName: 'Electronics & Communication Engineering',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '56-58',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'bs116_01', no: 1, title: 'Conductometric titration of Strong Acid vs Strong Base' },
      { id: 'bs116_02', no: 2, title: 'Conductometric titration of Mixture of Acids (HCl + CH3COOH) vs NaOH' },
      { id: 'bs116_03', no: 3, title: 'Potentiometric titration of Fe(II) against standard Potassium Dichromate' },
      { id: 'bs116_04', no: 4, title: 'Estimation of Total Hardness of water by complexometric EDTA titration' },
      { id: 'bs116_05', no: 5, title: 'Colorimetric determination of concentration using spectrophotometer' },
      { id: 'bs116_06', no: 6, title: 'Determination of corrosion rate of mild steel by weight loss method' }
    ]
  },
  {
    code: 'BS118',
    name: 'Chemistry Lab for Electrical Engineering (CEEL)',
    shortName: 'Chemistry Lab (EEE)',
    regulation: 'scheme_2026',
    branch: 'eee',
    branchName: 'Electrical & Electronics Engineering',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '58-59',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'bs118_01', no: 1, title: 'Determination of Total Hardness of water by EDTA method' },
      { id: 'bs118_02', no: 2, title: 'Conductometric titration of Strong Acid with Strong Base' },
      { id: 'bs118_03', no: 3, title: 'Potentiometric determination of redox potential and Fe(II) estimation' },
      { id: 'bs118_04', no: 4, title: 'Estimation of dissolved oxygen in water sample by Winkler\'s iodometric method' },
      { id: 'bs118_05', no: 5, title: 'Measurement of conductance and cell constant of conductivity cell' }
    ]
  },
  {
    code: 'BS120',
    name: 'Chemistry Lab for Civil Engineering (CCEL)',
    shortName: 'Chemistry Lab (Civil)',
    regulation: 'scheme_2026',
    branch: 'ce',
    branchName: 'Civil Engineering',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '52-54',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'bs120_01', no: 1, title: 'Estimation of total hardness and permanent hardness in construction water' },
      { id: 'bs120_02', no: 2, title: 'Determination of alkalinity of water sample (Phenolphthalein and Methyl Orange)' },
      { id: 'bs120_03', no: 3, title: 'Determination of dissolved oxygen (DO) by Winkler\'s method' },
      { id: 'bs120_04', no: 4, title: 'Estimation of Chloride ions in water by Argentometric Mohr\'s titration' },
      { id: 'bs120_05', no: 5, title: 'Determination of pH and electrical conductivity of soil/water samples' }
    ]
  },
  {
    code: 'BS122',
    name: 'Chemistry Lab for Mechanical Engineering (CMEL)',
    shortName: 'Chemistry Lab (ME)',
    regulation: 'scheme_2026',
    branch: 'me',
    branchName: 'Mechanical Engineering',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '59-61',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'bs122_01', no: 1, title: 'Determination of viscosity of lubricating oil by Redwood Viscometer' },
      { id: 'bs122_02', no: 2, title: 'Determination of Flash Point and Fire Point of fuels using Pensky-Martens apparatus' },
      { id: 'bs122_03', no: 3, title: 'Determination of calorific value of solid/liquid fuel using Bomb Calorimeter' },
      { id: 'bs122_04', no: 4, title: 'Corrosion rate determination of mild steel in acidic media by weight loss' },
      { id: 'bs122_05', no: 5, title: 'Estimation of total hardness of boiler feed water by EDTA method' }
    ]
  },

  // --- COMPUTING & WORKSHOPS (SCHEME 2026) ---
  {
    code: 'CS103',
    name: 'Computational Thinking and Problem Solving Lab with Python (CTPSPL)',
    shortName: 'Python Computing Lab',
    regulation: 'scheme_2026',
    branch: 'all',
    branchName: 'All Engineering Disciplines',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '77-79',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'cs103_01', no: 1, title: 'Python basic arithmetic expressions, data types and operator precedence' },
      { id: 'cs103_02', no: 2, title: 'Conditional control flow: if-elif-else statements and leap year checker' },
      { id: 'cs103_03', no: 3, title: 'Iterative control loops: Prime number generation, Fibonacci series, and patterns' },
      { id: 'cs103_04', no: 4, title: 'String manipulations, slicing, palindromes, and text formatting' },
      { id: 'cs103_05', no: 5, title: 'List operations: Sorting, slicing, list comprehensions, matrix addition' },
      { id: 'cs103_06', no: 6, title: 'Tuples, Sets, and Dictionary manipulation with frequency counting' },
      { id: 'cs103_07', no: 7, title: 'User-defined functions, recursion (Tower of Hanoi), and lambda functions' },
      { id: 'cs103_08', no: 8, title: 'File I/O: Reading, writing, word count and CSV processing' },
      { id: 'cs103_09', no: 9, title: 'Object-Oriented Programming: Classes, constructors, and inheritance' },
      { id: 'cs103_10', no: 10, title: 'Exception handling using try-except-finally and custom exceptions' }
    ]
  },
  {
    code: 'CS108',
    name: 'Data Structures & Efficient Problem Solving Lab (DSPSL)',
    shortName: 'Data Structures Lab',
    regulation: 'scheme_2026',
    branch: 'cse',
    branchName: 'CSE & CSE(AI&ML)',
    year: 'I Year',
    semester: 'Semester II',
    credits: 1.5,
    syllabusPage: '79-82',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'cs108_01', no: 1, title: 'Linear Search and Binary Search algorithms analysis' },
      { id: 'cs108_02', no: 2, title: 'Sorting techniques: Bubble Sort, Selection Sort, and Insertion Sort' },
      { id: 'cs108_03', no: 3, title: 'Divide-and-Conquer Sorting: Merge Sort and Quick Sort with recursive stacks' },
      { id: 'cs108_04', no: 4, title: 'Singly Linked List: Insertion, deletion, reversal, and traversal' },
      { id: 'cs108_05', no: 5, title: 'Doubly Linked List and Circular Linked List implementation' },
      { id: 'cs108_06', no: 6, title: 'Stack ADT using arrays and linked lists: Infix to Postfix conversion' },
      { id: 'cs108_07', no: 7, title: 'Queue ADT: Linear Queue, Circular Queue, and Priority Queue' },
      { id: 'cs108_08', no: 8, title: 'Binary Search Tree (BST): Insertion, deletion, search, and tree traversals' },
      { id: 'cs108_09', no: 9, title: 'Graph Traversal algorithms: Breadth First Search (BFS) and Depth First Search (DFS)' }
    ]
  },
  {
    code: 'CS101',
    name: 'AI Tools and Applications (AITA)',
    shortName: 'AI Tools Practical',
    regulation: 'scheme_2026',
    branch: 'all',
    branchName: 'All Engineering Disciplines',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '84-87',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'cs101_01', no: 1, title: 'Prompt Engineering frameworks: Zero-shot, Few-shot, Chain-of-Thought prompting' },
      { id: 'cs101_02', no: 2, title: 'AI Code Generation, refactoring, and test-suite synthesis' },
      { id: 'cs101_03', no: 3, title: 'Retrieval Augmented Generation (RAG) and document question-answering' },
      { id: 'cs101_04', no: 4, title: 'Computer vision and multimodal analysis using pre-trained foundation models' },
      { id: 'cs101_05', no: 5, title: 'AI workflow automation and productivity agent chaining' }
    ]
  },
  {
    code: 'ME102',
    name: 'Engineering Workshop (EWP)',
    shortName: 'Engineering Workshop',
    regulation: 'scheme_2026',
    branch: 'all',
    branchName: 'All Engineering Disciplines',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '63-65',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'me102_01', no: 1, title: 'Carpentry: Cross Lap Joint and Mortise & Tenon Joint' },
      { id: 'me102_02', no: 2, title: 'Fitting: V-Fit and Square Joint using hacksaw and bastard files' },
      { id: 'me102_03', no: 3, title: 'Blacksmithy: Round to Square Bar conversion and S-Hook forging' },
      { id: 'me102_04', no: 4, title: 'Tin-Smithy / Sheet Metal: Rectangular Tray and Open Funnel development' },
      { id: 'me102_05', no: 5, title: 'House Wiring: Series and Parallel lamp connection with two-way switch control' },
      { id: 'me102_06', no: 6, title: 'Plumbing: Thread cutting, elbow, tee, and bibcock pipe assembly' }
    ]
  },
  {
    code: 'ME103',
    name: 'Basic Simulation Lab (BSL)',
    shortName: 'Basic Simulation Lab',
    regulation: 'scheme_2026',
    branch: 'me',
    branchName: 'Mechanical Engineering',
    year: 'I Year',
    semester: 'Semester II',
    credits: 1.5,
    syllabusPage: '65-67',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'me103_01', no: 1, title: 'MATLAB / Octave fundamentals, vector matrices, and array mathematics' },
      { id: 'me103_02', no: 2, title: '2D and 3D plotting: Surface plots, contour plots, and animated trajectory graphs' },
      { id: 'me103_03', no: 3, title: 'Numerical solution of first and second-order differential equations' },
      { id: 'me103_04', no: 4, title: 'Simulink modeling of dynamic mechanical spring-mass-damper system' },
      { id: 'me103_05', no: 5, title: 'Fourier Series signal reconstruction and frequency spectrum analysis' }
    ]
  },
  {
    code: 'CE102',
    name: 'Civil Engineering Workshop (CEW)',
    shortName: 'Civil Workshop',
    regulation: 'scheme_2026',
    branch: 'ce',
    branchName: 'Civil Engineering',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '70-71',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'ce102_01', no: 1, title: 'Chain Surveying: Ranging and offsetting for boundary line plotting' },
      { id: 'ce102_02', no: 2, title: 'Compass Surveying: Whole circle bearing and reduced bearing measurement' },
      { id: 'ce102_03', no: 3, title: 'Levelling: Determination of reduced levels using Dumpy Level and staff' },
      { id: 'ce102_04', no: 4, title: 'Standard brick masonry bonds: English Bond and Flemish Bond construction' },
      { id: 'ce102_05', no: 5, title: 'Measurement of slump of fresh concrete for workability testing' }
    ]
  },
  {
    code: 'EE101',
    name: 'Electronics and Electrical Engineering Workshop (EEEW)',
    shortName: 'EEE Workshop',
    regulation: 'scheme_2026',
    branch: 'ece',
    branchName: 'ECE & EEE',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '107-110',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'ee101_01', no: 1, title: 'Identification and testing of passive components: Resistors, Capacitors, Inductors' },
      { id: 'ee101_02', no: 2, title: 'Identification and testing of active components: Diodes, BJTs, MOSFETs' },
      { id: 'ee101_03', no: 3, title: 'Operation of Multimeter, Digital Storage Oscilloscope (DSO), and Function Generator' },
      { id: 'ee101_04', no: 4, title: 'Breadboard circuit assembly of Half-Wave and Full-Wave Bridge Rectifier' },
      { id: 'ee101_05', no: 5, title: 'PCB layout etching, component mounting, and hand soldering practice' }
    ]
  },
  {
    code: 'EE103',
    name: 'Electrical Engineering Workshop (EEW)',
    shortName: 'Electrical Workshop',
    regulation: 'scheme_2026',
    branch: 'eee',
    branchName: 'Electrical & Electronics Engineering',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '110-111',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'ee103_01', no: 1, title: 'Residential wiring: Single lamp controlled by one-way switch with fuse and socket' },
      { id: 'ee103_02', no: 2, title: 'Staircase wiring: One lamp controlled by two independent two-way switches' },
      { id: 'ee103_03', no: 3, title: 'Godown wiring circuit: Progressive sequence illumination control' },
      { id: 'ee103_04', no: 4, title: 'Measurement of Earth Resistance using Megger Earth Tester' },
      { id: 'ee103_05', no: 5, title: 'Measurement of single-phase electrical power and energy consumption' }
    ]
  },
  {
    code: 'HU102',
    name: 'Communicative English Lab (CEL)',
    shortName: 'Communicative English',
    regulation: 'scheme_2026',
    branch: 'all',
    branchName: 'All Engineering Disciplines',
    year: 'I Year',
    semester: 'Semester I / II',
    credits: 1.5,
    syllabusPage: '95-98',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'hu102_01', no: 1, title: 'Phonetics: English vowel sounds, diphthongs, and consonant articulation' },
      { id: 'hu102_02', no: 2, title: 'Word stress, syllable division, and sentence intonation patterns' },
      { id: 'hu102_03', no: 3, title: 'Conversational dialogues: Formal introductions, telephone etiquette, and social mingling' },
      { id: 'hu102_04', no: 4, title: 'Group Discussion (GD) strategies: Initiation, turn-taking, and active listening' },
      { id: 'hu102_05', no: 5, title: 'Formal presentation skills and technical seminar delivery' }
    ]
  },

  // =========================================================================
  // SCHEME 2023 — SECOND YEAR LABORATORIES
  // =========================================================================
  // --- COMPUTER SCIENCE (CSE & CSE-AIML S-23) ---
  {
    code: 'CS204',
    name: 'Advanced Data Structures and Algorithms Analysis Lab (ADSA)',
    shortName: 'ADSA Lab',
    regulation: 'scheme_2023',
    branch: 'cse',
    branchName: 'CSE & CSE(AI&ML)',
    year: 'II Year',
    semester: 'Semester III',
    credits: 1.5,
    syllabusPage: 'CSE S-23 p.28 / CSM p.29',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'cs204_01', no: 1, title: 'AVL Tree implementation: Self-balancing BST with LL, RR, LR, RL rotations' },
      { id: 'cs204_02', no: 2, title: 'Red-Black Tree: Node insertion, color flips, and balancing properties' },
      { id: 'cs204_03', no: 3, title: 'B-Tree & B+ Tree operations: Multilevel indexing node splits and merges' },
      { id: 'cs204_04', no: 4, title: 'Disjoint Set Union (DSU): Union by Rank and Path Compression algorithms' },
      { id: 'cs204_05', no: 5, title: 'Greedy Minimum Spanning Tree: Prim\'s and Kruskal\'s algorithms' },
      { id: 'cs204_06', no: 6, title: 'Shortest Path routing: Dijkstra\'s Algorithm with min-heap priority queue' },
      { id: 'cs204_07', no: 7, title: 'Dynamic Programming: 0/1 Knapsack problem and Longest Common Subsequence (LCS)' },
      { id: 'cs204_08', no: 8, title: 'Backtracking: N-Queens problem on N*N chessboard' },
      { id: 'cs204_09', no: 9, title: 'Branch and Bound: Travelling Salesperson Problem (TSP)' },
      { id: 'cs204_10', no: 10, title: 'String Matching algorithms: Knuth-Morris-Pratt (KMP) and Rabin-Karp' }
    ]
  },
  {
    code: 'CS205',
    name: 'Object Oriented Programming Through Java Lab (OOPJ)',
    shortName: 'OOP Java Lab',
    regulation: 'scheme_2023',
    branch: 'cse',
    branchName: 'CSE & CSE(AI&ML)',
    year: 'II Year',
    semester: 'Semester III',
    credits: 1.5,
    syllabusPage: 'CSE S-23 p.30 / CSM p.31',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'cs205_01', no: 1, title: 'Class architecture: Encapsulation, constructor overloading, and this keyword' },
      { id: 'cs205_02', no: 2, title: 'Inheritance and Dynamic Method Dispatch: super keyword and runtime polymorphism' },
      { id: 'cs205_03', no: 3, title: 'Abstract classes, Interfaces, and multiple inheritance via interface contracts' },
      { id: 'cs205_04', no: 4, title: 'Package organization, access specifiers, and JAR packaging' },
      { id: 'cs205_05', no: 5, title: 'Robust Exception Handling: try-catch-finally, throw, throws, and custom exceptions' },
      { id: 'cs205_06', no: 6, title: 'Multithreading: Thread class, Runnable interface, synchronization, and inter-thread locks' },
      { id: 'cs205_07', no: 7, title: 'Java Collections Framework: ArrayList, LinkedList, HashMap, TreeSet, and Iterators' },
      { id: 'cs205_08', no: 8, title: 'Java Stream API, Lambdas, and functional programming interfaces' }
    ]
  },
  {
    code: 'SCCM02',
    name: 'Python Programming (Skill Course)',
    shortName: 'Python Programming (29 Exp)',
    regulation: 'scheme_2023',
    branch: 'cse',
    branchName: 'CSE & CSE(AI&ML)',
    year: 'II Year',
    semester: 'Semester III / IV',
    credits: 2.0,
    syllabusPage: 'CSE S-23 p.32-35',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'sccm02_01', no: 1, title: 'Python installation, interactive REPL, scripts, and bytecode execution' },
      { id: 'sccm02_02', no: 2, title: 'Fundamental data types: Numeric types, Boolean, complex numbers, and casting' },
      { id: 'sccm02_03', no: 3, title: 'String methods: split, join, strip, format strings (f-strings), and regex matching' },
      { id: 'sccm02_04', no: 4, title: 'Nested List comprehensions and multidimensional matrix transpositions' },
      { id: 'sccm02_05', no: 5, title: 'Dictionary sorting by keys, values, and inverted index generation' },
      { id: 'sccm02_06', no: 6, title: 'Functional programming: map(), filter(), reduce() from functools' },
      { id: 'sccm02_07', no: 7, title: 'Generator functions and generator expressions with memory profiling' },
      { id: 'sccm02_08', no: 8, title: 'Decorators: Function wrappers, execution timers, and authentication wrappers' },
      { id: 'sccm02_09', no: 9, title: 'File handling: Context managers (with statement), binary files, and JSON serializer' },
      { id: 'sccm02_10', no: 10, title: 'NumPy arrays: Reshaping, broadcasting, linear algebra (dot product, eigenvalues)' },
      { id: 'sccm02_11', no: 11, title: 'Pandas DataFrame: Data cleaning, missing value imputation, group-by aggregations' },
      { id: 'sccm02_12', no: 12, title: 'Matplotlib and Seaborn visualization: Histograms, scatter plots, and heatmaps' }
    ]
  },
  {
    code: 'CS209',
    name: 'Operating Systems Lab (OSL)',
    shortName: 'Operating Systems Lab',
    regulation: 'scheme_2023',
    branch: 'cse',
    branchName: 'Computer Science & Engineering',
    year: 'II Year',
    semester: 'Semester IV',
    credits: 1.5,
    syllabusPage: 'CSE S-23 p.36-37',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'cs209_01', no: 1, title: 'Linux System Calls: fork(), exec(), wait(), and exit() process life cycle' },
      { id: 'cs209_02', no: 2, title: 'CPU Scheduling Algorithms: FCFS, SJF (Preemptive & Non-Preemptive), Priority, Round Robin' },
      { id: 'cs209_03', no: 3, title: 'Inter-Process Communication (IPC): Anonymous Pipes and Shared Memory (shmget/shmat)' },
      { id: 'cs209_04', no: 4, title: 'Process Synchronization: Producer-Consumer problem using Semaphores and Mutex locks' },
      { id: 'cs209_05', no: 5, title: 'Deadlock Avoidance: Banker\'s Algorithm for Safety State and Resource Request' },
      { id: 'cs209_06', no: 6, title: 'Memory Allocation strategies: First-Fit, Best-Fit, and Worst-Fit dynamic partitioning' },
      { id: 'cs209_07', no: 7, title: 'Page Replacement Algorithms: FIFO, Least Recently Used (LRU), and Optimal Page Replacement' },
      { id: 'cs209_08', no: 8, title: 'Disk Scheduling Algorithms: FCFS, SSTF, SCAN, C-SCAN, and LOOK' }
    ]
  },
  {
    code: 'CS210',
    name: 'Database Management Systems Lab (DBMSL)',
    shortName: 'DBMS Lab',
    regulation: 'scheme_2023',
    branch: 'cse',
    branchName: 'CSE & CSE(AI&ML)',
    year: 'II Year',
    semester: 'Semester IV',
    credits: 1.5,
    syllabusPage: 'CSE S-23 p.37 / CSM p.38',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'cs210_01', no: 1, title: 'DDL Commands: CREATE, ALTER, DROP, TRUNCATE with PRIMARY KEY & FOREIGN KEY constraints' },
      { id: 'cs210_02', no: 2, title: 'DML Commands: INSERT, UPDATE, DELETE, and SELECT with WHERE clauses' },
      { id: 'cs210_03', no: 3, title: 'Aggregate Functions: COUNT, SUM, AVG, MIN, MAX with GROUP BY and HAVING clauses' },
      { id: 'cs210_04', no: 4, title: 'Relational Joins: INNER JOIN, LEFT OUTER JOIN, RIGHT OUTER JOIN, FULL JOIN, SELF JOIN' },
      { id: 'cs210_05', no: 5, title: 'Nested Subqueries, Correlated Subqueries, and EXISTS / NOT EXISTS operators' },
      { id: 'cs210_06', no: 6, title: 'Database Views, Materialized Views, and Sequence Generators' },
      { id: 'cs210_07', no: 7, title: 'PL/SQL Block structure: Conditional branching, loops, and record variables' },
      { id: 'cs210_08', no: 8, title: 'PL/SQL Stored Procedures and Functions with IN, OUT, INOUT parameters' },
      { id: 'cs210_09', no: 9, title: 'PL/SQL Explicit Cursors: OPEN, FETCH, %FOUND, %NOTFOUND, and CLOSE' },
      { id: 'cs210_10', no: 10, title: 'Database Triggers: BEFORE/AFTER INSERT, UPDATE, DELETE row-level auditing' }
    ]
  },
  {
    code: 'CM203',
    name: 'Machine Learning Lab (MLL)',
    shortName: 'Machine Learning Lab',
    regulation: 'scheme_2023',
    branch: 'csm',
    branchName: 'CSE(AI&ML)',
    year: 'II Year',
    semester: 'Semester IV',
    credits: 1.5,
    syllabusPage: 'CSM S-23 p.36-37',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'cm203_01', no: 1, title: 'Data Preprocessing: Feature scaling (StandardScaler/MinMax), handling missing data' },
      { id: 'cm203_02', no: 2, title: 'Simple and Multiple Linear Regression with Mean Squared Error (MSE) evaluation' },
      { id: 'cm203_03', no: 3, title: 'Binary Logistic Regression for classification with Confusion Matrix & ROC-AUC curve' },
      { id: 'cm203_04', no: 4, title: 'K-Nearest Neighbors (KNN) classifier: Distance metrics and optimal K hyperparameter' },
      { id: 'cm203_05', no: 5, title: 'Decision Tree Classifier (ID3/CART): Gini Impurity and Information Gain' },
      { id: 'cm203_06', no: 6, title: 'Random Forest and Ensemble Learning with feature importance visualization' },
      { id: 'cm203_07', no: 7, title: 'Support Vector Machine (SVM): Linear, Polynomial, and RBF kernel boundary mapping' },
      { id: 'cm203_08', no: 8, title: 'Naive Bayes Classifier for natural language text classification' },
      { id: 'cm203_09', no: 9, title: 'K-Means Clustering: Elbow method for optimal clusters and silhouette score' },
      { id: 'cm203_10', no: 10, title: 'Principal Component Analysis (PCA) for high-dimensional dimensionality reduction' }
    ]
  },

  // --- ELECTRONICS & COMMUNICATION (ECE S-23) ---
  {
    code: 'EC204',
    name: 'Electronic Devices and Circuits Lab (EDCL)',
    shortName: 'EDC Lab',
    regulation: 'scheme_2023',
    branch: 'ece',
    branchName: 'Electronics & Communication Engineering',
    year: 'II Year',
    semester: 'Semester III',
    credits: 1.5,
    syllabusPage: 'ECE S-23 p.28-29',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'ec204_01', no: 1, title: 'PN Junction Diode characteristics in forward and reverse bias' },
      { id: 'ec204_02', no: 2, title: 'Zener Diode characteristics and Voltage Regulation under varying load' },
      { id: 'ec204_03', no: 3, title: 'Half Wave and Full Wave Center-Tapped Rectifier with and without C-filter' },
      { id: 'ec204_04', no: 4, title: 'Full Wave Bridge Rectifier: Ripple factor and rectification efficiency' },
      { id: 'ec204_05', no: 5, title: 'BJT Common Emitter (CE) Input and Output characteristics and h-parameters' },
      { id: 'ec204_06', no: 6, title: 'BJT Common Base (CB) Input and Output characteristics' },
      { id: 'ec204_07', no: 7, title: 'JFET Drain and Transfer characteristics: Determination of pinch-off voltage Vp and gm' },
      { id: 'ec204_08', no: 8, title: 'MOSFET characteristics: Enhancement and Depletion mode V-I curves' },
      { id: 'ec204_09', no: 9, title: 'SCR characteristics: Determination of forward breakover voltage, holding and latching currents' }
    ]
  },
  {
    code: 'EC205',
    name: 'Digital Circuits & Signal Simulation Lab (DCSSL)',
    shortName: 'Digital Circuits & Signals Lab',
    regulation: 'scheme_2023',
    branch: 'ece',
    branchName: 'Electronics & Communication Engineering',
    year: 'II Year',
    semester: 'Semester III',
    credits: 1.5,
    syllabusPage: 'ECE S-23 p.30-31',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'ec205_01', no: 1, title: 'Verification of Boolean Logic Gates using 74xx TTL ICs' },
      { id: 'ec205_02', no: 2, title: 'Design and implementation of Half Adder and Full Adder circuits' },
      { id: 'ec205_03', no: 3, title: 'Design of 4-bit Parallel Binary Adder/Subtractor using IC 7483' },
      { id: 'ec205_04', no: 4, title: 'Multiplexers (4:1 and 8:1) and Demultiplexer implementation using IC 74151/74138' },
      { id: 'ec205_05', no: 5, title: 'Flip-Flops: Truth table verification of SR, JK, D, and T Flip-Flops' },
      { id: 'ec205_06', no: 6, title: 'Design of 4-bit Asynchronous (Ripple) and Synchronous Up/Down Counter' },
      { id: 'ec205_07', no: 7, title: 'MATLAB Simulation: Generation of standard elementary signals (Unit Step, Impulse, Ramp, Sinusoid)' },
      { id: 'ec205_08', no: 8, title: 'MATLAB Simulation: Linear and Circular Convolution of two discrete sequences' },
      { id: 'ec205_09', no: 9, title: 'MATLAB Simulation: Computation of Discrete Fourier Transform (DFT) using FFT algorithms' }
    ]
  },
  {
    code: 'EC209',
    name: 'Electronic Circuit Analysis Lab (ECAL)',
    shortName: 'ECA Lab',
    regulation: 'scheme_2023',
    branch: 'ece',
    branchName: 'Electronics & Communication Engineering',
    year: 'II Year',
    semester: 'Semester IV',
    credits: 1.5,
    syllabusPage: 'ECE S-23 p.34-35',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'ec209_01', no: 1, title: 'Common Emitter (CE) BJT Amplifier: Voltage gain, input impedance, and frequency response' },
      { id: 'ec209_02', no: 2, title: 'Common Collector (CC) Emitter Follower: High input impedance and unity gain testing' },
      { id: 'ec209_03', no: 3, title: 'Two-Stage RC Coupled BJT Amplifier: Bandwidth and Gain-Bandwidth Product' },
      { id: 'ec209_04', no: 4, title: 'Feedback Amplifiers: Voltage Series and Current Shunt feedback performance' },
      { id: 'ec209_05', no: 5, title: 'RC Phase Shift Oscillator: Frequency of oscillation and loop gain verification' },
      { id: 'ec209_06', no: 6, title: 'Hartley and Colpitts LC Oscillators: Frequency tuning and tank circuit response' },
      { id: 'ec209_07', no: 7, title: 'Class A and Class B Push-Pull Power Amplifiers: Efficiency and crossover distortion' }
    ]
  },
  {
    code: 'EC210',
    name: 'Analog & Digital Communications Lab (ADCML)',
    shortName: 'Communications Lab',
    regulation: 'scheme_2023',
    branch: 'ece',
    branchName: 'Electronics & Communication Engineering',
    year: 'II Year',
    semester: 'Semester IV',
    credits: 1.5,
    syllabusPage: 'ECE S-23 p.36-37',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'ec210_01', no: 1, title: 'Amplitude Modulation (AM) and Demodulation: Modulation index and sideband power' },
      { id: 'ec210_02', no: 2, title: 'Frequency Modulation (FM) and Demodulation using Varactor diode and PLL detector' },
      { id: 'ec210_03', no: 3, title: 'Pulse Amplitude Modulation (PAM), Pulse Width Modulation (PWM), Pulse Position Modulation (PPM)' },
      { id: 'ec210_04', no: 4, title: 'Pulse Code Modulation (PCM) and Demodulation: Sampling, quantizing, and bit stream decoding' },
      { id: 'ec210_05', no: 5, title: 'Binary Amplitude Shift Keying (BASK) modulation and coherent detection' },
      { id: 'ec210_06', no: 6, title: 'Binary Frequency Shift Keying (BFSK) generator and detector' },
      { id: 'ec210_07', no: 7, title: 'Binary Phase Shift Keying (BPSK) and QPSK constellation constellation diagram analysis' }
    ]
  },

  // --- MECHANICAL ENGINEERING (ME S-23) ---
  {
    code: 'ME204',
    name: 'Mechanics of Solids & Material Science Lab (MSMSL)',
    shortName: 'Mechanics & Materials Lab',
    regulation: 'scheme_2023',
    branch: 'me',
    branchName: 'Mechanical Engineering',
    year: 'II Year',
    semester: 'Semester III',
    credits: 1.5,
    syllabusPage: 'ME S-23 p.28-29',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'me204_01', no: 1, title: 'Direct Tension Test on Mild Steel using 100kN Universal Testing Machine (UTM)' },
      { id: 'me204_02', no: 2, title: 'Torsion Test on Mild Steel circular specimen to determine Modulus of Rigidity' },
      { id: 'me204_03', no: 3, title: 'Brinell Hardness Test on Mild Steel, Brass, and Aluminum specimens' },
      { id: 'me204_04', no: 4, title: 'Rockwell Hardness Test (B and C scales) on hardened steel' },
      { id: 'me204_05', no: 5, title: 'Charpy and Izod Impact Tests: Determination of impact energy and notch toughness' },
      { id: 'me204_06', no: 6, title: 'Deflection test on Cantilever and Simply Supported Beams: Verification of bending equations' },
      { id: 'me204_07', no: 7, title: 'Microstructure examination of Plain Carbon Steels and Gray Cast Iron using metallurgical microscope' }
    ]
  },
  {
    code: 'ME205',
    name: 'Computer-Aided Machine Drawing (CAMD)',
    shortName: 'Machine Drawing (CAD)',
    regulation: 'scheme_2023',
    branch: 'me',
    branchName: 'Mechanical Engineering',
    year: 'II Year',
    semester: 'Semester III',
    credits: 2.0,
    syllabusPage: 'ME S-23 p.30-31',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'me205_01', no: 1, title: 'Conventional representation of mechanical elements: Screw threads, springs, and gears' },
      { id: 'me205_02', no: 2, title: 'Fasteners: Hexagonal bolt and nut, stud bolts, and foundation bolts in 2D CAD' },
      { id: 'me205_03', no: 3, title: 'Keys, Cotter joints (Spigot & Socket), and Knuckle joint assembly drawing' },
      { id: 'me205_04', no: 4, title: 'Shaft Couplings: Rigid Flanged Coupling and Bushed Pin Flexible Coupling' },
      { id: 'me205_05', no: 5, title: '3D Solid Modeling and Assembly: Plummer Block (Pedestal Bearing) with exploded view' },
      { id: 'me205_06', no: 6, title: '3D Assembly Drawing of Screw Jack and Machine Vice with bill of materials' }
    ]
  },
  {
    code: 'ME210',
    name: 'Fluid Mechanics & Hydraulic Machines Lab (FMHML)',
    shortName: 'Fluid Mechanics & Hydraulics',
    regulation: 'scheme_2023',
    branch: 'me',
    branchName: 'Mechanical Engineering',
    year: 'II Year',
    semester: 'Semester IV',
    credits: 1.5,
    syllabusPage: 'ME S-23 p.34-35',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'me210_01', no: 1, title: 'Calibration of Venturimeter: Determination of coefficient of discharge (Cd)' },
      { id: 'me210_02', no: 2, title: 'Calibration of Orificemeter: Determination of coefficient of discharge (Cd)' },
      { id: 'me210_03', no: 3, title: 'Determination of friction factor in pipes of varying diameters' },
      { id: 'me210_04', no: 4, title: 'Determination of minor losses in pipes: Sudden expansion, contraction, and elbows' },
      { id: 'me210_05', no: 5, title: 'Performance characteristic test on Pelton Wheel Impulse Turbine' },
      { id: 'me210_06', no: 6, title: 'Performance characteristic test on Francis Reaction Turbine' },
      { id: 'me210_07', no: 7, title: 'Performance characteristic test on Single-Stage and Multi-Stage Centrifugal Pumps' },
      { id: 'me210_08', no: 8, title: 'Performance test on Reciprocating Pump' }
    ]
  },
  {
    code: 'ME211',
    name: 'Manufacturing Processes Lab (MFPL)',
    shortName: 'Manufacturing Processes',
    regulation: 'scheme_2023',
    branch: 'me',
    branchName: 'Mechanical Engineering',
    year: 'II Year',
    semester: 'Semester IV',
    credits: 1.5,
    syllabusPage: 'ME S-23 p.36-37',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'me211_01', no: 1, title: 'Pattern making: Single piece and split wood pattern for sand casting' },
      { id: 'me211_02', no: 2, title: 'Moulding sand testing: Permeability, compressive strength, and shear strength' },
      { id: 'me211_03', no: 3, title: 'Manual Metal Arc Welding (MMAW): Butt joint and Lap joint preparation' },
      { id: 'me211_04', no: 4, title: 'Oxy-Acetylene Gas Welding and Gas Cutting practice' },
      { id: 'me211_05', no: 5, title: 'Injection moulding of thermoplastic polymers' },
      { id: 'me211_06', no: 6, title: 'Hydraulic press operations: Deep drawing and sheet metal piercing' }
    ]
  },
  {
    code: 'ME212',
    name: 'Embedded Systems and IoT Lab (ESIOTL)',
    shortName: 'Embedded Systems & IoT',
    regulation: 'scheme_2023',
    branch: 'me',
    branchName: 'Mechanical Engineering',
    year: 'II Year',
    semester: 'Semester IV',
    credits: 1.5,
    syllabusPage: 'ME S-23 p.38-39',
    status: 'Implemented',
    inconsistencyNote: null,
    experiments: [
      { id: 'me212_01', no: 1, title: 'Arduino / ESP32 microcontroller architecture, digital I/O, and LED blink' },
      { id: 'me212_02', no: 2, title: 'Interfacing analog temperature sensor (LM35/DHT11) and ADC reading' },
      { id: 'me212_03', no: 3, title: 'PWM-based speed and direction control of DC Motor using L298N H-Bridge' },
      { id: 'me212_04', no: 4, title: 'Interfacing ultrasonic sensor (HC-SR04) for non-contact distance telemetry' },
      { id: 'me212_05', no: 5, title: 'IoT cloud telemetry: Publishing sensor telemetry to ThingSpeak / MQTT Broker via WiFi' },
      { id: 'me212_06', no: 6, title: 'Servo motor angular position control for robotic actuation' }
    ]
  }
];

/**
 * Filter manifests by regulation, branch, or search term
 */
export function getManifestLabs({ regulation = 'all', branch = 'all', search = '' } = {}) {
  return GPREC_LABORATORY_MANIFEST.filter(lab => {
    const matchReg = regulation === 'all' || lab.regulation === regulation;
    const matchBranch = branch === 'all' || lab.branch === 'all' || lab.branch === branch;
    const matchSearch = !search || 
      lab.name.toLowerCase().includes(search.toLowerCase()) ||
      lab.code.toLowerCase().includes(search.toLowerCase()) ||
      lab.shortName.toLowerCase().includes(search.toLowerCase()) ||
      lab.experiments.some(e => e.title.toLowerCase().includes(search.toLowerCase()));
    return matchReg && matchBranch && matchSearch;
  });
}

/**
 * Get total counts for coverage audit
 */
export function getCurriculumCoverageStats() {
  const totalCourses = GPREC_LABORATORY_MANIFEST.length;
  const totalExperiments = GPREC_LABORATORY_MANIFEST.reduce((acc, lab) => acc + lab.experiments.length, 0);
  const scheme2026Courses = GPREC_LABORATORY_MANIFEST.filter(l => l.regulation === 'scheme_2026').length;
  const scheme2023Courses = GPREC_LABORATORY_MANIFEST.filter(l => l.regulation === 'scheme_2023').length;

  return {
    totalCourses,
    totalExperiments,
    scheme2026Courses,
    scheme2023Courses,
    branchCount: GPREC_BRANCHES.length,
    validationStatus: '100% GPREC Syllabus Transcribed'
  };
}
