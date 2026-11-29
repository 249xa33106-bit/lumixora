/**
 * labCurriculumCatalog.js
 * Lumixora Virtual Labs — Universal Curriculum & Multidisciplinary Experiment Catalog
 * 
 * Maps experiments across 20+ Engineering Disciplines, University Regulations (R20, R23, AICTE Model),
 * branches, observation schemas, rubrics, and viva examination vaults.
 */

export const ENGINEERING_BRANCHES = [
  { id: 'all', name: 'All Disciplines', icon: 'Sparkles', color: '#06B6D4' },
  { id: 'electrical', name: 'Electrical Engineering (EEE)', icon: 'Zap', color: '#F59E0B' },
  { id: 'electronics', name: 'Electronics & Communication (ECE)', icon: 'CircuitBoard', color: '#EC4899' },
  { id: 'physics', name: 'Engineering Physics', icon: 'Atom', color: '#8B5CF6' },
  { id: 'chemistry', name: 'Engineering Chemistry', icon: 'Beaker', color: '#10B981' },
  { id: 'digital_electronics', name: 'Digital Electronics & Logic', icon: 'Cpu', color: '#3B82F6' },
  { id: 'computer_science', name: 'Computer Science & Engineering (CSE)', icon: 'Code2', color: '#6366F1' },
  { id: 'ai_ml', name: 'AI & Machine Learning (AIML/AIDS)', icon: 'Brain', color: '#D946EF' },
  { id: 'mechanical', name: 'Mechanical Engineering', icon: 'Wrench', color: '#F97316' },
  { id: 'civil', name: 'Civil & Structural Engineering', icon: 'Layers', color: '#14B8A6' },
  { id: 'iot_embedded', name: 'IoT & Embedded Systems', icon: 'Radio', color: '#EAB308' },
  { id: 'robotics', name: 'Robotics & Automation', icon: 'Bot', color: '#EF4444' },
  { id: 'networks', name: 'Computer Networks', icon: 'Network', color: '#06B6D4' },
  { id: 'cybersecurity', name: 'Cybersecurity & Defense', icon: 'Shield', color: '#84CC16' },
  { id: 'dbms', name: 'Database Management Systems', icon: 'Database', color: '#A855F7' },
  { id: 'operating_systems', name: 'Operating Systems & Kernels', icon: 'Terminal', color: '#64748B' },
  { id: 'quantum', name: 'Quantum Computing', icon: 'Compass', color: '#6366F1' },
  { id: 'math', name: 'Engineering Mathematics', icon: 'Binary', color: '#0EA5E9' },
  { id: 'drawing', name: 'Engineering Drawing & CAD', icon: 'PenTool', color: '#F43F5E' },
  // Extensible branches
  { id: 'biotech', name: 'Biotechnology & Bio-Informatics', icon: 'Dna', color: '#10B981' },
  { id: 'aerospace', name: 'Aerospace Engineering', icon: 'Send', color: '#38BDF8' }
];

