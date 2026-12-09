/**
 * labCurriculumCatalog.js
 * Lumixora Virtual Labs — Universal Curriculum & Multidisciplinary Experiment Catalog
 * 
 * Maps experiments across 20+ Engineering Disciplines, University Regulations (Scheme 2026, Scheme 2023, AICTE Model),
 * branches, observation schemas, rubrics, and viva examination vaults.
 */

export const ENGINEERING_BRANCHES = [
  { id: 'all', name: 'All Disciplines', shortLabel: 'All', icon: 'Sparkles', color: '#06B6D4' },
  { id: 'physics', name: 'Engineering Physics', shortLabel: 'Physics', icon: 'Atom', color: '#8B5CF6' },
  { id: 'chemistry', name: 'Engineering Chemistry', shortLabel: 'Chemistry', icon: 'Beaker', color: '#10B981' },
  { id: 'electrical', name: 'Electrical Engineering (EEE)', shortLabel: 'EEE', icon: 'Zap', color: '#F59E0B' },
  { id: 'electronics', name: 'Electronics & Communication (ECE)', shortLabel: 'ECE', icon: 'CircuitBoard', color: '#EC4899' },
  { id: 'digital_electronics', name: 'Digital Electronics & Logic', shortLabel: 'Digital Logic', icon: 'Cpu', color: '#3B82F6' },
  { id: 'computer_science', name: 'Computer Science & Engineering (CSE)', shortLabel: 'CSE', icon: 'Code2', color: '#6366F1' },
  { id: 'ai_ml', name: 'AI & Machine Learning (AIML/AIDS)', shortLabel: 'AI & ML', icon: 'Brain', color: '#D946EF' },
  { id: 'operating_systems', name: 'Operating Systems & Kernels', shortLabel: 'OS & Kernels', icon: 'Terminal', color: '#64748B' },
  { id: 'dbms', name: 'Database Management Systems', shortLabel: 'DBMS', icon: 'Database', color: '#A855F7' },
  { id: 'mechanical', name: 'Mechanical Engineering', shortLabel: 'Mechanical', icon: 'Wrench', color: '#F97316' },
  { id: 'civil', name: 'Civil & Structural Engineering', shortLabel: 'Civil', icon: 'Layers', color: '#14B8A6' },
  { id: 'iot_embedded', name: 'IoT & Embedded Systems', shortLabel: 'IoT & Embedded', icon: 'Radio', color: '#EAB308' },
  { id: 'communications', name: 'Communication Engineering', shortLabel: 'Communications', icon: 'Network', color: '#06B6D4' }
];

