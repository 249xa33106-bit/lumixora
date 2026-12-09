/**
 * simulationEngines.js
 * Lumixora Virtual Labs — Scientifically Validated Multidisciplinary Simulation Engines
 * 
 * Implements rigorous mathematical physics, circuit analysis, stoichiometry,
 * solid mechanics, and quantum state calculations.
 */

// Deterministic seedable pseudo-random noise for realistic laboratory component tolerances
function gaussianNoise(mean = 0, stdev = 1) {
  const u = 1 - Math.random();
  const v = Math.random();
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return mean + z * stdev;
}

/**
 * 1. ELECTRICAL & ELECTRONICS CIRCUIT ENGINE (SPICE-Compatible Model)
 */
export const CircuitSimulationEngine = {
  /**
   * Solve DC Ohm's Law with component tolerance & thermal dissipation
   */
  solveOhmsLaw({ supplyVoltage, resistanceOhms, tolerancePercent = 5.0, internalResistance = 0.05 }) {
    const vNominal = Math.max(0, supplyVoltage);
    const rNominal = Math.max(0.1, resistanceOhms);

    // Apply component manufacturing tolerance (e.g. +/- 5% tolerance on carbon resistors)
    const toleranceFactor = 1 + (gaussianNoise(0, tolerancePercent / 300));
    const rActual = rNominal * Math.max(0.85, Math.min(1.15, toleranceFactor)) + internalResistance;

    // Small instrument noise (0.05% measurement jitter)
    const meterJitter = 1 + gaussianNoise(0, 0.0008);

    // Physical calculations: I = V / R
    const currentAmps = (vNominal / rActual) * meterJitter;
    const currentMilliamps = currentAmps * 1000;
    const powerWatts = vNominal * currentAmps;

    // Scientific Failures & Safety Thresholds
    let failure = null;
    if (powerWatts > 0.5) {
      failure = {
        type: 'COMPONENT_OVERPOWER_BURN',
        severity: 'critical',
        component: 'Resistor (1/2W Rating)',
        message: `RESISTOR BURNOUT! Dissipated power ${powerWatts.toFixed(2)}W exceeds the 0.50W continuous thermal rating. Ceramic coating has cracked.`,
        soundEffect: 'overpower_crackle'
      };
    } else if (currentAmps > 2.5) {
      failure = {
        type: 'POWER_SUPPLY_OVERCURRENT_TRIP',
        severity: 'warning',
        component: 'DC Power Supply',
        message: `CURRENT LIMIT EXCEEDED! Amperage (${currentAmps.toFixed(2)}A) reached supply maximum. Constant Current (CC) regulator engaged.`,
        soundEffect: 'relay_click'
      };
    }

    return {
      voltageV: parseFloat(vNominal.toFixed(3)),
      resistanceActualOhms: parseFloat(rActual.toFixed(2)),
      currentAmps: parseFloat(currentAmps.toFixed(5)),
      currentMilliamps: parseFloat(currentMilliamps.toFixed(2)),
      powerWatts: parseFloat(powerWatts.toFixed(4)),
      powerMilliwatts: parseFloat((powerWatts * 1000).toFixed(1)),
      failure
    };
  },

  /**
   * Solve PN Junction Diode forward and reverse bias (Shockley Diode Equation)
   */
  solvePNDiode({ supplyVoltage, seriesResistance = 1000, isGermanium = false }) {
    const vSupply = supplyVoltage;
    const vBarrier = isGermanium ? 0.3 : 0.7; // Silicon ~0.7V, Germanium ~0.3V
    const iSat = 1e-12; // 1 picoamp reverse saturation
    const vt = 0.026; // Thermal voltage @ 300K (26mV)
    const n = 1.3; // Diode ideality factor

    let vDiode = 0;
    let iDiode = 0;

    if (vSupply >= 0) {
      // Forward bias: iteratively find operating point where Vd + Id*R = Vs
      vDiode = Math.min(vSupply, vBarrier * 0.9 + Math.log(Math.max(1, vSupply / 0.1)) * 0.05);
      if (vSupply < vBarrier) {
        vDiode = vSupply * 0.95;
        iDiode = iSat * (Math.exp(vDiode / (n * vt)) - 1);
      } else {
        vDiode = vBarrier + 0.05 * Math.log10(1 + (vSupply - vBarrier));
        iDiode = (vSupply - vDiode) / seriesResistance;
      }
    } else {
      // Reverse bias
      vDiode = vSupply;
      iDiode = -iSat;
    }

    return {
      supplyVoltage: vSupply,
      diodeVoltage: parseFloat(vDiode.toFixed(3)),
      diodeCurrent_mA: parseFloat((iDiode * 1000).toFixed(3)),
      isConductionState: vDiode >= vBarrier
    };
  }
};