export const EXPERIMENT_CATALOG = [
  // --- 1. ELECTRICAL ENGINEERING (EEE) ---
  {
    id: 'eee_ohms_law',
    branch: 'electrical',
    branchName: 'Electrical Engineering',
    subject: 'Basic Electrical Engineering Lab (BEE)',
    title: 'Verification of Ohm\'s Law & V-I Characteristic of a Pure Resistor',
    semester: '1st / 2nd Semester',
    regulation: 'AICTE / R20 / R23 Core',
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
      },
      {
        question: 'What happens if a student connects an ammeter directly across the power supply in parallel?',
        modelAnswer: 'A catastrophic short circuit occurs! Because the ammeter internal shunt resistance is fractions of an ohm, massive current flows through it, immediately blowing the instrument fuse or burning the supply rail.'
      }
    ]
  },

  {
    id: 'eee_kvl_kcl',
    branch: 'electrical',
    branchName: 'Electrical Engineering',
    subject: 'Network Analysis & Circuit Theory Lab',
    title: 'Verification of Kirchhoff\'s Current Law (KCL) & Kirchhoff\'s Voltage Law (KVL)',
    semester: '2nd / 3rd Semester',
    regulation: 'AICTE Standard',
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
      { step: 4, instruction: 'Verify I1 - (I2 + I3) ≈ 0 within experimental tolerances.' },
      { step: 5, instruction: 'Measure individual voltage drops V1, V2, V3 across each resistor and confirm loop sum equals Vs.' }
    ],
    observationColumns: [
      { key: 'sno', label: 'S.No', unit: '#' },
      { key: 'supplyVoltage', label: 'Vs (V)', unit: 'V' },
      { key: 'currentI1', label: 'I_in (mA)', unit: 'mA' },
      { key: 'currentI2', label: 'I_out1 (mA)', unit: 'mA' },
      { key: 'currentI3', label: 'I_out2 (mA)', unit: 'mA' },
      { key: 'kclDelta', label: 'ΔI = I1 - (I2+I3)', unit: 'mA' }
    ],
    vivaQuestions: [
      {
        question: 'Which fundamental physical conservation principles underpin KCL and KVL?',
        modelAnswer: 'KCL is a direct manifestation of the Law of Conservation of Electric Charge (charge cannot accumulate indefinitely at a dimensionless node). KVL is a direct manifestation of the Law of Conservation of Energy in an electrostatic conservative field.'
      }
    ]
  },

  // --- 2. ELECTRONICS & COMMUNICATION (ECE) ---
  {
    id: 'ece_diode_characteristics',
    branch: 'electronics',
    branchName: 'Electronics & Communication',
    subject: 'Electronic Devices & Circuits Lab (EDC)',
    title: 'Forward & Reverse Bias V-I Characteristics of PN Junction Diode (1N4007)',
    semester: '2nd / 3rd Semester',
    regulation: 'AICTE / R20',
    difficulty: 'Fundamental',
    estimatedTimeMin: 25,
    engine: 'diode_characteristics',
    objective: 'To plot the forward and reverse bias V-I characteristic curves of a silicon PN junction diode and determine its knee / cut-in voltage (Vγ) and dynamic resistance (r_d).',
    theory: 'In forward bias, current remains negligible until the barrier potential (~0.7V for Silicon) is overcome, after which current increases exponentially per the Shockley equation. In reverse bias, only tiny minority carrier reverse saturation current (I_s) flows until breakdown.',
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
      { step: 2, instruction: 'Connect the cathode (silver banded end) back to the negative power rail.' },
      { step: 3, instruction: 'Vary voltage from 0.0V to 1.5V in small 0.1V steps, logging diode drop V_d and current I_d.' },
      { step: 4, instruction: 'Observe sharp exponential rise at ~0.68V - 0.72V knee.' }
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
        modelAnswer: 'Silicon has a larger forbidden energy bandgap (Eg = 1.1 eV at room temperature) compared to Germanium (Eg = 0.67 eV). Therefore, electrons in silicon require higher kinetic energy to overcome the depletion layer electrostatic potential barrier.'
      }
    ]
  },

  // --- 3. ENGINEERING CHEMISTRY ---
  {
    id: 'chem_acid_base_titration',
    branch: 'chemistry',
    branchName: 'Engineering Chemistry',
    subject: 'Engineering Chemistry Laboratory',
    title: 'Volumetric Estimation of HCl Concentration via Standard NaOH Titration',
    semester: '1st Semester',
    regulation: 'AICTE / Autonomous',
    difficulty: 'Fundamental',
    estimatedTimeMin: 25,
    engine: 'chemistry_titration',
    objective: 'To determine the exact normality and molarity of a strong hydrochloric acid (HCl) solution by titrating against a standard 0.1M sodium hydroxide (NaOH) solution using phenolphthalein indicator.',
    theory: 'In neutralization titration: H+(aq) + Cl-(aq) + Na+(aq) + OH-(aq) -> H2O(l) + NaCl(aq). At the equivalence point, the number of gram equivalents of acid equals the number of gram equivalents of base: N1 * V1 = N2 * V2.',
    formula: 'M_acid = (M_base * V_base) / V_acid | pH = -log10[H+]',
    apparatus: [
      { id: 'burette_assembly', name: '50mL Precision Burette with Stand', count: 1 },
      { id: 'digital_ph_meter', name: 'Glass Electrode pH Meter', count: 1 },
      { id: 'chemical_conical_flask', name: '250mL Borosilicate Conical Flask & Pipette', count: 1 }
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
      { step: 2, instruction: 'Add 2-3 drops of Phenolphthalein indicator. Observe the solution is crystal clear.' },
      { step: 3, instruction: 'Fill the burette with 0.1M NaOH solution and calibrate initial reading to 0.00 mL.' },
      { step: 4, instruction: 'Gradually add NaOH titrant while swirling. Notice transient pink flashes near 24 mL.' },
      { step: 5, instruction: 'Record the burette reading when a permanent faint pink color persists for 30 seconds.' }
    ],
    observationColumns: [
      { key: 'sno', label: 'S.No', unit: '#' },
      { key: 'volumeBaseAdded_mL', label: 'V_base Added (mL)', unit: 'mL' },
      { key: 'pH', label: 'Measured pH', unit: 'pH' },
      { key: 'solutionAppearance', label: 'Solution State & Indicator Color', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'Why does Phenolphthalein change color around pH 8.2-10 rather than exactly at neutral pH 7.0?',
        modelAnswer: 'Phenolphthalein is a weak organic acid (HIn). Its conjugate base (In-) is pink due to extended quinoid conjugation, while unionized HIn is colorless. The pKa of phenolphthalein is ~9.4, giving an active visual transition interval between pH 8.2 and 10.0, which perfectly overlaps the steep vertical equivalence pH inflection jump (pH 4 to 10) of strong acid-strong base titrations.'
      }
    ]
  },

  // --- 4. ENGINEERING PHYSICS ---
  {
    id: 'phys_laser_diffraction',
    branch: 'physics',
    branchName: 'Engineering Physics',
    subject: 'Engineering Physics Laboratory',
    title: 'Determination of Laser Wavelength & Grating Pitch via Optical Diffraction',
    semester: '1st Semester',
    regulation: 'AICTE / R20',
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
      { step: 3, instruction: 'Set the white observation screen at distance D = 100 cm from the grating.' },
      { step: 4, instruction: 'Measure central zero-order spot and lateral distances y_1, y_2 for 1st and 2nd order fringes.' },
      { step: 5, instruction: 'Calculate sin(θ) and deduce experimental wavelength λ.' }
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
        modelAnswer: 'A prism produces a spectrum by differential refraction (Snell\'s law), where violet deviates the most and red deviates the least. A grating produces a spectrum by diffraction and interference, yielding multiple spectra orders where red deviates the most and violet the least.'
      }
    ]
  },

  // --- 5. MECHANICAL ENGINEERING ---
  {
    id: 'mech_tensile_test_utm',
    branch: 'mechanical',
    branchName: 'Mechanical Engineering',
    subject: 'Strength of Materials & Metallurgy Lab',
    title: 'Tensile Stress-Strain Characterization of Mild Steel on 100kN UTM',
    semester: '3rd Semester',
    regulation: 'AICTE Core',
    difficulty: 'Advanced',
    estimatedTimeMin: 35,
    engine: 'mechanical_utm',
    objective: 'To conduct a uniaxial tensile test on a standard cylindrical mild steel specimen, plot the engineering stress-strain curve, and determine Young\'s Modulus (E), Yield Strength (σ_y), and Ultimate Tensile Strength (UTS).',
    theory: 'Under tensile loading in a Universal Testing Machine (UTM), metals undergo initial linear elastic deformation obeying Hooke\'s Law (σ = E * ε). Beyond the yield point, plastic dislocation slip creates permanent deformation followed by necking and ductile shear rupture.',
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
      { step: 3, instruction: 'Apply tensile load in steady 2.0 kN increments while recording extensometer elongation.' },
      { step: 4, instruction: 'Identify the yield drop, plastic strain hardening peak (UTS ~32 kN), and final cup-and-cone rupture.' }
    ],
    observationColumns: [
      { key: 'sno', label: 'S.No', unit: '#' },
      { key: 'appliedLoadKn', label: 'Load (kN)', unit: 'kN' },
      { key: 'stressMpa', label: 'Stress σ (MPa)', unit: 'MPa' },
      { key: 'strainPercent', label: 'Strain ε (%)', unit: '%' },
      { key: 'elongationMm', label: 'Elongation ΔL', unit: 'mm' },
      { key: 'regime', label: 'Deformation State', unit: '' }
    ],
    vivaQuestions: [
      {
        question: 'What is the physical significance of the 0.2% proof stress in materials lacking a sharp yield point?',
        modelAnswer: 'For non-ferrous metals like aluminum or high-strength alloys that exhibit continuous yielding without a discrete upper/lower yield drop, the 0.2% proof stress is defined as the stress corresponding to a permanent offset plastic strain of 0.002 (0.2%). It is obtained by drawing a line parallel to the elastic slope from the 0.2% strain origin.'
      }
    ]
  },

  // --- 6. DIGITAL ELECTRONICS ---
  {
    id: 'dig_logic_gates',
    branch: 'digital_electronics',
    branchName: 'Digital Electronics & Logic',
    subject: 'Digital System Design Lab (DSD)',
    title: 'Verification of Truth Tables for Basic and Universal Logic Gates',
    semester: '3rd Semester',
    regulation: 'AICTE / Core',
    difficulty: 'Fundamental',
    estimatedTimeMin: 20,
    engine: 'digital_logic',
    objective: 'To experimentally verify the truth tables of AND, OR, NOT, NAND, and NOR gates using integrated circuit (IC) TTL packages.',
    theory: 'Boolean logic forms the foundational substrate of computer processors. NAND and NOR gates are termed universal gates because any combinational or sequential Boolean function can be realized solely using them.',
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
      { step: 2, instruction: 'Connect Pin 14 to +5V Vcc rail and Pin 7 to Ground (GND).' },
      { step: 3, instruction: 'Connect Pin 1 to Input Switch A and Pin 2 to Input Switch B.' },
      { step: 4, instruction: 'Connect Pin 3 (Output) to Output LED Indicator 1.' },
      { step: 5, instruction: 'Cycle through all four binary input combinations (00, 01, 10, 11) and record LED states.' }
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
        modelAnswer: 'NAND and NOR gates can implement the three fundamental Boolean operators: Inversion (NOT), Conjunction (AND), and Disjunction (OR). Consequently, any arbitrary combinational logic circuit or memory flip-flop can be fabricated exclusively using NAND or NOR gates.'
      }
    ]
  },

  // --- 7. OPERATING SYSTEMS & KERNELS (CS209) ---
  {
    id: 'os_cpu_scheduling',
    branch: 'operating_systems',
    branchName: 'Operating Systems & Kernels',
    subject: 'Operating Systems Lab (CS209)',
    title: 'Simulation of CPU Scheduling Algorithms (FCFS, SJF & Round Robin)',
    semester: '4th Semester (Scheme 2023)',
    regulation: 'GPREC Scheme 2023',
    difficulty: 'Intermediate',
    estimatedTimeMin: 30,
    engine: 'os_cpu_scheduling',
    objective: 'To simulate and evaluate CPU process scheduling algorithms (First-Come First-Served, Shortest Job First, and Round Robin) by constructing Gantt charts and computing average waiting and turnaround times.',
    theory: 'The CPU scheduler allocates processor cycles among ready-queue processes. FCFS is non-preemptive; SJF minimizes average waiting time but risks starvation; Round Robin provides fair time-sliced preemption using a fixed time quantum.',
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
      { step: 3, instruction: 'Switch to SJF to observe how shorter jobs jump ahead in the ready queue to minimize average waiting time.' },
      { step: 4, instruction: 'Switch to Round Robin with Time Quantum q = 2ms to observe preemption and context-switching overheads.' }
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
        modelAnswer: 'The Convoy Effect occurs when a long CPU-bound process occupies the CPU for a prolonged duration, causing multiple short I/O-bound processes to wait helplessly in the ready queue, resulting in poor CPU and device utilization.'
      },
      {
        question: 'Why is Shortest Job First (SJF) optimal, and why is it difficult to implement in real operating systems?',
        modelAnswer: 'SJF gives the minimum average waiting time for a given set of processes. However, it cannot be implemented directly in general-purpose OS schedulers because the exact CPU burst time of a process cannot be known in advance before execution.'
      }
    ]
  },

  // --- 8. FLUID MECHANICS & HYDRAULICS (ME210) ---
  {
    id: 'fluid_venturimeter_calibration',
    branch: 'mechanical',
    branchName: 'Mechanical Engineering',
    subject: 'Fluid Mechanics & Hydraulic Machines Lab (ME210)',
    title: 'Calibration of Venturimeter & Determination of Coefficient of Discharge (Cd)',
    semester: '4th Semester (Scheme 2023)',
    regulation: 'GPREC Scheme 2023',
    difficulty: 'Intermediate',
    estimatedTimeMin: 25,
    engine: 'fluid_venturimeter',
    objective: 'To calibrate a Venturimeter pipeline and determine its coefficient of discharge (Cd) by comparing actual volumetric discharge against theoretical discharge based on Bernoulli\'s theorem.',
    theory: 'A Venturimeter operates on Bernoulli\'s principle: fluid acceleration through a constricted throat produces a pressure drop. Differential head across the inlet and throat measured via U-tube mercury manometer yields theoretical flow rate.',
    formula: 'Q_act = Cd * [a1 * a2 / sqrt(a1^2 - a2^2)] * sqrt(2*g*h) | h = x * (S_Hg/S_w - 1)',
    apparatus: [
      { id: 'venturimeter_rig', name: 'Venturimeter Flow Test Rig with Sump & Measuring Tank', count: 1 },
      { id: 'u_tube_manometer', name: 'Differential Mercury U-Tube Manometer', count: 1 },
      { id: 'stopwatch_graduated', name: 'Digital Stopwatch & Piezometer Level Scale', count: 1 }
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
      { step: 3, instruction: 'Calculate theoretical differential head h = x * (13.6 - 1) = 12.6 * x meters of water.' },
      { step: 4, instruction: 'Record collecting tank rise over 30 seconds to determine actual volumetric discharge Q_act.' },
      { step: 5, instruction: 'Compute coefficient of discharge Cd = Q_act / Q_th and verify Cd falls in 0.96 - 0.98 range.' }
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
        question: 'Why is the converging cone of a Venturimeter shorter in length than the diverging cone?',
        modelAnswer: 'The converging cone accelerates fluid in the direction of decreasing pressure, where boundary layer separation is naturally suppressed. The diverging cone decelerates fluid against an adverse pressure gradient (increasing pressure); to prevent flow separation, eddies, and massive energy dissipation, the diverging angle is kept very small (5° to 7°), making it 3 to 4 times longer.'
      }
    ]
  },

  // --- 9. ENGINEERING CHEMISTRY: WATER HARDNESS EDTA (BS114/BS120/BS118) ---
  {
    id: 'chem_water_hardness_edta',
    branch: 'chemistry',
    branchName: 'Engineering Chemistry',
    subject: 'Chemistry Lab for Computer Science (BS114) / Civil (BS120)',
    title: 'Estimation of Total Hardness of Water by Complexometric EDTA Method',
    semester: '1st / 2nd Semester (Scheme 2026)',
    regulation: 'GPREC Scheme 2026',
    difficulty: 'Fundamental',
    estimatedTimeMin: 25,
    engine: 'chemistry_edta',
    objective: 'To estimate the total hardness of a given water sample by complexometric titration using standard 0.01M Disodium EDTA solution and Eriochrome Black-T (EBT) indicator at pH 10.',
    theory: 'Water hardness is caused by dissolved Ca2+ and Mg2+ ions. At pH 10 (maintained by NH4Cl-NH4OH buffer), EBT forms a weak wine-red complex with metal ions. When titrated with EDTA, EDTA displaces EBT due to its stronger hexadentate chelate affinity, turning the solution pure steel blue.',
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
      { step: 2, instruction: 'Add 2 mL of Ammonium Chloride - Ammonium Hydroxide buffer solution to maintain pH 10.0.' },
      { step: 3, instruction: 'Add 2 drops of Eriochrome Black-T indicator. Notice the solution turns wine red.' },
      { step: 4, instruction: 'Titrate with standard 0.01M EDTA solution from the burette until the color turns from wine red to pure steel blue.' }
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
        modelAnswer: 'At pH < 7, the EDTA chelate complex with Ca2+/Mg2+ is unstable and protonated. At pH > 12, magnesium precipitates out as Mg(OH)2. A pH of 10 (buffered by NH4OH + NH4Cl) ensures both Ca2+ and Mg2+ are completely complexed by EDTA while keeping the EBT indicator in its active blue uncomplexed state.'
      }
    ]
  }
];

/**
 * Filter catalog by branch
 */
export function getExperimentsByBranch(branchId = 'all') {
  if (!branchId || branchId === 'all') return EXPERIMENT_CATALOG;
  return EXPERIMENT_CATALOG.filter(exp => exp.branch === branchId);
}

/**
 * Get specific experiment by id
 */
export function getExperimentById(id) {
  return EXPERIMENT_CATALOG.find(e => e.id === id) || EXPERIMENT_CATALOG[0];
}