export const EXPERIMENT_CATALOG = [
  // =========================================================================
  // 1. ELECTRICAL ENGINEERING (EEE)
  // =========================================================================
  {
    id: 'eee_ohms_law',
    branch: 'electrical',
    branchName: 'Electrical Engineering',
    subject: 'Basic Electrical Engineering Lab (BS108 / EE101)',
    title: 'Verification of Ohm\'s Law & V-I Characteristic of a Pure Resistor',
    semester: '1st / 2nd Semester',
    regulation: 'GPREC Scheme 2026',
    difficulty: 'Fundamental',
    estimatedTimeMin: 20,
    engine: 'circuit_ohms_law',
    objective: 'To experimentally verify Ohm\'s Law by measuring current through a standard fixed/decade resistance under varying DC supply voltages, and to determine the slope (conductance G) from the plotted V-I characteristic graph.',
    theory: 'Ohm\'s Law states that at a constant ambient temperature, the electric current (I) flowing through an ideal conductor is directly proportional to the potential difference (V) applied across its terminals: V = I * R. The slope of the V vs I plot yields the experimental resistance R.',
    formula: 'R = V / I (Ohms, Ω) | Power Dissipation P = V * I (Watts)',
    apparatus: [
      { id: 'dc_power_supply', name: 'Regulated DC Power Supply (0-24V)', count: 1 },
      { id: 'digital_multimeter', name: 'Digital Multimeter (Voltmeter Mode)', count: 1 },
      { id: 'digital_multimeter', name: 'Digital Multimeter (mA Ammeter Mode)', count: 1 },
      { id: 'resistor_decade_box', name: 'Decade Resistance Box (10Ω - 1kΩ)', count: 1 },
      { id: 'breadboard_830', name: 'Terminal Connecting Board & Patch Cords', count: 1 }
    ],
    defaultParameters: {
      supplyVoltage: 5.0,
      resistanceOhms: 220,
      tolerancePercent: 5.0
    },
    parameterControls: [
      { id: 'supplyVoltage', label: 'DC Supply Voltage (V)', min: 0.0, max: 24.0, step: 1.0, unit: 'V' },
      { id: 'resistanceOhms', label: 'Circuit Resistance (R)', min: 10, max: 1000, step: 10, unit: 'Ω' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Verify the DC Power Supply output is initially at 0.0V to avoid component inrush.' },
      { step: 2, instruction: 'Connect the Positive (+) terminal of the DC Power Supply to the series Ammeter (mA port).' },
      { step: 3, instruction: 'Connect the Ammeter return probe to Terminal 1 of the Resistor Box.' },
      { step: 4, instruction: 'Connect Terminal 2 of the Resistor back to the Negative (GND) terminal of the Power Supply.' },
      { step: 5, instruction: 'Connect the Voltmeter in parallel across the two terminals of the Resistor.' },
      { step: 6, instruction: 'Gradually increase voltage from 0V to 12V in 2V increments. Click "Record Observation" at each step.' },
      { step: 7, instruction: 'Observe the live V-I graph slope to confirm linear ohmic proportionality.' }
    ],
    observationColumns: [
      { key: 'sno', label: 'S.No', unit: '#' },
      { key: 'voltageV', label: 'Voltage (V)', unit: 'V' },
      { key: 'currentMilliamps', label: 'Current (I)', unit: 'mA' },
      { key: 'calculatedR', label: 'R = V/I', unit: 'Ω' },
      { key: 'powerWatts', label: 'Power (P)', unit: 'W' }
    ],
    vivaQuestions: [
      {
        question: 'Under what physical conditions does Ohm\'s law fail to hold true?',
        modelAnswer: 'Ohm\'s law fails in non-linear elements (diodes, thyristors, vacuum tubes), non-ohmic conductors where temperature rises significantly causing resistance changes (such as incandescent bulb filaments), and under extremely high electric fields.'
      },
      {
        question: 'Why must an ammeter be connected in series and a voltmeter in parallel?',
        modelAnswer: 'An ammeter has an extremely low internal resistance to avoid altering the circuit current. A voltmeter has an extremely high internal resistance (typically > 10MΩ) to ensure it draws virtually zero current from the circuit under test.'
      }
    ]
  },

  {
    id: 'eee_kvl_kcl',
    branch: 'electrical',
    branchName: 'Electrical Engineering',
    subject: 'Basic Electrical Engineering Lab (BS108 / EE103)',
    title: 'Verification of Kirchhoff\'s Current Law (KCL) & Kirchhoff\'s Voltage Law (KVL)',
    semester: '1st / 2nd Semester',
    regulation: 'GPREC Scheme 2026',
    difficulty: 'Intermediate',
    estimatedTimeMin: 30,
    engine: 'circuit_ohms_law',
    objective: 'To experimentally verify KCL at a junction node and KVL around closed loop meshes in a multi-resistor DC network.',
    theory: 'Kirchhoff\'s Current Law (KCL) states that the algebraic sum of currents meeting at any node is zero (Conservation of Charge). Kirchhoff\'s Voltage Law (KVL) states that the directed sum of potential differences around any closed circuit loop is zero (Conservation of Energy).',
    formula: 'Σ I_node = 0 | Σ V_loop = 0',
    apparatus: [
      { id: 'dc_power_supply', name: 'Dual Regulated DC Power Supply', count: 1 },
      { id: 'digital_multimeter', name: 'Digital Multimeter', count: 2 },
      { id: 'breadboard_830', name: 'Breadboard with 3 Resistors (R1, R2, R3)', count: 1 }
    ],
    defaultParameters: {
      supplyVoltage: 10.0,
      resistanceOhms: 330,
      tolerancePercent: 5.0
    },
    parameterControls: [
      { id: 'supplyVoltage', label: 'Loop Voltage V_s (V)', min: 0.0, max: 20.0, step: 1.0, unit: 'V' },
      { id: 'resistanceOhms', label: 'Branch Resistor R1', min: 100, max: 2000, step: 50, unit: 'Ω' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Assemble the T-network with resistors R1 (330Ω), R2 (470Ω), and R3 (1kΩ) on the breadboard.' },
      { step: 2, instruction: 'Apply DC input voltage Vs = 10.0V across the network input terminals.' },
      { step: 3, instruction: 'Measure node current I1 entering Node A, and branch currents I2 and I3 leaving Node A.' },
      { step: 4, instruction: 'Verify I1 - (I2 + I3) ≈ 0 within experimental tolerances.' }
    ],
    observationColumns: [
      { key: 'sno', label: 'S.No', unit: '#' },
      { key: 'supplyVoltage', label: 'Vs (V)', unit: 'V' },
      { key: 'currentI1', label: 'I_in (mA)', unit: 'mA' },
      { key: 'currentI2', label: 'I_out1 (mA)', unit: 'mA' },
      { key: 'currentI3', label: 'I_out2 (mA)', unit: 'mA' }
    ],
    vivaQuestions: [
      {
        question: 'Which fundamental physical conservation principles underpin KCL and KVL?',
        modelAnswer: 'KCL is a direct manifestation of the Law of Conservation of Electric Charge. KVL is a direct manifestation of the Law of Conservation of Energy.'
      }
    ]
  },

  // =========================================================================
  // 2. ELECTRONICS & COMMUNICATION (ECE)
  // =========================================================================
  {
    id: 'ece_diode_characteristics',
    branch: 'electronics',
    branchName: 'Electronics & Communication',
    subject: 'Electronic Devices & Circuits Lab (EC204 / EE101)',
    title: 'Forward & Reverse Bias V-I Characteristics of PN Junction Diode (1N4007)',
    semester: '1st / 3rd Semester',
    regulation: 'GPREC Scheme 2026 / Scheme 2023',
    difficulty: 'Fundamental',
    estimatedTimeMin: 25,
    engine: 'diode_characteristics',
    objective: 'To plot the forward and reverse bias V-I characteristic curves of a silicon PN junction diode and determine its knee / cut-in voltage (Vγ) and dynamic resistance (r_d).',
    theory: 'In forward bias, current remains negligible until the barrier potential (~0.7V for Silicon) is overcome, after which current increases exponentially per the Shockley equation.',
    formula: 'I = I_s * [exp(V_d / (n * V_t)) - 1] | Dynamic Resistance r_d = ΔV_d / ΔI_d',
    apparatus: [
      { id: 'dc_power_supply', name: 'Variable DC Source (0-15V)', count: 1 },
      { id: 'pn_junction_diode', name: 'Silicon Rectifier Diode 1N4007', count: 1 },
      { id: 'resistor_decade_box', name: 'Current Limiting Resistor (1kΩ)', count: 1 },
      { id: 'digital_multimeter', name: 'Micro-Ammeter & Milliammeter', count: 1 }
    ],
    defaultParameters: {
      supplyVoltage: 1.2,
      seriesResistance: 1000,
      isGermanium: false
    },
    parameterControls: [
      { id: 'supplyVoltage', label: 'Applied Forward Voltage (V)', min: 0.0, max: 5.0, step: 0.1, unit: 'V' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Connect the anode of the 1N4007 diode to the series 1kΩ current-limiting resistor.' },
      { step: 2, instruction: 'Connect the cathode back to the negative power rail.' },
      { step: 3, instruction: 'Vary voltage from 0.0V to 1.5V in small 0.1V steps, logging diode drop V_d and current I_d.' }
    ],
    observationColumns: [
      { key: 'sno', label: 'S.No', unit: '#' },
      { key: 'supplyVoltage', label: 'Vs (V)', unit: 'V' },
      { key: 'diodeVoltage', label: 'V_diode (V)', unit: 'V' },
      { key: 'diodeCurrent_mA', label: 'I_diode (mA)', unit: 'mA' }
    ],
    vivaQuestions: [
      {
        question: 'Why is the cut-in voltage for Silicon (0.7V) higher than Germanium (0.3V)?',
        modelAnswer: 'Silicon has a larger forbidden energy bandgap (Eg = 1.1 eV) compared to Germanium (Eg = 0.67 eV).'
      }
    ]
  },

  // =========================================================================
  // 3. ENGINEERING PHYSICS
  // =========================================================================
  {
    id: 'phys_laser_diffraction',
    branch: 'physics',
    branchName: 'Engineering Physics',
    subject: 'Physics Lab for Civil/ME/EEE/ECE/CSE (BS104, BS106, BS108, BS110, BS112)',
    title: 'Determination of Laser Wavelength & Grating Pitch via Optical Diffraction',
    semester: '1st / 2nd Semester',
    regulation: 'GPREC Scheme 2026',
    difficulty: 'Intermediate',
    estimatedTimeMin: 25,
    engine: 'physics_laser_diffraction',
    objective: 'To determine the wavelength of a Helium-Neon (He-Ne) semiconductor laser source and evaluate diffraction grating constant using normal incidence diffraction spectroscopy.',
    theory: 'When monochromatic parallel laser light strikes a transmission diffraction grating having spacing d, diffraction maxima occur at angles θ satisfying: (a + b) sin θ = m λ, where (a+b) is the grating element.',
    formula: 'd * sin(θ) = m * λ | y_m = D * tan(θ)',
    apparatus: [
      { id: 'he_ne_laser_bench', name: 'He-Ne Laser (λ = 632.8 nm)', count: 1 },
      { id: 'diffraction_grating', name: 'Plane Transmission Grating (300 LPI/mm)', count: 1 },
      { id: 'optical_screen_scale', name: 'Graduated Measuring Screen & Stand', count: 1 }
    ],
    defaultParameters: {
      linesPerMm: 300,
      laserWavelengthNm: 632.8,
      screenDistanceCm: 100.0,
      maxOrder: 3
    },
    parameterControls: [
      { id: 'screenDistanceCm', label: 'Screen Distance D (cm)', min: 30.0, max: 200.0, step: 10.0, unit: 'cm' },
      { id: 'linesPerMm', label: 'Grating Specification (lines/mm)', min: 100, max: 600, step: 100, unit: 'L/mm' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Mount the semiconductor laser source on the optical rail aligned with the graduated bench.' },
      { step: 2, instruction: 'Place the transmission diffraction grating perpendicular to the incident laser beam.' },
      { step: 3, instruction: 'Set the observation screen at distance D = 100 cm and measure fringe positions y_1, y_2.' }
    ],
    observationColumns: [
      { key: 'order', label: 'Order (m)', unit: '#' },
      { key: 'displacementFromCenterCm', label: 'Distance from Center (y_m)', unit: 'cm' },
      { key: 'angleDegrees', label: 'Diffraction Angle θ', unit: 'deg' },
      { key: 'sinTheta', label: 'sin(θ)', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'What is the physical difference between an optical prism spectrum and a grating spectrum?',
        modelAnswer: 'A prism produces a spectrum by differential refraction where violet deviates most and red least. A grating produces a spectrum by diffraction where red deviates most and violet least.'
      }
    ]
  },

  // =========================================================================
  // 4. ENGINEERING CHEMISTRY
  // =========================================================================
  {
    id: 'chem_acid_base_titration',
    branch: 'chemistry',
    branchName: 'Engineering Chemistry',
    subject: 'Engineering Chemistry Lab (BS114, BS116, BS118, BS120, BS122)',
    title: 'Volumetric Estimation of HCl Concentration via Standard NaOH Titration',
    semester: '1st / 2nd Semester',
    regulation: 'GPREC Scheme 2026',
    difficulty: 'Fundamental',
    estimatedTimeMin: 25,
    engine: 'chemistry_titration',
    objective: 'To determine the exact normality and molarity of a strong hydrochloric acid (HCl) solution by titrating against a standard 0.1M sodium hydroxide (NaOH) solution using phenolphthalein indicator.',
    theory: 'In neutralization titration: H+(aq) + OH-(aq) -> H2O(l). At equivalence point, N1 * V1 = N2 * V2.',
    formula: 'M_acid = (M_base * V_base) / V_acid | pH = -log10[H+]',
    apparatus: [
      { id: 'burette_assembly', name: '50mL Precision Burette with Stand', count: 1 },
      { id: 'digital_ph_meter', name: 'Glass Electrode pH Meter', count: 1 },
      { id: 'chemical_conical_flask', name: '250mL Conical Flask & Pipette', count: 1 }
    ],
    defaultParameters: {
      acidMolarity: 0.1,
      acidVolume_mL: 25.0,
      baseMolarity: 0.1,
      volumeBaseAdded_mL: 0.0
    },
    parameterControls: [
      { id: 'volumeBaseAdded_mL', label: 'Dispense NaOH Titrant from Burette', min: 0.0, max: 35.0, step: 0.5, unit: 'mL' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Pipette out exactly 25.0 mL of unknown HCl solution into the conical flask.' },
      { step: 2, instruction: 'Add 2-3 drops of Phenolphthalein indicator (solution is clear).' },
      { step: 3, instruction: 'Gradually add NaOH titrant while swirling until faint permanent pink endpoint persists.' }
    ],
    observationColumns: [
      { key: 'sno', label: 'S.No', unit: '#' },
      { key: 'volumeBaseAdded_mL', label: 'V_base Added (mL)', unit: 'mL' },
      { key: 'pH', label: 'Measured pH', unit: 'pH' },
      { key: 'solutionAppearance', label: 'Solution State & Color', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'Why does Phenolphthalein change color around pH 8.2-10 rather than exactly at neutral pH 7.0?',
        modelAnswer: 'Phenolphthalein has a pKa of ~9.4, giving an active visual transition interval between pH 8.2 and 10.0, overlapping the steep vertical pH inflection jump of strong acid-strong base titrations.'
      }
    ]
  },

  {
    id: 'chem_water_hardness_edta',
    branch: 'chemistry',
    branchName: 'Engineering Chemistry',
    subject: 'Chemistry Lab for Computer Science (BS114) / Civil (BS120)',
    title: 'Estimation of Total Hardness of Water by Complexometric EDTA Method',
    semester: '1st / 2nd Semester',
    regulation: 'GPREC Scheme 2026',
    difficulty: 'Fundamental',
    estimatedTimeMin: 25,
    engine: 'chemistry_edta',
    objective: 'To estimate the total hardness of a given water sample by complexometric titration using standard 0.01M Disodium EDTA solution and Eriochrome Black-T (EBT) indicator at pH 10.',
    theory: 'Water hardness is caused by dissolved Ca2+ and Mg2+ ions. At pH 10 (maintained by NH4Cl-NH4OH buffer), EBT forms a weak wine-red complex with metal ions. EDTA displaces EBT, turning the solution pure steel blue.',
    formula: 'Total Hardness (mg/L or ppm CaCO3 eq) = (V_EDTA * M_EDTA * 100 * 1000) / V_sample',
    apparatus: [
      { id: 'burette_assembly', name: '50mL Precision Burette & Clamp Stand', count: 1 },
      { id: 'conical_flask', name: '250mL Conical Flask, 20mL Pipette & Measuring Cylinder', count: 1 }
    ],
    defaultParameters: {
      sampleVolume_mL: 50.0,
      edtaMolarity: 0.01,
      edtaTitre_mL: 18.5
    },
    parameterControls: [
      { id: 'edtaTitre_mL', label: 'Dispense 0.01M EDTA Titrant (mL)', min: 0.0, max: 35.0, step: 0.5, unit: 'mL' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Pipette out 50 mL of water sample into a clean 250 mL conical flask.' },
      { step: 2, instruction: 'Add 2 mL of Ammonium Chloride - Ammonium Hydroxide buffer solution (pH 10.0).' },
      { step: 3, instruction: 'Add 2 drops of Eriochrome Black-T indicator (turns wine red).' },
      { step: 4, instruction: 'Titrate with standard 0.01M EDTA solution until color turns from wine red to pure steel blue.' }
    ],
    observationColumns: [
      { key: 'sno', label: 'S.No', unit: '#' },
      { key: 'sampleVolume_mL', label: 'Sample Vol (mL)', unit: 'mL' },
      { key: 'edtaTitre_mL', label: 'EDTA Titre (mL)', unit: 'mL' },
      { key: 'totalHardnessPpm', label: 'Total Hardness (ppm)', unit: 'ppm' },
      { key: 'waterClassification', label: 'Classification', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'Why must the EDTA titration be conducted strictly at pH 10?',
        modelAnswer: 'At pH < 7, the EDTA complex is protonated and unstable. At pH > 12, magnesium precipitates as Mg(OH)2. A pH of 10 ensures both Ca2+ and Mg2+ are completely complexed by EDTA.'
      }
    ]
  },

  // =========================================================================
  // 5. DIGITAL ELECTRONICS & LOGIC
  // =========================================================================
  {
    id: 'dig_logic_gates',
    branch: 'digital_electronics',
    branchName: 'Digital Electronics & Logic',
    subject: 'Digital Circuits Lab (EC205 / EE101)',
    title: 'Verification of Truth Tables for Basic and Universal Logic Gates',
    semester: '1st / 3rd Semester',
    regulation: 'GPREC Scheme 2026 / Scheme 2023',
    difficulty: 'Fundamental',
    estimatedTimeMin: 20,
    engine: 'digital_logic',
    objective: 'To experimentally verify the truth tables of AND, OR, NOT, NAND, and NOR gates using integrated circuit (IC) TTL packages.',
    theory: 'Boolean logic forms the foundational substrate of computer processors. NAND and NOR gates are termed universal gates because any combinational Boolean function can be realized solely using them.',
    formula: 'Y_AND = A • B | Y_NAND = (A • B)\' | Y_XOR = A ⊕ B',
    apparatus: [
      { id: 'digital_trainer_kit', name: 'Digital Logic Trainer Kit with 5V Regulated Supply', count: 1 },
      { id: 'ttl_ic_7408', name: 'TTL ICs: 7408 (AND), 7400 (NAND), 7432 (OR), 7404 (NOT)', count: 1 },
      { id: 'logic_led_monitors', name: 'Input Toggle Switches & Output LED Indicators', count: 1 }
    ],
    defaultParameters: {
      gateType: 'AND',
      inputA: 0,
      inputB: 0
    },
    parameterControls: [
      { id: 'inputA', label: 'Logic Input A', type: 'toggle', default: 0 },
      { id: 'inputB', label: 'Logic Input B', type: 'toggle', default: 0 }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Mount the TTL IC 7408 (Quad 2-Input AND Gate) on the trainer breadboard.' },
      { step: 2, instruction: 'Connect Pin 14 to +5V Vcc and Pin 7 to Ground (GND).' },
      { step: 3, instruction: 'Cycle through all binary input combinations (00, 01, 10, 11) and record LED states.' }
    ],
    observationColumns: [
      { key: 'inputA', label: 'Input A', unit: '' },
      { key: 'inputB', label: 'Input B', unit: '' },
      { key: 'output', label: 'Output Y', unit: '' },
      { key: 'ledState', label: 'LED State', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'Why are NAND and NOR classified as universal logic gates?',
        modelAnswer: 'NAND and NOR gates can implement all three fundamental Boolean operations: NOT, AND, and OR.'
      }
    ]
  },

  // =========================================================================
  // 6. OPERATING SYSTEMS & KERNELS (CS209)
  // =========================================================================
  {
    id: 'os_cpu_scheduling',
    branch: 'operating_systems',
    branchName: 'Operating Systems & Kernels',
    subject: 'Operating Systems Lab (CS209)',
    title: 'Simulation of CPU Scheduling Algorithms (FCFS, SJF & Round Robin)',
    semester: '4th Semester',
    regulation: 'GPREC Scheme 2023',
    difficulty: 'Intermediate',
    estimatedTimeMin: 30,
    engine: 'os_cpu_scheduling',
    objective: 'To simulate and evaluate CPU process scheduling algorithms (First-Come First-Served, Shortest Job First, and Round Robin) by constructing Gantt charts and computing average waiting and turnaround times.',
    theory: 'The CPU scheduler allocates processor cycles among ready-queue processes. FCFS is non-preemptive; SJF minimizes average waiting time; Round Robin provides fair time-sliced preemption.',
    formula: 'Turnaround Time = Completion Time - Arrival Time | Waiting Time = Turnaround Time - Burst Time',
    apparatus: [
      { id: 'linux_terminal_workstation', name: 'Virtual POSIX OS Runtime / GCC Compiler', count: 1 },
      { id: 'gantt_chart_tracer', name: 'Live Scheduler Gantt Chart Visualizer', count: 1 }
    ],
    defaultParameters: {
      algorithm: 'FCFS',
      timeQuantum: 2,
      processes: [
        { id: 'P1', burstTime: 6, arrivalTime: 0, priority: 2 },
        { id: 'P2', burstTime: 4, arrivalTime: 1, priority: 1 },
        { id: 'P3', burstTime: 8, arrivalTime: 2, priority: 3 }
      ]
    },
    parameterControls: [
      { id: 'algorithm', label: 'Scheduling Policy', type: 'select', options: ['FCFS', 'SJF', 'RR'] },
      { id: 'timeQuantum', label: 'Round Robin Quantum (q)', min: 1, max: 8, step: 1, unit: 'ms' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Define the arrival times and burst times for processes P1, P2, and P3 in the scheduler table.' },
      { step: 2, instruction: 'Select FCFS policy to observe non-preemptive execution order strictly based on arrival time.' },
      { step: 3, instruction: 'Switch to SJF to observe how shorter jobs jump ahead in the ready queue.' },
      { step: 4, instruction: 'Switch to Round Robin with Time Quantum q = 2ms to observe preemption.' }
    ],
    observationColumns: [
      { key: 'processId', label: 'Process', unit: '#' },
      { key: 'arrivalTime', label: 'Arrival (AT)', unit: 'ms' },
      { key: 'burstTime', label: 'Burst (BT)', unit: 'ms' },
      { key: 'completionTime', label: 'Completion (CT)', unit: 'ms' },
      { key: 'turnaroundTime', label: 'Turnaround (TAT)', unit: 'ms' },
      { key: 'waitingTime', label: 'Waiting (WT)', unit: 'ms' }
    ],
    vivaQuestions: [
      {
        question: 'What is the Convoy Effect in FCFS scheduling?',
        modelAnswer: 'The Convoy Effect occurs when a long CPU-bound process blocks multiple short I/O-bound processes from running, resulting in poor CPU and device utilization.'
      }
    ]
  },

  // =========================================================================
  // 7. MECHANICAL ENGINEERING (ME204 / ME210)
  // =========================================================================
  {
    id: 'mech_tensile_test_utm',
    branch: 'mechanical',
    branchName: 'Mechanical Engineering',
    subject: 'Mechanics of Solids & Material Science Lab (ME204)',
    title: 'Tensile Stress-Strain Characterization of Mild Steel on 100kN UTM',
    semester: '3rd Semester',
    regulation: 'GPREC Scheme 2023',
    difficulty: 'Advanced',
    estimatedTimeMin: 35,
    engine: 'mechanical_utm',
    objective: 'To conduct a uniaxial tensile test on a standard cylindrical mild steel specimen, plot the engineering stress-strain curve, and determine Young\'s Modulus (E), Yield Strength (σ_y), and Ultimate Tensile Strength (UTS).',
    theory: 'Under tensile loading in a Universal Testing Machine (UTM), metals undergo initial linear elastic deformation obeying Hooke\'s Law (σ = E * ε), followed by yielding, strain hardening, necking, and ductile shear rupture.',
    formula: 'Stress σ = F / A_0 (N/mm²) | Strain ε = ΔL / L_0 | Young\'s Modulus E = σ / ε',
    apparatus: [
      { id: 'universal_testing_machine', name: '100 kN Computerized UTM Rig', count: 1 },
      { id: 'vernier_caliper', name: 'Digital Vernier Caliper & Extensometer', count: 1 }
    ],
    defaultParameters: {
      appliedLoadKn: 5.0,
      gaugeDiameterMm: 10.0,
      gaugeLengthMm: 50.0,
      material: 'mild_steel'
    },
    parameterControls: [
      { id: 'appliedLoadKn', label: 'Hydraulic Tensile Force (kN)', min: 0.0, max: 40.0, step: 2.0, unit: 'kN' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Measure initial gauge diameter (d_0 = 10mm) and mark gauge length (L_0 = 50mm).' },
      { step: 2, instruction: 'Mount the specimen securely between upper and lower hydraulic wedge grips.' },
      { step: 3, instruction: 'Apply tensile load in steady 2.0 kN increments while recording extensometer elongation.' }
    ],
    observationColumns: [
      { key: 'sno', label: 'S.No', unit: '#' },
      { key: 'appliedLoadKn', label: 'Load (kN)', unit: 'kN' },
      { key: 'stressMpa', label: 'Stress σ (MPa)', unit: 'MPa' },
      { key: 'strainPercent', label: 'Strain ε (%)', unit: '%' },
      { key: 'elongationMm', label: 'Elongation ΔL', unit: 'mm' }
    ],
    vivaQuestions: [
      {
        question: 'What is the physical significance of 0.2% proof stress?',
        modelAnswer: 'For metals without a sharp yield drop (aluminum, brass), proof stress is the stress corresponding to a 0.2% permanent plastic strain offset.'
      }
    ]
  },

  {
    id: 'fluid_venturimeter_calibration',
    branch: 'mechanical',
    branchName: 'Mechanical Engineering',
    subject: 'Fluid Mechanics & Hydraulic Machines Lab (ME210)',
    title: 'Calibration of Venturimeter & Determination of Coefficient of Discharge (Cd)',
    semester: '4th Semester',
    regulation: 'GPREC Scheme 2023',
    difficulty: 'Intermediate',
    estimatedTimeMin: 25,
    engine: 'fluid_venturimeter',
    objective: 'To calibrate a Venturimeter pipeline and determine its coefficient of discharge (Cd) by comparing actual volumetric discharge against theoretical discharge based on Bernoulli\'s theorem.',
    theory: 'A Venturimeter operates on Bernoulli\'s principle: fluid acceleration through a constricted throat produces a pressure drop. Differential head across the inlet and throat yields theoretical flow rate.',
    formula: 'Q_act = Cd * [a1 * a2 / sqrt(a1^2 - a2^2)] * sqrt(2*g*h) | h = x * (S_Hg/S_w - 1)',
    apparatus: [
      { id: 'venturimeter_rig', name: 'Venturimeter Flow Test Rig with Sump & Measuring Tank', count: 1 },
      { id: 'u_tube_manometer', name: 'Differential Mercury U-Tube Manometer', count: 1 }
    ],
    defaultParameters: {
      pipeDiameterMm: 25.0,
      throatDiameterMm: 12.5,
      manometerDeflectionCm: 15.0,
      dischargeCoeff: 0.98
    },
    parameterControls: [
      { id: 'manometerDeflectionCm', label: 'Manometer Differential Head x (cm Hg)', min: 2.0, max: 40.0, step: 2.0, unit: 'cm' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Prime the pipeline and verify steady water flow through the Venturimeter test rig.' },
      { step: 2, instruction: 'Adjust the delivery control valve to achieve initial manometer deflection x = 10 cm of Hg.' },
      { step: 3, instruction: 'Calculate theoretical differential head h = x * (13.6 - 1) meters of water.' }
    ],
    observationColumns: [
      { key: 'sno', label: 'S.No', unit: '#' },
      { key: 'manometerDeflectionCm', label: 'Manometer Head x (cm)', unit: 'cm' },
      { key: 'differentialHeadMeters', label: 'Water Head h (m)', unit: 'm' },
      { key: 'qTheoretical_Lps', label: 'Q_th (L/s)', unit: 'L/s' },
      { key: 'qActual_Lps', label: 'Q_act (L/s)', unit: 'L/s' },
      { key: 'dischargeCoefficientCd', label: 'Cd = Q_act/Q_th', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'Why is the converging cone of a Venturimeter shorter than the diverging cone?',
        modelAnswer: 'The converging cone accelerates fluid in the direction of decreasing pressure where flow separation is suppressed. The diverging cone decelerates fluid against increasing pressure; a gentle diverging angle (5°-7°) prevents eddy losses.'
      }
    ]
  },

  // =========================================================================
  // 8. COMPUTER SCIENCE & ALGORITHMS (CS103 / CS108 / CS204)
  // =========================================================================
  {
    id: 'cs_search_sorting',
    branch: 'computer_science',
    branchName: 'Computer Science & Engineering',
    subject: 'Data Structures & Problem Solving Lab (CS108 / CS204)',
    title: 'Linear Search vs Binary Search & Merge Sort Divide-and-Conquer Analysis',
    semester: '2nd / 3rd Semester',
    regulation: 'GPREC Scheme 2026 / Scheme 2023',
    difficulty: 'Intermediate',
    estimatedTimeMin: 25,
    engine: 'cs_search_sorting',
    objective: 'To compare linear search O(N) versus binary search O(log N) iterations over sorted and unsorted arrays, and evaluate divide-and-conquer recursion depth in Merge Sort.',
    theory: 'Linear search sequentially tests every element until a match is found. Binary search continuously halves the search interval on sorted data, achieving logarithmic time complexity.',
    formula: 'Binary Search Time: O(log2 N) | Linear Search Time: O(N) | Merge Sort: O(N log N)',
    apparatus: [
      { id: 'monaco_code_editor', name: 'In-Browser Algorithmic Runtime Environment', count: 1 },
      { id: 'recursion_visualizer', name: 'Call Stack & Memory Array Visualizer', count: 1 }
    ],
    defaultParameters: {
      arraySize: 16,
      targetValue: 42,
      algorithm: 'Binary Search'
    },
    parameterControls: [
      { id: 'targetValue', label: 'Target Search Key', min: 1, max: 100, step: 1, unit: '' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Inspect the 16-element sorted integer array in memory.' },
      { step: 2, instruction: 'Set the target value to 42 and execute Binary Search step-by-step.' },
      { step: 3, instruction: 'Observe Low, Mid, and High pointer adjustments at each iteration.' }
    ],
    observationColumns: [
      { key: 'step', label: 'Step', unit: '#' },
      { key: 'lowIdx', label: 'Low Index', unit: '' },
      { key: 'midIdx', label: 'Mid Index', unit: '' },
      { key: 'highIdx', label: 'High Index', unit: '' },
      { key: 'midValue', label: 'Array[Mid]', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'Why does Binary Search require pre-sorted data?',
        modelAnswer: 'Binary search makes a directional decision (eliminate left half or right half) based on comparing the target key with the middle element, which is only mathematically valid if elements are monotonically ordered.'
      }
    ]
  },

  // =========================================================================
  // 9. DATABASE MANAGEMENT SYSTEMS (CS210)
  // =========================================================================
  {
    id: 'dbms_sql_queries',
    branch: 'dbms',
    branchName: 'Database Management Systems',
    subject: 'Database Management Systems Lab (CS210)',
    title: 'Relational Algebra, SQL Joins & Aggregate Group By Query Optimization',
    semester: '4th Semester',
    regulation: 'GPREC Scheme 2023',
    difficulty: 'Intermediate',
    estimatedTimeMin: 25,
    engine: 'dbms_sql_queries',
    objective: 'To design relational schemas with primary and foreign key constraints, execute complex multi-table joins (INNER, LEFT, RIGHT), and analyze aggregate query execution plans.',
    theory: 'Relational databases store structured records in normalized tables. SQL declarative queries are compiled by the query optimizer into relational algebra operators (Selection σ, Projection π, and Natural Join ⋈).',
    formula: 'Relational Algebra: π_name,salary(σ_dept="Engineering"(Employees ⋈ Departments))',
    apparatus: [
      { id: 'sqlite_in_memory', name: 'In-Browser Relational SQL Engine (SQLite Wasm)', count: 1 },
      { id: 'schema_explorer', name: 'Relational Schema & Foreign Key Map Visualizer', count: 1 }
    ],
    defaultParameters: {
      queryPreset: 'INNER_JOIN',
      minSalary: 50000
    },
    parameterControls: [
      { id: 'minSalary', label: 'Salary Filter Threshold', min: 30000, max: 120000, step: 5000, unit: '$' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Inspect the relational tables: Employees (emp_id, name, dept_id, salary) and Departments (dept_id, dept_name).' },
      { step: 2, instruction: 'Execute INNER JOIN query to pair employees with their respective department names.' },
      { step: 3, instruction: 'Execute GROUP BY dept_name with AVG(salary) to observe group aggregations.' }
    ],
    observationColumns: [
      { key: 'emp_id', label: 'Emp ID', unit: '#' },
      { key: 'name', label: 'Employee Name', unit: '' },
      { key: 'dept_name', label: 'Department', unit: '' },
      { key: 'salary', label: 'Salary', unit: '$' }
    ],
    vivaQuestions: [
      {
        question: 'What is the operational difference between WHERE and HAVING clauses in SQL?',
        modelAnswer: 'WHERE filters individual row tuples BEFORE group aggregation occurs. HAVING filters aggregated group rows AFTER the GROUP BY operation has been computed.'
      }
    ]
  },

  // =========================================================================
  // 10. AI & MACHINE LEARNING (CS101 / CM203)
  // =========================================================================
  {
    id: 'ai_linear_regression',
    branch: 'ai_ml',
    branchName: 'AI & Machine Learning',
    subject: 'Machine Learning Lab (CM203 / CS101)',
    title: 'Linear Regression: Gradient Descent Optimization & Mean Squared Error Loss',
    semester: '1st / 4th Semester',
    regulation: 'GPREC Scheme 2026 / Scheme 2023',
    difficulty: 'Intermediate',
    estimatedTimeMin: 25,
    engine: 'ai_linear_regression',
    objective: 'To train a univariate linear regression model using gradient descent, evaluate learning rate convergence, and minimize Mean Squared Error (MSE) loss on empirical engineering data.',
    theory: 'Linear regression models the relationship between dependent variable Y and independent predictor X via hypothesis: h_θ(x) = θ_0 + θ_1 * x. Parameters θ are iteratively updated in the direction of negative gradient of the loss function.',
    formula: 'Cost Function J(θ) = (1/2m) * Σ(h_θ(x_i) - y_i)^2 | θ_j := θ_j - α * (∂J/∂θ_j)',
    apparatus: [
      { id: 'scikit_learn_runner', name: 'Scikit-Learn / NumPy ML Runtime Engine', count: 1 },
      { id: 'scatter_plot_canvas', name: 'Interactive 2D Regression Plotter & Loss Surface', count: 1 }
    ],
    defaultParameters: {
      supplyVoltage: 10.0,
      resistanceOhms: 200,
      tolerancePercent: 5.0
    },
    parameterControls: [
      { id: 'supplyVoltage', label: 'Dataset Feature Scale (X)', min: 1.0, max: 20.0, step: 1.0, unit: '' },
      { id: 'resistanceOhms', label: 'Target Proportionality Slope (θ)', min: 50, max: 500, step: 25, unit: '' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Load the 2D feature dataset representing engineering sensor calibration data.' },
      { step: 2, instruction: 'Initialize model weights θ_0 = 0 and θ_1 = 0. Observe high initial Mean Squared Error.' },
      { step: 3, instruction: 'Perform gradient descent iterations and observe regression line converging onto data points.' }
    ],
    observationColumns: [
      { key: 'epoch', label: 'Epoch', unit: '#' },
      { key: 'weightTheta1', label: 'Slope θ1', unit: '' },
      { key: 'biasTheta0', label: 'Bias θ0', unit: '' },
      { key: 'mseLoss', label: 'MSE Loss J(θ)', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'What happens if the learning rate α is chosen too large or too small?',
        modelAnswer: 'If α is too small, gradient descent converges excruciatingly slowly. If α is too large, gradient descent may overshoot the global minimum, fail to converge, or even diverge towards infinity.'
      }
    ]
  },

  // =========================================================================
  // 11. CIVIL ENGINEERING (CE102 / BS120)
  // =========================================================================
  {
    id: 'civil_concrete_slump',
    branch: 'civil',
    branchName: 'Civil & Structural Engineering',
    subject: 'Civil Engineering Workshop & Concrete Lab (CE102)',
    title: 'Workability Assessment of Fresh Concrete using Standard Slump Cone Test',
    semester: '1st / 2nd Semester',
    regulation: 'GPREC Scheme 2026',
    difficulty: 'Fundamental',
    estimatedTimeMin: 20,
    engine: 'civil_concrete_slump',
    objective: 'To determine the workability and consistency of fresh concrete mix using a standard metallic slump cone apparatus (IS: 1199 - 1959).',
    theory: 'Slump test measures the subsidence of fresh concrete under gravity after the supporting metallic cone mould is removed. High slump indicates high workability (pumpable concrete), while low slump indicates stiff dry mix suitable for mass foundations.',
    formula: 'Slump Value (mm) = Initial Cone Height (300 mm) - Subsidence Height (mm)',
    apparatus: [
      { id: 'slump_cone_mould', name: 'Standard Metallic Slump Cone (Top 100mm, Base 200mm, Height 300mm)', count: 1 },
      { id: 'tamping_rod', name: 'Bullet-Nosed Steel Tamping Rod (16mm diameter, 600mm long)', count: 1 }
    ],
    defaultParameters: {
      appliedLoadKn: 10.0,
      gaugeDiameterMm: 10.0,
      gaugeLengthMm: 50.0,
      material: 'mild_steel'
    },
    parameterControls: [
      { id: 'appliedLoadKn', label: 'Water-Cement Ratio (w/c)', min: 0.35, max: 0.65, step: 0.05, unit: '' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Clean the interior surface of the slump cone and apply thin coat of mould oil.' },
      { step: 2, instruction: 'Place the cone on a smooth, non-absorbent horizontal metallic base plate.' },
      { step: 3, instruction: 'Fill the mould in 4 equal layers, rodding each layer 25 times with the bullet-nosed tamping rod.' },
      { step: 4, instruction: 'Carefully lift the cone vertically upwards without disturbing the concrete.' },
      { step: 5, instruction: 'Measure the height difference between the top of the mould and the highest point of the subsided concrete.' }
    ],
    observationColumns: [
      { key: 'trialNo', label: 'Trial', unit: '#' },
      { key: 'waterCementRatio', label: 'w/c Ratio', unit: '' },
      { key: 'slumpValueMm', label: 'Slump (mm)', unit: 'mm' },
      { key: 'slumpType', label: 'Pattern Type', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'Differentiate between True Slump, Shear Slump, and Collapse Slump.',
        modelAnswer: 'True Slump represents uniform vertical subsidence without tipping. Shear Slump occurs when half the cone shears off laterally, indicating lack of mix cohesion. Collapse Slump occurs when the entire mix completely flattens out, indicating excessive water-cement ratio.'
      }
    ]
  },

  // =========================================================================
  // 12. IOT & EMBEDDED SYSTEMS (ME212)
  // =========================================================================
  {
    id: 'iot_ultrasonic_telemetry',
    branch: 'iot_embedded',
    branchName: 'IoT & Embedded Systems',
    subject: 'Embedded Systems & IoT Lab (ME212)',
    title: 'Non-Contact Distance Telemetry using Ultrasonic Sensor (HC-SR04) & Arduino',
    semester: '4th Semester',
    regulation: 'GPREC Scheme 2023',
    difficulty: 'Fundamental',
    estimatedTimeMin: 20,
    engine: 'iot_ultrasonic_telemetry',
    objective: 'To interface an HC-SR04 ultrasonic sensor with an Arduino microcontroller, measure acoustic echo transit time, and compute obstacle distance in centimeters.',
    theory: 'The HC-SR04 emits an 8-cycle 40 kHz ultrasonic burst upon receiving a 10 µs trigger pulse. The acoustic wave bounces off obstacles and reflects back. The duration of the high pulse on the Echo pin is proportional to distance: Distance = (Time * Speed of Sound) / 2.',
    formula: 'Distance (cm) = (Echo Time in µs * 0.0343 cm/µs) / 2',
    apparatus: [
      { id: 'arduino_uno', name: 'Arduino Uno R3 Microcontroller Board', count: 1 },
      { id: 'hc_sr04_sensor', name: 'HC-SR04 Ultrasonic Distance Sensor Module', count: 1 },
      { id: 'breadboard_jumper', name: 'Breadboard and Jumper Wires', count: 1 }
    ],
    defaultParameters: {
      obstacleDistanceCm: 25.0
    },
    parameterControls: [
      { id: 'obstacleDistanceCm', label: 'Physical Obstacle Distance (cm)', min: 2.0, max: 200.0, step: 5.0, unit: 'cm' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Connect HC-SR04 Vcc to Arduino 5V, GND to GND, Trig to Pin 9, and Echo to Pin 10.' },
      { step: 2, instruction: 'Send a 10 µs high trigger pulse from Digital Pin 9.' },
      { step: 3, instruction: 'Measure high pulse duration on Echo Pin 10 using pulseIn() function.' },
      { step: 4, instruction: 'Compute distance = (duration * 0.0343) / 2 and print results to Serial Monitor.' }
    ],
    observationColumns: [
      { key: 'readingNo', label: 'Reading', unit: '#' },
      { key: 'echoDurationUs', label: 'Echo Time (µs)', unit: 'µs' },
      { key: 'calculatedDistanceCm', label: 'Distance (cm)', unit: 'cm' },
      { key: 'actualDistanceCm', label: 'Actual Distance', unit: 'cm' }
    ],
    vivaQuestions: [
      {
        question: 'Why is the echo pulse duration divided by 2 when computing distance?',
        modelAnswer: 'Because the ultrasonic acoustic wave travels from the transmitter to the obstacle, reflects, and travels back to the receiver—covering twice the one-way distance.'
      }
    ]
  },

  // =========================================================================
  // 13. COMMUNICATION ENGINEERING (EC210)
  // =========================================================================
  {
    id: 'comm_am_modulation',
    branch: 'communications',
    branchName: 'Communication Engineering',
    subject: 'Analog & Digital Communications Lab (EC210)',
    title: 'Amplitude Modulation (AM) Generation & Envelope Demodulation Spectrum',
    semester: '4th Semester',
    regulation: 'GPREC Scheme 2023',
    difficulty: 'Intermediate',
    estimatedTimeMin: 25,
    engine: 'comm_am_modulation',
    objective: 'To generate an Amplitude Modulated (AM-DSB-FC) waveform for varying modulation indices (m < 1, m = 1, m > 1) and recover original message signal using diode envelope detector.',
    theory: 'In AM, the instantaneous amplitude of high-frequency carrier wave c(t) = Ac*cos(2π fc t) is varied linearly with message signal m(t) = Am*cos(2π fm t). Modulation index m = Am / Ac determines whether signal is under-modulated or over-modulated.',
    formula: 's(t) = Ac * [1 + m * cos(2π fm t)] * cos(2π fc t) | m = (Vmax - Vmin) / (Vmax + Vmin)',
    apparatus: [
      { id: 'function_generator_dual', name: 'Dual Channel RF Function Generator (Carrier & Message)', count: 1 },
      { id: 'oscilloscope_dso', name: 'Digital Storage Oscilloscope (DSO 100MHz)', count: 1 },
      { id: 'am_trainer_kit', name: 'Balanced Modulator & Diode Detector Kit', count: 1 }
    ],
    defaultParameters: {
      supplyVoltage: 5.0,
      resistanceOhms: 100,
      tolerancePercent: 5.0
    },
    parameterControls: [
      { id: 'supplyVoltage', label: 'Message Amplitude Am (V)', min: 1.0, max: 10.0, step: 0.5, unit: 'V' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Set high-frequency carrier signal fc = 100 kHz, Ac = 5.0 V on Channel 1.' },
      { step: 2, instruction: 'Set low-frequency audio message signal fm = 1 kHz, Am = 2.5 V on Channel 2.' },
      { step: 3, instruction: 'Observe modulated AM envelope on DSO Channel 1. Measure Vmax and Vmin.' },
      { step: 4, instruction: 'Verify modulation index m = (Vmax - Vmin) / (Vmax + Vmin) = 0.5 (Under-modulation).' }
    ],
    observationColumns: [
      { key: 'trial', label: 'Trial', unit: '#' },
      { key: 'amVolts', label: 'Am (V)', unit: 'V' },
      { key: 'vMax', label: 'V_max', unit: 'V' },
      { key: 'vMin', label: 'V_min', unit: 'V' },
      { key: 'modulationIndex', label: 'Modulation Index (m)', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'What is the consequence of over-modulation (m > 1) in Amplitude Modulation?',
        modelAnswer: 'When m > 1, the carrier envelope crosses zero, leading to 180° phase reversals. Conventional diode envelope detectors cannot track the phase inversion, resulting in severe non-linear audio distortion (carrier clipping).'
      }
    ]
  },

  // =========================================================================
  // 14. ENGINEERING PHYSICS — OPTICAL FIBER (BS110 / BS112)
  // =========================================================================
  {
    id: 'phys_optical_fiber',
    branch: 'physics',
    branchName: 'Engineering Physics',
    subject: 'Physics Lab for Advanced Computing & ECE (BS110 / BS112)',
    title: 'Numerical Aperture (NA) & Acceptance Angle Determination of Optical Fiber',
    semester: '1st / 2nd Semester',
    regulation: 'GPREC Scheme 2026',
    difficulty: 'Fundamental',
    estimatedTimeMin: 20,
    engine: 'physics_laser_diffraction',
    objective: 'To determine the Numerical Aperture (NA), light gathering capacity, and acceptance angle θ_a of a step-index multimode glass/plastic optical fiber.',
    theory: 'Numerical Aperture is a dimensionless figure characterizing the range of angles over which the optical system can accept light: NA = sin(θ_a) = sqrt(n1^2 - n2^2) where n1 is core refractive index and n2 is cladding refractive index.',
    formula: 'NA = D / (2 * sqrt(L^2 + (D/2)^2)) | Acceptance Angle θ_a = arcsin(NA)',
    apparatus: [
      { id: 'laser_source_fiber', name: 'Semiconductor Diode Laser (650nm Red)', count: 1 },
      { id: 'fiber_jig', name: 'Step-Index Multimode Patch Cord & Jig Stand', count: 1 },
      { id: 'screen_target', name: 'Calibrated Circular Screen with Millimeter Rings', count: 1 }
    ],
    defaultParameters: {
      screenDistanceCm: 5.0,
      linesPerMm: 100
    },
    parameterControls: [
      { id: 'screenDistanceCm', label: 'Screen Distance L (cm)', min: 2.0, max: 20.0, step: 1.0, unit: 'cm' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Couple 650nm laser beam into input optical fiber adapter.' },
      { step: 2, instruction: 'Position the circular measurement screen at distance L = 5.0 cm from output fiber tip.' },
      { step: 3, instruction: 'Measure spot diameter D of the emergent cone of light on concentric grid.' },
      { step: 4, instruction: 'Calculate NA = D / (2 * sqrt(L^2 + (D/2)^2)) and verify fiber acceptance angle.' }
    ],
    observationColumns: [
      { key: 'readingNo', label: 'Reading', unit: '#' },
      { key: 'distanceL', label: 'Distance L', unit: 'cm' },
      { key: 'spotDiameterD', label: 'Spot Diameter D', unit: 'cm' },
      { key: 'numAperture', label: 'Calculated NA', unit: '' },
      { key: 'acceptanceAngle', label: 'Acceptance Angle θa', unit: 'deg' }
    ],
    vivaQuestions: [
      {
        question: 'What is the physical meaning of Numerical Aperture in an optical fiber?',
        modelAnswer: 'Numerical Aperture represents the light-gathering capacity of the fiber. A higher NA allows more light to be coupled into the core from a divergent source, governed by the refractive index difference between core and cladding.'
      }
    ]
  },

  // =========================================================================
  // 15. ENGINEERING CHEMISTRY — CONDUCTOMETRIC TITRATION (BS116 / BS118)
  // =========================================================================
  {
    id: 'chem_conductometry',
    branch: 'chemistry',
    branchName: 'Engineering Chemistry',
    subject: 'Chemistry Lab for EEE & ECE (BS116 / BS118)',
    title: 'Conductometric Titration of Strong Acid with Strong Base (HCl vs NaOH)',
    semester: '1st / 2nd Semester',
    regulation: 'GPREC Scheme 2026',
    difficulty: 'Intermediate',
    estimatedTimeMin: 25,
    engine: 'chemistry_titration',
    objective: 'To determine the concentration and strength of a given hydrochloric acid (HCl) solution by conductometric titration using standard 0.1 N sodium hydroxide (NaOH).',
    theory: 'The electrical conductance of an electrolytic solution depends on the number and mobility of ions. Fast-moving H+ ions (mobility 350 S.cm2/mol) are replaced by slower Na+ ions (50 S.cm2/mol), causing conductance to drop until the equivalence point, after which excess OH- ions cause conductance to sharply rise, forming a V-shaped curve.',
    formula: 'N1 * V1 (Acid) = N2 * V2 (Base) | Strength of HCl = Normality * 36.5 g/L',
    apparatus: [
      { id: 'digital_conductometer', name: 'Digital Conductivity Meter & Dip-Type Cell', count: 1 },
      { id: 'magnetic_stirrer', name: 'Magnetic Stirrer with Teflon Pellet', count: 1 },
      { id: 'burette_50ml', name: 'Class A 50mL Burette & Stand', count: 1 }
    ],
    defaultParameters: {
      volumeBaseAdded_mL: 0.0,
      analyteAcidVolume_mL: 25.0
    },
    parameterControls: [
      { id: 'volumeBaseAdded_mL', label: 'Dispense 0.1N NaOH (mL)', min: 0.0, max: 35.0, step: 0.5, unit: 'mL' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Pipette 25 mL of unknown HCl into 100 mL beaker and immerse conductivity cell.' },
      { step: 2, instruction: 'Record initial conductance at 0.0 mL titrant addition.' },
      { step: 3, instruction: 'Add 0.5 mL of 0.1N NaOH, stir gently, and record conductance at each increment.' },
      { step: 4, instruction: 'Plot Conductance vs Volume of NaOH and find the intersection point representing the neutralization endpoint.' }
    ],
    observationColumns: [
      { key: 'volNaOH', label: 'V_NaOH (mL)', unit: 'mL' },
      { key: 'conductance', label: 'Conductance (mS/cm)', unit: 'mS/cm' },
      { key: 'phReading', label: 'pH Value', unit: '' },
      { key: 'species', label: 'Dominant Ions', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'Why does conductance decrease initially during titration of HCl with NaOH?',
        modelAnswer: 'Because highly mobile H+ ions (ionic mobility ~350) are neutralized and replaced by less mobile Na+ ions (ionic mobility ~50), reducing the total electrical conductivity of the solution.'
      }
    ]
  },

  // =========================================================================
  // 16. ELECTRONICS — ZENER VOLTAGE REGULATOR (EC204)
  // =========================================================================
  {
    id: 'ece_zener_regulator',
    branch: 'electronics',
    branchName: 'Electronics & Communication',
    subject: 'Electronic Devices & Circuits Lab (EC204)',
    title: 'Zener Diode Characteristics & DC Voltage Regulation under Varying Load',
    semester: '3rd Semester',
    regulation: 'GPREC Scheme 2023',
    difficulty: 'Intermediate',
    estimatedTimeMin: 25,
    engine: 'diode_characteristics',
    objective: 'To plot the reverse breakdown characteristic of a Zener diode (5.1V) and evaluate line regulation and load regulation.',
    theory: 'In reverse bias beyond the breakdown knee voltage Vz, the Zener diode maintains an almost constant terminal voltage across wide variations in current, operating via quantum mechanical tunneling (Zener breakdown) or impact ionization (Avalanche breakdown).',
    formula: 'Line Regulation = ΔVL / ΔVin | Load Regulation = (V_no_load - V_full_load) / V_full_load * 100%',
    apparatus: [
      { id: 'zener_diode', name: 'Zener Diode 1N4733A (5.1V / 1W)', count: 1 },
      { id: 'dc_power_supply', name: 'Regulated DC Power Supply (0-30V)', count: 1 },
      { id: 'decade_resistance_box', name: 'Decade Resistance Box (Load RL)', count: 1 }
    ],
    defaultParameters: {
      supplyVoltage: 8.0,
      seriesResistance: 470,
      isGermanium: false
    },
    parameterControls: [
      { id: 'supplyVoltage', label: 'Unregulated DC Input Vin (V)', min: 0.0, max: 20.0, step: 1.0, unit: 'V' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Connect the 1N4733A Zener in reverse bias with a 470Ω current-limiting resistor.' },
      { step: 2, instruction: 'Vary input voltage Vin from 0V to 15V and observe output voltage VL.' },
      { step: 3, instruction: 'Verify that beyond Vin > 5.6V, VL remains pinned at 5.1V nominal.' }
    ],
    observationColumns: [
      { key: 'vin', label: 'Vin (V)', unit: 'V' },
      { key: 'vl', label: 'V_out (V)', unit: 'V' },
      { key: 'iz', label: 'Iz (mA)', unit: 'mA' },
      { key: 'pZener', label: 'P_z (mW)', unit: 'mW' }
    ],
    vivaQuestions: [
      {
        question: 'What is the primary physical distinction between Zener breakdown and Avalanche breakdown?',
        modelAnswer: 'Zener breakdown occurs in heavily doped junctions at low reverse voltages (< 6V) due to direct quantum tunneling of valence electrons. Avalanche breakdown occurs in lightly doped junctions at higher voltages (> 6V) where thermally generated carriers gain enough kinetic energy to knock out valence electrons via impact ionization.'
      }
    ]
  },

  // =========================================================================
  // 17. DIGITAL ELECTRONICS — BINARY ADDER / SUBTRACTOR (EC205)
  // =========================================================================
  {
    id: 'dig_adder_subtractor',
    branch: 'digital_electronics',
    branchName: 'Digital Electronics & Logic',
    subject: 'Digital Circuits & Signal Simulation Lab (EC205)',
    title: 'Design & Verification of Binary Half Adder, Full Adder & Subtractor Circuits',
    semester: '3rd Semester',
    regulation: 'GPREC Scheme 2023',
    difficulty: 'Fundamental',
    estimatedTimeMin: 20,
    engine: 'digital_logic',
    objective: 'To construct and verify the truth table of Half Adder and Full Adder circuits using basic and universal logic gates (7486 XOR, 7408 AND, 7432 OR).',
    theory: 'A Full Adder adds three 1-bit binary numbers (A, B, and Carry-In Cin) to produce Sum = A ⊕ B ⊕ Cin and Carry-Out Cout = (A · B) + (Cin · (A ⊕ B)).',
    formula: 'Sum = A ⊕ B ⊕ Cin | Carry = (A · B) + Cin · (A ⊕ B)',
    apparatus: [
      { id: 'ic_7486', name: '7486 Quad 2-Input XOR Gate IC', count: 1 },
      { id: 'ic_7408', name: '7408 Quad 2-Input AND Gate IC', count: 1 },
      { id: 'ic_7432', name: '7432 Quad 2-Input OR Gate IC', count: 1 }
    ],
    defaultParameters: {
      inputA: 1,
      inputB: 1,
      gateType: 'XOR'
    },
    parameterControls: [
      { id: 'inputA', label: 'Logic Input A (0 or 1)', min: 0, max: 1, step: 1, unit: '' },
      { id: 'inputB', label: 'Logic Input B (0 or 1)', min: 0, max: 1, step: 1, unit: '' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Insert 7486 and 7408 ICs onto the digital trainer breadboard.' },
      { step: 2, instruction: 'Wire Input A to pin 1 and Input B to pin 2 of 7486 (XOR).' },
      { step: 3, instruction: 'Verify Sum = A ⊕ B and Carry = A · B for all 4 binary input combinations (00, 01, 10, 11).' }
    ],
    observationColumns: [
      { key: 'inputA', label: 'Input A', unit: '' },
      { key: 'inputB', label: 'Input B', unit: '' },
      { key: 'sum', label: 'Sum (S)', unit: '' },
      { key: 'carry', label: 'Carry (C)', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'Why can a half adder not be used directly to add multi-bit binary numbers?',
        modelAnswer: 'Because a half adder only has two inputs (A and B) and cannot accept a carry bit generated from the preceding lower significant bit position. Multi-bit addition requires Full Adders with three inputs (A, B, and Cin).'
      }
    ]
  },

  // =========================================================================
  // 18. MECHANICAL — TORSION OF CIRCULAR SHAFTS (ME204)
  // =========================================================================
  {
    id: 'mech_torsion_test',
    branch: 'mechanical',
    branchName: 'Mechanical Engineering',
    subject: 'Mechanics of Solids and Materials Science Lab (ME204)',
    title: 'Torsion Testing of Mild Steel Shaft & Determination of Modulus of Rigidity (G)',
    semester: '3rd Semester',
    regulation: 'GPREC Scheme 2023',
    difficulty: 'Intermediate',
    estimatedTimeMin: 25,
    engine: 'mechanical_utm',
    objective: 'To determine the Modulus of Rigidity (G) and shear yield strength of a circular mild steel specimen by subjecting it to pure torsion on a Torsion Testing Machine.',
    theory: 'The torsion equation states: T / J = τ / r = (G * θ) / L, where T is applied torque, J is polar moment of inertia (π * d^4 / 32), τ is shear stress, G is modulus of rigidity, θ is angle of twist in radians, and L is gauge length.',
    formula: 'Modulus of Rigidity G = (T * L) / (J * θ) | J = π * d^4 / 32',
    apparatus: [
      { id: 'torsion_machine', name: 'Digital Torsion Testing Machine (200 N.m Capacity)', count: 1 },
      { id: 'troptometer', name: 'Angle of Twist Troptometer & Vernier Caliper', count: 1 }
    ],
    defaultParameters: {
      appliedLoadKn: 25.0,
      gaugeDiameterMm: 12.0,
      gaugeLengthMm: 150.0,
      material: 'mild_steel'
    },
    parameterControls: [
      { id: 'appliedLoadKn', label: 'Applied Torque T (N.m)', min: 0.0, max: 150.0, step: 5.0, unit: 'N.m' }
    ],
    guidedSteps: [
      { step: 1, instruction: 'Measure diameter and effective gauge length of circular specimen with vernier caliper.' },
      { step: 2, instruction: 'Mount specimen firmly in drive chuck and torque measurement chuck.' },
      { step: 3, instruction: 'Apply torque in gradual increments and record the angle of twist θ in degrees.' },
      { step: 4, instruction: 'Plot Torque (T) vs Angle of Twist (θ) and compute the slope to extract Modulus of Rigidity G.' }
    ],
    observationColumns: [
      { key: 'readingNo', label: 'Reading', unit: '#' },
      { key: 'torqueNm', label: 'Torque (N.m)', unit: 'N.m' },
      { key: 'angleTwistDeg', label: 'Twist (deg)', unit: 'deg' },
      { key: 'shearStressMpa', label: 'τ (MPa)', unit: 'MPa' },
      { key: 'shearStrain', label: 'Shear Strain γ', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'Why do ductile materials fail along a 90° plane under pure torsion, whereas brittle materials fail at 45°?',
        modelAnswer: 'Ductile materials are weakest in shear, so they fail along the transverse plane of maximum shear stress (90° to axis). Brittle materials are weakest in tension, so they fail along helical planes of maximum principal tensile stress oriented at 45° to the shaft axis.'
      }
    ]
  }
];

import { GPREC_LABORATORY_MANIFEST } from '../../data/gprecSyllabusManifest.js';

/**
 * Converts a prescribed experiment entry from GPREC_LABORATORY_MANIFEST
 * into a rich, fully populated Interactive Lab Experiment object with its designated workbench engine.
 */
export function convertManifestExpToCatalogItem(lab, match) {
  const labNameLower = (lab.name || '').toLowerCase();
  const expTitleLower = (match.title || '').toLowerCase();

  let branch = 'computer_science';
  let branchName = 'Computer Science & Engineering';
  let engine = 'cs_search_sorting';

  if (labNameLower.includes('physics') || lab.code.startsWith('BS10') || lab.code === 'BS110' || lab.code === 'BS112') {
    branch = 'physics';
    branchName = 'Engineering Physics';
    engine = 'physics_laser_diffraction';
  } else if (labNameLower.includes('chemistry') || lab.code.startsWith('BS114') || lab.code.startsWith('BS116') || lab.code.startsWith('BS118') || lab.code.startsWith('BS120') || lab.code.startsWith('BS122')) {
    branch = 'chemistry';
    branchName = 'Engineering Chemistry';
    engine = (expTitleLower.includes('edta') || expTitleLower.includes('hardness')) ? 'chemistry_edta' : 'chemistry_titration';
  } else if (labNameLower.includes('operating systems') || lab.code === 'CS209') {
    branch = 'operating_systems';
    branchName = 'Operating Systems';
    engine = 'os_cpu_scheduling';
  } else if (labNameLower.includes('database') || lab.code === 'CS210') {
    branch = 'dbms';
    branchName = 'Database Management Systems';
    engine = 'dbms_sql_queries';
  } else if (labNameLower.includes('machine learning') || lab.code === 'CM203' || lab.code === 'CS211') {
    branch = 'ai_ml';
    branchName = 'AI & Machine Learning';
    engine = 'ai_linear_regression';
  } else if (labNameLower.includes('fluid') || lab.code === 'ME210' || lab.code === 'ME207') {
    branch = 'mechanical';
    branchName = 'Mechanical Engineering';
    engine = 'fluid_venturimeter';
  } else if (labNameLower.includes('digital') || labNameLower.includes('logic') || lab.code === 'EC205') {
    branch = 'digital_electronics';
    branchName = 'Digital Electronics';
    engine = 'digital_logic';
  } else if (labNameLower.includes('embedded') || labNameLower.includes('iot') || lab.code === 'ME212') {
    branch = 'iot_embedded';
    branchName = 'IoT & Embedded Systems';
    engine = 'iot_ultrasonic_telemetry';
  } else if (labNameLower.includes('communication') || lab.code === 'EC210') {
    branch = 'communications';
    branchName = 'Communication Engineering';
    engine = 'comm_am_modulation';
  } else if (labNameLower.includes('civil') || lab.code === 'CE102') {
    branch = 'civil';
    branchName = 'Civil Engineering';
    engine = 'civil_concrete_slump';
  } else if (labNameLower.includes('solids') || labNameLower.includes('materials') || lab.code === 'ME204' || labNameLower.includes('manufacturing') || lab.code === 'ME211' || lab.code === 'ME102' || lab.code === 'ME103' || lab.code === 'ME205') {
    branch = 'mechanical';
    branchName = 'Mechanical Engineering';
    engine = 'mechanical_utm';
  } else if (labNameLower.includes('electronic devices') || lab.code === 'EC204' || lab.code === 'EC209') {
    branch = 'electronics';
    branchName = 'Electronics & Communication';
    engine = 'diode_characteristics';
  } else if (labNameLower.includes('electrical') || lab.code === 'EE101' || lab.code === 'EE103') {
    branch = 'electrical';
    branchName = 'Electrical Engineering';
    engine = 'circuit_ohms_law';
  } else if (lab.code === 'CS101') {
    branch = 'ai_ml';
    branchName = 'AI & Machine Learning';
    engine = 'ai_linear_regression';
  } else {
    branch = 'computer_science';
    branchName = 'Computer Science & Engineering';
    engine = 'cs_search_sorting';
  }

  const defaultParamMap = {
    'circuit_ohms_law': { supplyVoltage: 5.0, resistanceOhms: 220, tolerancePercent: 5.0 },
    'diode_characteristics': { forwardBiasV: 0.7, diodeType: 'silicon', temperatureC: 25 },
    'chemistry_titration': { buretteVolume_mL: 25.0, acidConcentrationM: 0.1, indicator: 'phenolphthalein' },
    'chemistry_edta': { sampleVolume_mL: 50.0, edtaMolarity: 0.01, edtaTitre_mL: 18.5 },
    'physics_laser_diffraction': { laserWavelengthNm: 632.8, gratingPitchLinesPerMm: 500, screenDistanceCm: 100 },
    'mechanical_utm': { appliedLoadKn: 25.0, specimenDiameterMm: 10.0, gaugeLengthMm: 50.0, material: 'mild_steel' },
    'cs_search_sorting': { target: 44, algorithm: expTitleLower.includes('avl') ? 'avl_tree' : expTitleLower.includes('red-black') ? 'red_black_tree' : expTitleLower.includes('dsu') ? 'dsu' : 'binary', searchKey: 44 },
    'os_cpu_scheduling': { algorithm: 'round_robin', timeQuantum: 2 },
    'dbms_sql_queries': { queryType: 'JOIN' },
    'ai_linear_regression': { learningRate: 0.01, epochs: 25 },
    'civil_concrete_slump': { waterCementRatio: 0.50 },
    'fluid_venturimeter': { inletPressureKPa: 120, throatPressureKPa: 95, flowRateLps: 4.5 },
    'digital_logic': { inputA: 1, inputB: 0, gateType: 'NAND' },
    'iot_ultrasonic_telemetry': { obstacleDistanceCm: 25.0 },
    'comm_am_modulation': { messageAmplitude: 2.5, carrierAmplitude: 5.0 }
  };

  return {
    id: match.id,
    courseCode: lab.code,
    labId: lab.id,
    branch,
    branchName,
    subject: `${lab.name} (${lab.code})`,
    title: `${match.no}. ${match.title}`,
    rawTitle: match.title,
    experimentNumber: match.no,
    semester: lab.semester,
    year: lab.year,
    regulation: lab.regulation === 'scheme_2026' ? 'GPREC Scheme 2026' : 'GPREC Scheme 2023',
    difficulty: 'Prescribed University Lab',
    estimatedTimeMin: 25,
    engine,
    objective: `To experimentally implement and verify: ${match.title} as prescribed in ${lab.name} (${lab.code}) for ${lab.branchName}.`,
    theory: `Official GPREC Autonomous curriculum practical study of ${match.title}. Students explore theoretical fundamentals, observe live simulated telemetry, calculate characteristics, and record observations into the institutional lab record.`,
    formula: lab.syllabusPage ? `GPREC Syllabus Reference: p. ${lab.syllabusPage} | Course Code: ${lab.code}` : `Standard Autonomous Engineering Syllabus Specification`,
    apparatus: [
      { id: 'virtual_workstation', name: 'Lumixora High-Fidelity Simulation Workstation', count: 1 },
      { id: 'interactive_instruments', name: 'Digital Measurement & Telemetry Instruments', count: 1 },
      { id: 'university_syllabus', name: `GPREC ${lab.code} Lab Manual & Experiment Guide`, count: 1 }
    ],
    defaultParameters: defaultParamMap[engine] || { supplyVoltage: 5.0, resistanceOhms: 220 },
    parameterControls: [
      { id: 'primaryControl', label: 'Primary Control Input', min: 1, max: 100, step: 1, unit: '' }
    ],
    guidedSteps: [
      { step: 1, instruction: `Initialize the ${lab.shortName || lab.name} workstation for Experiment ${match.no}.` },
      { step: 2, instruction: `Configure the operational parameters according to the laboratory manual.` },
      { step: 3, instruction: `Execute the simulation run and record the telemetry readings into the observation table.` },
      { step: 4, instruction: `Analyze the result, plot the characteristic curve, and generate the laboratory record.` }
    ],
    observationColumns: [
      { key: 'readingNo', label: 'Trial', unit: '#' },
      { key: 'primaryInput', label: 'Input Parameter', unit: 'Unit' },
      { key: 'measuredOutput', label: 'Measured Output', unit: 'Telemetry' },
      { key: 'theoreticalValue', label: 'Theoretical Ref', unit: 'Standard' },
      { key: 'errorPercent', label: '% Error', unit: '%' }
    ],
    vivaQuestions: [
      {
        question: `What is the principal objective of ${match.title}?`,
        modelAnswer: `The experiment aims to validate the theoretical principles of ${match.title} through practical measurement, observation of state transitions, and error verification against analytical models.`
      },
      {
        question: `What are the major sources of experimental error in this ${lab.name} procedure?`,
        modelAnswer: `Typical experimental errors arise from instrument tolerance limits, quantization noise, ambient environmental variations, and observational parallax.`
      }
    ]
  };
}

// Cached unified experiment lookup
let _unifiedExperimentsCache = null;
let _unifiedExperimentsMap = null;

export function getAllUnifiedExperiments() {
  if (!_unifiedExperimentsCache) {
    const list = [...EXPERIMENT_CATALOG];
    const map = new Map();
    EXPERIMENT_CATALOG.forEach(e => map.set(e.id, e));

    for (const lab of GPREC_LABORATORY_MANIFEST) {
      for (const exp of lab.experiments || []) {
        if (!map.has(exp.id)) {
          const item = convertManifestExpToCatalogItem(lab, exp);
          map.set(exp.id, item);
          list.push(item);
        }
      }
    }
    _unifiedExperimentsCache = list;
    _unifiedExperimentsMap = map;
  }
  return _unifiedExperimentsCache;
}

/**
 * Filter catalog by branch (Supports all 246 university prescribed experiments)
 */
export function getExperimentsByBranch(branchId = 'all') {
  const all = getAllUnifiedExperiments();
  if (!branchId || branchId === 'all') return all;

  return all.filter(exp => {
    if (exp.branch === branchId) return true;
    const sLower = (exp.subject || '').toLowerCase();
    const bLower = (exp.branchName || '').toLowerCase();

    if (branchId === 'physics' && (sLower.includes('physics') || bLower.includes('physics'))) return true;
    if (branchId === 'chemistry' && (sLower.includes('chemistry') || bLower.includes('chemistry'))) return true;
    if (branchId === 'computer_science' && (exp.branch === 'operating_systems' || exp.branch === 'dbms' || sLower.includes('python') || sLower.includes('data structures') || sLower.includes('java') || sLower.includes('operating') || sLower.includes('database'))) return true;
    if (branchId === 'ai_ml' && (exp.branch === 'ai_ml' || sLower.includes('machine learning') || sLower.includes('ai tools') || sLower.includes('computing'))) return true;
    if (branchId === 'electronics' && (exp.branch === 'digital_electronics' || exp.branch === 'communications' || sLower.includes('electronic') || sLower.includes('signal') || sLower.includes('communication'))) return true;
    if (branchId === 'electrical' && (exp.branch === 'electrical' || sLower.includes('electrical'))) return true;
    if (branchId === 'mechanical' && (exp.branch === 'mechanical' || sLower.includes('mechanical') || sLower.includes('fluid') || sLower.includes('materials') || sLower.includes('workshop'))) return true;
    if (branchId === 'civil' && (exp.branch === 'civil' || sLower.includes('civil'))) return true;
    if (branchId === 'operating_systems' && (exp.branch === 'operating_systems' || sLower.includes('operating'))) return true;
    if (branchId === 'dbms' && (exp.branch === 'dbms' || sLower.includes('database'))) return true;
    if (branchId === 'digital_electronics' && (exp.branch === 'digital_electronics' || sLower.includes('digital'))) return true;
    if (branchId === 'iot_embedded' && (exp.branch === 'iot_embedded' || sLower.includes('embedded') || sLower.includes('iot'))) return true;
    if (branchId === 'communications' && (exp.branch === 'communications' || sLower.includes('communication'))) return true;

    return false;
  });
}

/**
 * Get specific experiment by id (Catalog + All 246 Prescribed Syllabus Experiments)
 */
export function getExperimentById(id) {
  if (!id) return EXPERIMENT_CATALOG[0];
  getAllUnifiedExperiments(); // Ensure cache is populated
  if (_unifiedExperimentsMap && _unifiedExperimentsMap.has(id)) {
    return _unifiedExperimentsMap.get(id);
  }
  return EXPERIMENT_CATALOG[0];
}