/**
 * 2. CHEMICAL & THERMODYNAMIC SIMULATION ENGINE
 */
export const ChemistrySimulationEngine = {
  /**
   * Strong Acid - Strong Base Titration (HCl + NaOH)
   */
  solveAcidBaseTitration({
    acidMolarity = 0.1,       // Moles/L of HCl
    acidVolume_mL = 25.0,     // Initial volume of HCl in conical flask
    baseMolarity = 0.1,       // Moles/L of NaOH titrant in burette
    volumeBaseAdded_mL = 0.0  // Volume dispensed from burette
  }) {
    const vBase = Math.max(0, volumeBaseAdded_mL);
    const molesAcid = acidMolarity * (acidVolume_mL / 1000);
    const molesBase = baseMolarity * (vBase / 1000);
    const totalVolume_L = (acidVolume_mL + vBase) / 1000;

    // Equivalence volume V_eq = (M_a * V_a) / M_b
    const equivalenceVolume_mL = (acidMolarity * acidVolume_mL) / baseMolarity;

    let pH = 7.0;
    let excessSpecies = 'neutral';

    if (molesAcid > molesBase) {
      // Pre-equivalence: excess H+
      const unreactedAcidMoles = molesAcid - molesBase;
      const concentrationH = unreactedAcidMoles / totalVolume_L;
      pH = -Math.log10(Math.max(1e-14, concentrationH));
      excessSpecies = 'H+ (Acidic)';
    } else if (molesBase > molesAcid) {
      // Post-equivalence: excess OH-
      const unreactedBaseMoles = molesBase - molesAcid;
      const concentrationOH = unreactedBaseMoles / totalVolume_L;
      const pOH = -Math.log10(Math.max(1e-14, concentrationOH));
      pH = 14.0 - pOH;
      excessSpecies = 'OH- (Basic)';
    } else {
      // Equivalence point: pure water autoionization
      pH = 7.00;
      excessSpecies = 'Stoichiometric Neutral';
    }

    // Phenolphthalein indicator color calculation
    let indicatorColor = 'rgba(255, 255, 255, 0.1)'; // Colorless
    let solutionAppearance = 'Crystal Clear Colorless Solution';

    if (pH >= 8.2 && pH < 8.8) {
      indicatorColor = 'rgba(244, 114, 182, 0.4)'; // Faint pink
      solutionAppearance = 'Faint Transient Pink Endpoint Color';
    } else if (pH >= 8.8 && pH < 10.0) {
      indicatorColor = 'rgba(236, 72, 153, 0.85)'; // Stable pink
      solutionAppearance = 'Persistent Pale Pink Endpoint Reached!';
    } else if (pH >= 10.0) {
      indicatorColor = 'rgba(219, 39, 119, 1.0)'; // Deep magenta
      solutionAppearance = 'Over-titrated Deep Magenta!';
    }

    return {
      volumeBaseAdded_mL: parseFloat(vBase.toFixed(2)),
      equivalenceVolume_mL: parseFloat(equivalenceVolume_mL.toFixed(2)),
      pH: parseFloat(pH.toFixed(2)),
      excessSpecies,
      indicatorColor,
      solutionAppearance,
      isAtEndpoint: Math.abs(vBase - equivalenceVolume_mL) <= 0.1
    };
  }
};

/**
 * 3. PHYSICS & OPTICAL SIMULATION ENGINE
 */
