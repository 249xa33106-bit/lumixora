/**
 * equipmentRegistry.js
 * Lumixora Virtual Labs — Universal Equipment & Apparatus Registry
 * 
 * Defines physical equipment specifications, ports, operational limits,
 * tolerances, failure conditions, and sensory controls for engineering disciplines.
 */

export const EQUIPMENT_CATEGORIES = {
  ELECTRICAL_MEASUREMENT: 'electrical_measurement',
  POWER_SOURCES: 'power_sources',
  PASSIVE_COMPONENTS: 'passive_components',
  ACTIVE_COMPONENTS: 'active_components',
  LOGIC_GATES: 'logic_gates',
  OPTICAL_INSTRUMENTS: 'optical_instruments',
  CHEMICAL_APPARATUS: 'chemical_apparatus',
  MECHANICAL_TESTING: 'mechanical_testing',
  COMPUTING_HARDWARE: 'computing_hardware'
};

export const EQUIPMENT_REGISTRY = {
  // --- ELECTRICAL & ELECTRONICS INSTRUMENTS ---
  dc_power_supply: {
    id: 'dc_power_supply',
    name: 'Regulated DC Power Supply',
    category: EQUIPMENT_CATEGORIES.POWER_SOURCES,
    model: 'Rigol DP832A Digital Twin',
    description: 'Triple-output linear DC power supply with digital voltage & current limit controls.',
    rating: {
      maxVoltage: 32.0, // Volts
      maxCurrent: 3.0,  // Amperes
      resolution: 0.01,
      rippleNoise: '< 350 uVrms'
    },
    ports: [
      { id: 'v_pos', name: '+ (Positive)', type: 'source_out', color: '#EF4444' },
      { id: 'v_neg', name: '- (Negative / GND)', type: 'source_return', color: '#1F2937' },
      { id: 'earth_gnd', name: 'Earth Ground', type: 'ground', color: '#10B981' }
    ],
    controls: [
      { id: 'voltage', label: 'Voltage Output (V)', min: 0.0, max: 24.0, step: 0.5, default: 5.0, unit: 'V' },
      { id: 'current_limit', label: 'Current Limit (A)', min: 0.01, max: 2.0, step: 0.05, default: 0.5, unit: 'A' },
      { id: 'output_enable', label: 'Output State', type: 'toggle', default: true }
    ],
    failureModes: [
      { condition: 'short_circuit', trigger: 'r_load < 0.1', effect: 'Constant Current (CC) Mode Triggered / Trip warning' }
    ]
  },

  digital_multimeter: {
    id: 'digital_multimeter',
    name: 'Precision Digital Multimeter (6½ Digit)',
    category: EQUIPMENT_CATEGORIES.ELECTRICAL_MEASUREMENT,
    model: 'Keysight 34461A Class',
    description: 'Measures DC/AC voltage, current (mA/A), resistance, continuity, and diode drop.',
    ports: [
      { id: 'input_hi', name: 'V / Ω (Input Hi)', type: 'meter_hi', color: '#EF4444' },
      { id: 'input_lo', name: 'COM (Input Lo)', type: 'meter_lo', color: '#1F2937' },
      { id: 'current_mA', name: 'mA / µA Input', type: 'meter_ma', color: '#F59E0B' },
      { id: 'current_10A', name: '10A Fused Input', type: 'meter_10a', color: '#DC2626' }
    ],
    controls: [
      { 
        id: 'mode', 
        label: 'Measurement Function', 
        options: ['DCV', 'ACV', 'DCA_mA', 'DCA_A', 'RESISTANCE_2W', 'DIODE', 'CONTINUITY'], 
        default: 'DCV' 
      },
      { id: 'range', label: 'Range Auto/Manual', options: ['AUTO', '200mV', '2V', '20V', '200V'], default: 'AUTO' }
    ],
    specs: {
      inputImpedance: '10 MΩ',
      burdenVoltage: '0.1 V/A'
    }
  },

  dual_trace_oscilloscope: {
    id: 'dual_trace_oscilloscope',
    name: 'Dual-Channel Digital Storage Oscilloscope (100MHz)',
    category: EQUIPMENT_CATEGORIES.ELECTRICAL_MEASUREMENT,
    model: 'Tektronix TBS1102B Digital Twin',
    description: 'Real-time waveform visualization, FFT, phase shift, frequency, and peak-to-peak voltage.',
    ports: [
      { id: 'ch1', name: 'CH 1 (BNC Probe)', type: 'signal_in', color: '#F59E0B' },
      { id: 'ch2', name: 'CH 2 (BNC Probe)', type: 'signal_in', color: '#06B6D4' },
      { id: 'ext_trig', name: 'EXT TRIG', type: 'trigger_in', color: '#6B7280' }
    ],
    controls: [
      { id: 'timebase', label: 'Time / Div', options: ['1us', '10us', '100us', '1ms', '10ms', '100ms'], default: '1ms' },
      { id: 'ch1_vdiv', label: 'CH1 Volts / Div', options: ['50mV', '100mV', '500mV', '1V', '2V', '5V'], default: '1V' },
      { id: 'ch2_vdiv', label: 'CH2 Volts / Div', options: ['50mV', '100mV', '500mV', '1V', '2V', '5V'], default: '1V' },
      { id: 'trigger_level', label: 'Trigger Level (V)', min: -5.0, max: 5.0, step: 0.1, default: 0.0, unit: 'V' }
    ]
  },

  function_generator: {
    id: 'function_generator',
    name: 'Arbitrary Function / Waveform Generator',
    category: EQUIPMENT_CATEGORIES.POWER_SOURCES,
    model: 'Agilent 33220A',
    description: 'Generates Sine, Square, Triangle, and Ramp signals with adjustable amplitude, frequency, and DC offset.',
    ports: [
      { id: 'main_out', name: 'Output 50Ω (BNC)', type: 'signal_out', color: '#10B981' },
      { id: 'sync_out', name: 'Sync Out', type: 'sync_out', color: '#6B7280' }
    ],
    controls: [
      { id: 'waveform', label: 'Waveform Shape', options: ['SINE', 'SQUARE', 'TRIANGLE', 'RAMP', 'DC'], default: 'SINE' },
      { id: 'frequency', label: 'Frequency (Hz)', min: 1, max: 100000, step: 10, default: 1000, unit: 'Hz' },
      { id: 'amplitude', label: 'Amplitude (Vpp)', min: 0.1, max: 10.0, step: 0.1, default: 2.0, unit: 'Vpp' },
      { id: 'offset', label: 'DC Offset (V)', min: -5.0, max: 5.0, step: 0.1, default: 0.0, unit: 'V' }
    ]
  },

  breadboard_830: {
    id: 'breadboard_830',
    name: 'Solderless Breadboard (830 Tie-Points)',
    category: EQUIPMENT_CATEGORIES.PASSIVE_COMPONENTS,
    description: 'Dual power distribution rails (+/-) with terminal tie strips for component prototyping.',
    sections: {
      powerRails: 4,
      terminalColumns: 63,
      rowsPerColumn: 5
    }
  },

  resistor_decade_box: {
    id: 'resistor_decade_box',
    name: 'Precision Resistor / Rheostat',
    category: EQUIPMENT_CATEGORIES.PASSIVE_COMPONENTS,
    description: 'Adjustable wire-wound standard resistor with power dissipation rating.',
    rating: {
      powerRating: 0.5, // 0.5 Watt (1/2 W)
      tolerance: 0.05   // 5% standard carbon film
    },
    controls: [
      { id: 'resistance', label: 'Resistance (Ω)', min: 10, max: 10000, step: 10, default: 220, unit: 'Ω' }
    ],
    failureModes: [
      { 
        condition: 'overpower', 
        trigger: 'v_applied * current > 0.5', 
        effect: 'Resistor Thermal Breakdown! Element burned out due to exceeding 0.5W dissipation rating.' 
      }
    ]
  },

  pn_junction_diode: {
    id: 'pn_junction_diode',
    name: 'Silicon Rectifier Diode (1N4007)',
    category: EQUIPMENT_CATEGORIES.ACTIVE_COMPONENTS,
    description: 'Standard PN junction diode with forward barrier potential of ~0.7V.',
    specs: {
      barrierPotential: 0.7, // Volts
      reverseBreakdown: 1000.0, // Volts
      maxForwardCurrent: 1.0, // Amperes
      idealityFactor: 1.2
    }
  },

  zener_diode_5v1: {
    id: 'zener_diode_5v1',
    name: 'Zener Diode (BZX55C5V1)',
    category: EQUIPMENT_CATEGORIES.ACTIVE_COMPONENTS,
    description: 'Voltage regulator diode with nominal Zener breakdown voltage Vz = 5.1V.',
    specs: {
      zenerVoltage: 5.1,
      maxPower: 0.5,
      zenerImpedance: 30 // Ohms
    }
  },

  // --- CHEMISTRY APPARATUS ---
  burette_assembly: {
    id: 'burette_assembly',
    name: '50mL Class-A Precision Burette & Stand',
    category: EQUIPMENT_CATEGORIES.CHEMICAL_APPARATUS,
    description: 'Borosilicate glass volumetric burette with PTFE stopcock for titrimetric volumetric analysis.',
    controls: [
      { id: 'stopcock_flow', label: 'Titrant Flow Rate (mL/drop)', min: 0.0, max: 1.0, step: 0.05, default: 0.0, unit: 'mL' },
      { id: 'volume_dispensed', label: 'Volume Dispensed', min: 0.0, max: 50.0, step: 0.1, default: 0.0, unit: 'mL' }
    ]
  },

  digital_ph_meter: {
    id: 'digital_ph_meter',
    name: 'Benchtop Microprocessor pH / mV Meter',
    category: EQUIPMENT_CATEGORIES.CHEMICAL_APPARATUS,
    description: 'Glass combination pH electrode with Automatic Temperature Compensation (ATC).',
    specs: {
      range: { min: 0.0, max: 14.0 },
      accuracy: 0.01,
      calibrationPoints: [4.01, 7.00, 10.01]
    }
  },

  // --- PHYSICS APPARATUS ---
  he_ne_laser_bench: {
    id: 'he_ne_laser_bench',
    name: 'Helium-Neon (He-Ne) Laser & Optical Rail',
    category: EQUIPMENT_CATEGORIES.OPTICAL_INSTRUMENTS,
    description: 'Monochromatic 632.8nm red laser source mounted on an optical bench with diffraction grating holder.',
    specs: {
      wavelength: 632.8, // nanometers
      power: '2.0 mW Class 3R',
      beamDiameter: '0.8 mm'
    },
    controls: [
      { id: 'grating_lines_per_mm', label: 'Diffraction Grating', options: ['100 lines/mm', '300 lines/mm', '600 lines/mm'], default: '300 lines/mm' },
      { id: 'screen_distance_D', label: 'Screen Distance D (cm)', min: 20, max: 200, step: 5, default: 100, unit: 'cm' }
    ]
  },

  // --- MECHANICAL RIGS ---
  universal_testing_machine: {
    id: 'universal_testing_machine',
    name: 'Universal Testing Machine (UTM - 100 kN)',
    category: EQUIPMENT_CATEGORIES.MECHANICAL_TESTING,
    description: 'Hydraulic tensile and compression test rig for metal specimens (mild steel, aluminum, copper).',
    controls: [
      { id: 'applied_load_kn', label: 'Hydraulic Tensile Load (kN)', min: 0.0, max: 100.0, step: 1.0, default: 0.0, unit: 'kN' },
      { id: 'specimen_material', label: 'Specimen Material', options: ['Mild Steel (0.2% C)', 'Aluminum 6061-T6', 'Copper (Annealed)'], default: 'Mild Steel (0.2% C)' },
      { id: 'specimen_diameter_mm', label: 'Specimen Gauge Diameter (mm)', min: 6.0, max: 16.0, step: 0.5, default: 10.0, unit: 'mm' }
    ]
  }
};

/**
 * Retrieve equipment definition by id
 */
export function getEquipment(id) {
  return EQUIPMENT_REGISTRY[id] || null;
}