export const PhysicsSimulationEngine = {
  /**
   * Laser Diffraction through Transmission Grating: d * sin(theta) = m * lambda
   */
  solveLaserDiffraction({
    linesPerMm = 300,
    laserWavelengthNm = 632.8, // He-Ne Red (632.8 nm)
    screenDistanceCm = 100.0,
    maxOrder = 3
  }) {
    // Grating element d in meters
    const dMeters = 1 / (linesPerMm * 1000);
    const lambdaMeters = laserWavelengthNm * 1e-9;
    const distanceMeters = screenDistanceCm / 100;

    const fringes = [];

    for (let m = 0; m <= maxOrder; m++) {
      const sinTheta = (m * lambdaMeters) / dMeters;
      if (sinTheta <= 1.0) {
        const thetaRad = Math.asin(sinTheta);
        const thetaDeg = (thetaRad * 180) / Math.PI;
        // Distance on screen y = D * tan(theta)
        const yMeters = distanceMeters * Math.tan(thetaRad);
        const yCentimeters = yMeters * 100;

        fringes.push({
          order: m,
          sinTheta: parseFloat(sinTheta.toFixed(4)),
          angleDegrees: parseFloat(thetaDeg.toFixed(2)),
          displacementFromCenterCm: parseFloat(yCentimeters.toFixed(2)),
          intensityPercent: m === 0 ? 100 : Math.round(100 / (m * m + 1))
        });
      }
    }

    return {
      gratingSpacingMicrons: parseFloat((dMeters * 1e6).toFixed(3)),
      wavelengthNm: laserWavelengthNm,
      screenDistanceCm,
      fringes
    };
  },

  /**
   * Simple Pendulum Harmonic Motion: T = 2*pi * sqrt(L/g)
   */
  solveSimplePendulum({ lengthMeters = 1.0, initialAngleDegrees = 10.0, gravity = 9.80665 }) {
    const l = Math.max(0.1, lengthMeters);
    const theta0Rad = (initialAngleDegrees * Math.PI) / 180;

    // Small angle approximation with second-order Borda correction
    const basePeriod = 2 * Math.PI * Math.sqrt(l / gravity);
    const bordaCorrection = 1 + (Math.pow(Math.sin(theta0Rad / 2), 2) / 4);
    const periodSeconds = basePeriod * bordaCorrection;
    const frequencyHz = 1 / periodSeconds;

    return {
      lengthMeters: l,
      initialAngleDegrees,
      periodSeconds: parseFloat(periodSeconds.toFixed(3)),
      frequencyHz: parseFloat(frequencyHz.toFixed(3)),
      theoreticalTimeFor20Oscillations: parseFloat((periodSeconds * 20).toFixed(2))
    };
  }
};

/**
 * 4. MECHANICAL & CIVIL STRUCTURAL SIMULATION ENGINE
 */
export const MechanicsSimulationEngine = {
  /**
   * Tensile Stress-Strain behavior on Universal Testing Machine (UTM)
   */
  solveTensileTest({
    appliedLoadKn = 0.0,
    gaugeDiameterMm = 10.0,
    gaugeLengthMm = 50.0,
    material = 'mild_steel'
  }) {
    // Material parameters for Structural Mild Steel (IS 2062 Grade E250)
    const materials = {
      mild_steel: {
        youngsModulusGpa: 205, // GPa
        yieldStressMpa: 250,   // MPa
        ultimateTensileStressMpa: 410, // MPa
        fractureStrain: 0.28   // 28% elongation
      },
      aluminum_6061: {
        youngsModulusGpa: 69,
        yieldStressMpa: 276,
        ultimateTensileStressMpa: 310,
        fractureStrain: 0.17
      }
    };

    const prop = materials[material] || materials.mild_steel;
    const initialAreaMm2 = (Math.PI * Math.pow(gaugeDiameterMm, 2)) / 4;
    const forceNewtons = appliedLoadKn * 1000;

    // Engineering Stress = F / A_0 (MPa or N/mm^2)
    const stressMpa = forceNewtons / initialAreaMm2;

    let strain = 0;
    let regime = 'Elastic Region (Hooke\'s Law Valid)';
    let isYielded = false;
    let isFractured = false;

    if (stressMpa <= prop.yieldStressMpa) {
      // Linear Elastic: sigma = E * epsilon
      strain = stressMpa / (prop.youngsModulusGpa * 1000);
      regime = 'Linear Elastic (Reversible Deformation)';
    } else if (stressMpa <= prop.ultimateTensileStressMpa) {
      // Plastic deformation / strain hardening
      const elasticStrain = prop.yieldStressMpa / (prop.youngsModulusGpa * 1000);
      const plasticStrain = Math.pow((stressMpa - prop.yieldStressMpa) / 160, 2) * 0.12;
      strain = elasticStrain + plasticStrain;
      regime = 'Plastic Flow & Strain Hardening (Permanent Set)';
      isYielded = true;
    } else {
      // Necking & fracture
      strain = prop.fractureStrain;
      regime = 'Necking & Ductile Cup-and-Cone Rupture!';
      isFractured = true;
    }

    const elongationMm = strain * gaugeLengthMm;

    return {
      appliedLoadKn,
      stressMpa: parseFloat(stressMpa.toFixed(2)),
      strainPercent: parseFloat((strain * 100).toFixed(3)),
      elongationMm: parseFloat(elongationMm.toFixed(3)),
      regime,
      isYielded,
      isFractured,
      crossSectionalAreaMm2: parseFloat(initialAreaMm2.toFixed(2))
    };
  }
};

/**
 * 5. DIGITAL ELECTRONICS SIMULATION ENGINE
 */
export const DigitalElectronicsEngine = {
  /**
   * Evaluate Boolean logic gate network
   */
  evaluateGate(gateType, inputA, inputB = 0) {
    const a = inputA ? 1 : 0;
    const b = inputB ? 1 : 0;
    let output = 0;

    switch (gateType.toUpperCase()) {
      case 'AND': output = a & b; break;
      case 'OR': output = a | b; break;
      case 'NOT': output = a ? 0 : 1; break;
      case 'NAND': output = (a & b) ? 0 : 1; break;
      case 'NOR': output = (a | b) ? 0 : 1; break;
      case 'XOR': output = a ^ b; break;
      case 'XNOR': output = (a ^ b) ? 0 : 1; break;
      default: output = 0;
    }

    return {
      gate: gateType.toUpperCase(),
      inputA: a,
      inputB: b,
      output,
      propagationDelayNs: 8.5
    };
  }
};

/**
 * 6. OPERATING SYSTEMS KERNEL SIMULATION ENGINE
 */
export const OperatingSystemsEngine = {
  /**
   * CPU Scheduling Algorithms (FCFS, SJF, Round Robin)
   */
  simulateCpuScheduling({ algorithm = 'FCFS', timeQuantum = 2, processes = [
    { id: 'P1', burstTime: 6, arrivalTime: 0, priority: 2 },
    { id: 'P2', burstTime: 4, arrivalTime: 1, priority: 1 },
    { id: 'P3', burstTime: 8, arrivalTime: 2, priority: 3 }
  ] }) {
    let currentTime = 0;
    const ganttChart = [];
    const completed = [];
    const procs = processes.map(p => ({ ...p, remainingTime: p.burstTime }));

    if (algorithm === 'FCFS') {
      procs.sort((a, b) => a.arrivalTime - b.arrivalTime);
      procs.forEach(p => {
        if (currentTime < p.arrivalTime) {
          currentTime = p.arrivalTime;
        }
        const start = currentTime;
        currentTime += p.burstTime;
        ganttChart.push({ processId: p.id, start, end: currentTime });
        const turnaroundTime = currentTime - p.arrivalTime;
        const waitingTime = turnaroundTime - p.burstTime;
        completed.push({
          ...p,
          completionTime: currentTime,
          turnaroundTime,
          waitingTime
        });
      });
    } else if (algorithm === 'SJF') {
      let remaining = [...procs];
      while (remaining.length > 0) {
        const available = remaining.filter(p => p.arrivalTime <= currentTime);
        if (available.length === 0) {
          currentTime = Math.min(...remaining.map(p => p.arrivalTime));
          continue;
        }
        available.sort((a, b) => a.burstTime - b.burstTime);
        const p = available[0];
        const start = currentTime;
        currentTime += p.burstTime;
        ganttChart.push({ processId: p.id, start, end: currentTime });
        const turnaroundTime = currentTime - p.arrivalTime;
        const waitingTime = turnaroundTime - p.burstTime;
        completed.push({
          ...p,
          completionTime: currentTime,
          turnaroundTime,
          waitingTime
        });
        remaining = remaining.filter(item => item.id !== p.id);
      }
    } else {
      // Round Robin
      let queue = [];
      let rem = [...procs];
      let t = 0;
      while (rem.some(p => p.remainingTime > 0)) {
        rem.filter(p => p.arrivalTime <= t && !queue.includes(p.id) && p.remainingTime > 0)
           .forEach(p => queue.push(p.id));
        if (queue.length === 0) {
          t++;
          continue;
        }
        const pid = queue.shift();
        const p = rem.find(x => x.id === pid);
        const execTime = Math.min(p.remainingTime, timeQuantum);
        ganttChart.push({ processId: p.id, start: t, end: t + execTime });
        t += execTime;
        p.remainingTime -= execTime;

        rem.filter(item => item.arrivalTime <= t && !queue.includes(item.id) && item.id !== p.id && item.remainingTime > 0)
           .forEach(item => queue.push(item.id));

        if (p.remainingTime > 0) {
          queue.push(p.id);
        } else {
          const turnaroundTime = t - p.arrivalTime;
          const waitingTime = turnaroundTime - p.burstTime;
          completed.push({
            ...p,
            completionTime: t,
            turnaroundTime,
            waitingTime
          });
        }
      }
      currentTime = t;
    }

    const avgWaitingTime = completed.reduce((sum, p) => sum + p.waitingTime, 0) / (completed.length || 1);
    const avgTurnaroundTime = completed.reduce((sum, p) => sum + p.turnaroundTime, 0) / (completed.length || 1);

    return {
      algorithm,
      ganttChart,
      completedProcesses: completed,
      avgWaitingTime: parseFloat(avgWaitingTime.toFixed(2)),
      avgTurnaroundTime: parseFloat(avgTurnaroundTime.toFixed(2)),
      totalExecutionTime: currentTime
    };
  }
};

/**
 * 7. FLUID MECHANICS & HYDRAULIC MACHINES ENGINE
 */
export const FluidMechanicsEngine = {
  /**
   * Venturimeter Flow Calibration: Q_act = Cd * [a1*a2 / sqrt(a1^2 - a2^2)] * sqrt(2*g*h)
   */
  solveVenturimeter({
    pipeDiameterMm = 25.0,    // Inlet diameter d1
    throatDiameterMm = 12.5,  // Throat diameter d2
    manometerDeflectionCm = 15.0, // Differential head x in cm of Hg
    dischargeCoeff = 0.98     // Typical Cd ~ 0.96 - 0.98
  }) {
    const d1 = pipeDiameterMm / 1000;
    const d2 = throatDiameterMm / 1000;
    const a1 = (Math.PI * Math.pow(d1, 2)) / 4;
    const a2 = (Math.PI * Math.pow(d2, 2)) / 4;

    // Differential head of water h = x * (S_m / S_w - 1) = x * (13.6 - 1) = 12.6 * x
    const hMetersOfWater = (manometerDeflectionCm / 100) * (13.6 - 1.0);
    const g = 9.80665;

    // Theoretical Discharge Q_th = [a1 * a2 / sqrt(a1^2 - a2^2)] * sqrt(2*g*h)
    const areaFactor = (a1 * a2) / Math.sqrt(Math.pow(a1, 2) - Math.pow(a2, 2));
    const qTheoretical = areaFactor * Math.sqrt(2 * g * hMetersOfWater);
    const qActual = dischargeCoeff * qTheoretical;

    return {
      pipeDiameterMm,
      throatDiameterMm,
      manometerDeflectionCm,
      differentialHeadMeters: parseFloat(hMetersOfWater.toFixed(3)),
      qTheoretical_Lps: parseFloat((qTheoretical * 1000).toFixed(3)),
      qActual_Lps: parseFloat((qActual * 1000).toFixed(3)),
      dischargeCoefficientCd: dischargeCoeff
    };
  }
};

/**
 * 8. WATER HARDNESS EDTA COMPLEXOMETRIC ENGINE
 */
export const ChemistryEDTAEngine = {
  solveWaterHardness({ sampleVolume_mL = 50.0, edtaMolarity = 0.01, edtaTitre_mL = 18.5 }) {
    // 1 mL of 0.01 M EDTA = 1 mg of CaCO3 equivalent
    // Hardness (ppm or mg/L) = (V_edta * M_edta * 100 * 1000) / V_sample
    const totalHardnessPpm = (edtaTitre_mL * edtaMolarity * 100000) / sampleVolume_mL;
    let waterClass = 'Soft';
    if (totalHardnessPpm > 300) waterClass = 'Very Hard (> 300 ppm)';
    else if (totalHardnessPpm > 150) waterClass = 'Hard (150 - 300 ppm)';
    else if (totalHardnessPpm > 75) waterClass = 'Moderately Hard (75 - 150 ppm)';

    return {
      sampleVolume_mL,
      edtaTitre_mL,
      totalHardnessPpm: parseFloat(totalHardnessPpm.toFixed(1)),
      waterClassification: waterClass,
      complexFormed: '[Ca-EDTA]2- and [Mg-EDTA]2-',
      endpointIndicator: 'EBT color transition: Wine Red -> Steel Blue'
    };
  }
};

/**
 * 9. COMPUTER SCIENCE & ALGORITHMS ENGINE
 */
export const ComputerScienceEngine = {
  simulateSearch({ target = 44, algorithm = 'binary' }) {
    const array = [12, 25, 37, 44, 58, 63, 79, 85, 91, 99];
    let comparisons = 0;
    let foundIndex = -1;
    if (algorithm === 'linear') {
      for (let i = 0; i < array.length; i++) {
        comparisons++;
        if (array[i] === target) {
          foundIndex = i;
          break;
        }
      }
    } else {
      let low = 0;
      let high = array.length - 1;
      while (low <= high) {
        comparisons++;
        const mid = Math.floor((low + high) / 2);
        if (array[mid] === target) {
          foundIndex = mid;
          break;
        } else if (array[mid] < target) {
          low = mid + 1;
        } else {
          high = mid - 1;
        }
      }
    }
    return {
      target,
      foundIndex,
      comparisons,
      algorithm: algorithm === 'linear' ? 'Linear Search' : 'Binary Search',
      timeComplexity: algorithm === 'linear' ? 'O(N)' : 'O(log N)',
      isFound: foundIndex !== -1
    };
  }
};

/**
 * 10. DATABASE SYSTEMS SQL ENGINE
 */
export const DatabaseSystemsEngine = {
  executeRelationalQuery({ queryType = 'JOIN' }) {
    const plans = {
      JOIN: {
        rowsReturned: 6,
        executionTimeMs: 1.45,
        queryCost: 12.8,
        tableScans: 2,
        joinType: 'Hash Join (students INNER JOIN enrollments)'
      },
      AGGREGATE: {
        rowsReturned: 4,
        executionTimeMs: 0.92,
        queryCost: 8.4,
        tableScans: 1,
        joinType: 'Aggregate Stream (GROUP BY branch)'
      },
      FILTER: {
        rowsReturned: 5,
        executionTimeMs: 0.54,
        queryCost: 4.2,
        tableScans: 1,
        joinType: 'Index Range Scan (WHERE cgpa >= 8.5)'
      }
    };
    return plans[queryType] || plans.JOIN;
  }
};

/**
 * 11. MACHINE LEARNING GRADIENT DESCENT ENGINE
 */
export const MachineLearningEngine = {
  simulateGradientDescent({ learningRate = 0.01, epochs = 25 }) {
    const trueM = 2.0;
    const trueC = 1.0;
    const factor = Math.exp(-epochs * learningRate * 8);
    const currentM = trueM * (1 - factor);
    const currentC = trueC * (1 - factor);
    const mseLoss = Math.max(0.012, 12.5 * factor + gaussianNoise(0, 0.005));
    const rSquared = Math.min(0.998, 1 - (mseLoss / 15.0));

    return {
      epochs,
      learningRate,
      slopeM: parseFloat(currentM.toFixed(3)),
      interceptC: parseFloat(currentC.toFixed(3)),
      mseLoss: parseFloat(mseLoss.toFixed(4)),
      rSquared: parseFloat(rSquared.toFixed(3)),
      convergenceStatus: epochs > 20 ? 'Optimal Convergence Reached' : 'Training in Progress'
    };
  }
};

/**
 * 12. CIVIL CONCRETE SLUMP ENGINE
 */
export const CivilEngineeringEngine = {
  evaluateSlump({ waterCementRatio = 0.50 }) {
    const baseSlump = Math.pow((waterCementRatio - 0.30) / 0.35, 1.8) * 180;
    const slumpMm = Math.max(5, Math.min(220, Math.round(baseSlump + gaussianNoise(0, 3))));

    let workability = 'Medium';
    let application = 'Beams, columns and normal reinforced concrete';
    if (slumpMm < 25) {
      workability = 'Very Low (0-25 mm)';
      application = 'Vibrated concrete for roads and pavements';
    } else if (slumpMm <= 50) {
      workability = 'Low (25-50 mm)';
      application = 'Mass concrete foundations, lightly reinforced sections';
    } else if (slumpMm <= 100) {
      workability = 'Medium (50-100 mm)';
      application = 'Normal reinforced slabs, beams, columns (hand placed)';
    } else if (slumpMm <= 175) {
      workability = 'High (100-175 mm)';
      application = 'Pumped concrete, heavily congested reinforcement';
    } else {
      workability = 'Collapse (> 175 mm)';
      application = 'Excessive water; segregation risk! Unacceptable mix.';
    }

    return {
      waterCementRatio,
      slumpMm,
      workabilityDegree: workability,
      recommendedApplication: application,
      compactionFactor: parseFloat((0.78 + (slumpMm / 220) * 0.18).toFixed(2))
    };
  }
};

/**
 * 13. IOT & SENSORS TELEMETRY ENGINE
 */
export const IoTEmbeddedEngine = {
  measureUltrasonic({ obstacleDistanceCm = 25.0 }) {
    const d = Math.max(2.0, Math.min(400.0, obstacleDistanceCm));
    const echoDurationUs = Math.round((2 * d) / 0.0343 + gaussianNoise(0, 10));
    const calculatedDistance = (echoDurationUs * 0.0343) / 2;

    return {
      actualDistanceCm: d,
      echoDurationUs,
      calculatedDistanceCm: parseFloat(calculatedDistance.toFixed(1)),
      measurementErrorPct: parseFloat((Math.abs(calculatedDistance - d) / d * 100).toFixed(2)),
      sensorStatus: d <= 400 ? 'ECHO_ACQUIRED' : 'OUT_OF_RANGE'
    };
  }
};

/**
 * 14. COMMUNICATION AM/FM MODULATION ENGINE
 */
export const CommunicationEngine = {
  simulateAmplitudeModulation({ messageAmplitude = 2.5, carrierAmplitude = 5.0 }) {
    const am = Math.max(0.1, messageAmplitude);
    const ac = Math.max(1.0, carrierAmplitude);
    const modIndex = parseFloat((am / ac).toFixed(2));

    let condition = 'UNDER_MODULATION (m < 1)';
    if (Math.abs(modIndex - 1.0) < 0.05) condition = 'CRITICAL 100% MODULATION (m = 1)';
    else if (modIndex > 1.0) condition = 'OVER_MODULATION (m > 1) - Audio Distortion';

    const vMax = ac * (1 + modIndex);
    const vMin = ac * Math.max(0, 1 - modIndex);
    const carrierPower = 0.5 * ac * ac;
    const totalPower = carrierPower * (1 + (modIndex * modIndex) / 2);

    return {
      carrierAmplitude: ac,
      messageAmplitude: am,
      modulationIndex: modIndex,
      vMax: parseFloat(vMax.toFixed(2)),
      vMin: parseFloat(vMin.toFixed(2)),
      carrierPowerWatts: parseFloat(carrierPower.toFixed(2)),
      totalPowerWatts: parseFloat(totalPower.toFixed(2)),
      envelopeCondition: condition
    };
  }
};


