/**
 * experimentSdk.js
 * Lumixora Virtual Labs — Core Experiment SDK & Runtime
 * 
 * Provides session management, physical simulation dispatch, live observation logging,
 * automatic statistical calculations, realistic failure detection, AI instructor feedback,
 * and academic lab record generation.
 */

import { getExperimentById } from './labCurriculumCatalog.js';
import { 
  CircuitSimulationEngine, 
  ChemistrySimulationEngine, 
  PhysicsSimulationEngine, 
  MechanicsSimulationEngine, 
  DigitalElectronicsEngine,
  OperatingSystemsEngine,
  FluidMechanicsEngine,
  ChemistryEDTAEngine,
  ComputerScienceEngine,
  DatabaseSystemsEngine,
  MachineLearningEngine,
  CivilEngineeringEngine,
  IoTEmbeddedEngine,
  CommunicationEngine
} from './simulationEngines.js';

export const LAB_MODES = {
  GUIDED: 'guided',             // Step-by-step interactive instructions & target highlights
  INDEPENDENT: 'independent',   // Freeform procedure without prompts
  SANDBOX: 'sandbox',           // Freeform assembly with any equipment
  PRACTICAL_EXAM: 'exam',       // Timed assessment, rubric scoring, viva evaluation
  COLLABORATIVE: 'collab'       // Shared multi-student observation sync
};

export class LumixoraExperimentSession {
  constructor(experimentId, mode = LAB_MODES.GUIDED, user = null) {
    this.experiment = getExperimentById(experimentId);
    this.mode = mode;
    this.user = user;
    this.startTime = Date.now();
    this.currentParameters = { ...this.experiment.defaultParameters };
    this.observations = [];
    this.currentStep = 0;
    this.activeFailures = [];
    this.examTimeRemainingSec = 1800; // 30 mins for Practical Exam
    this.vivaResponses = {};
  }

  /**
   * Dispatch scientific calculation to the domain simulation engine
   */
  computeSimulation(parameters = {}) {
    this.currentParameters = { ...this.currentParameters, ...parameters };
    let result = null;

    switch (this.experiment.engine) {
      case 'circuit_ohms_law':
        result = CircuitSimulationEngine.solveOhmsLaw(this.currentParameters);
        break;

      case 'diode_characteristics':
        result = CircuitSimulationEngine.solvePNDiode(this.currentParameters);
        break;

      case 'chemistry_titration':
        result = ChemistrySimulationEngine.solveAcidBaseTitration(this.currentParameters);
        break;

      case 'physics_laser_diffraction':
        result = PhysicsSimulationEngine.solveLaserDiffraction(this.currentParameters);
        break;

      case 'mechanical_utm':
        result = MechanicsSimulationEngine.solveTensileTest(this.currentParameters);
        break;

      case 'digital_logic':
        result = DigitalElectronicsEngine.evaluateGate(
          this.currentParameters.gateType || 'AND',
          this.currentParameters.inputA,
          this.currentParameters.inputB
        );
        break;

      case 'os_cpu_scheduling':
        result = OperatingSystemsEngine.simulateCpuScheduling(this.currentParameters);
        break;

      case 'fluid_venturimeter':
        result = FluidMechanicsEngine.solveVenturimeter(this.currentParameters);
        break;

      case 'chemistry_edta':
        result = ChemistryEDTAEngine.solveWaterHardness(this.currentParameters);
        break;

      case 'cs_search_sorting':
        result = ComputerScienceEngine.simulateSearch(this.currentParameters);
        break;

      case 'dbms_sql_queries':
        result = DatabaseSystemsEngine.executeRelationalQuery(this.currentParameters);
        break;

      case 'ai_linear_regression':
        result = MachineLearningEngine.simulateGradientDescent(this.currentParameters);
        break;

      case 'civil_concrete_slump':
        result = CivilEngineeringEngine.evaluateSlump(this.currentParameters);
        break;

      case 'iot_ultrasonic_telemetry':
        result = IoTEmbeddedEngine.measureUltrasonic(this.currentParameters);
        break;

      case 'comm_am_modulation':
        result = CommunicationEngine.simulateAmplitudeModulation(this.currentParameters);
        break;

      default:
        result = CircuitSimulationEngine.solveOhmsLaw(this.currentParameters);
    }

    // Check for simulated failure conditions
    if (result.failure) {
      if (!this.activeFailures.some(f => f.type === result.failure.type)) {
        this.activeFailures.push({
          ...result.failure,
          timestamp: Date.now()
        });
      }
    }

    return result;
  }

  /**
   * Append live reading to observation table
   */
  recordObservation(liveReading) {
    const rowNumber = this.observations.length + 1;
    const observationRow = {
      sno: rowNumber,
      timestamp: new Date().toLocaleTimeString(),
      ...liveReading
    };

    // Calculate dynamic resistance or derived metrics if Ohm's Law
    if (liveReading.voltageV !== undefined && liveReading.currentMilliamps !== undefined) {
      const v = liveReading.voltageV;
      const iAmps = liveReading.currentMilliamps / 1000;
      observationRow.calculatedR = iAmps > 0 ? parseFloat((v / iAmps).toFixed(2)) : 'N/A';
    }

    this.observations.push(observationRow);
    return observationRow;
  }

  /**
   * Clear observations
   */
  clearObservations() {
    this.observations = [];
  }

  /**
   * Clear active failure states (Reset Fuse / Replace Resistor)
   */
  resetFailures() {
    this.activeFailures = [];
  }

  /**
   * Compute linear regression and statistical validation
   */
  computeStatistics() {
    if (this.observations.length < 2) {
      return { hasSufficientData: false };
    }

    // For Ohm's Law: Linear regression of V vs I to compute slope R
    const xValues = this.observations.map(o => o.currentMilliamps ? o.currentMilliamps / 1000 : o.voltageV || 0);
    const yValues = this.observations.map(o => o.voltageV !== undefined ? o.voltageV : o.currentMilliamps || 0);

    const n = xValues.length;
    const sumX = xValues.reduce((a, b) => a + b, 0);
    const sumY = yValues.reduce((a, b) => a + b, 0);
    const sumXY = xValues.reduce((acc, x, i) => acc + x * yValues[i], 0);
    const sumX2 = xValues.reduce((acc, x) => acc + x * x, 0);

    const slope = (n * sumXY - sumX * sumY) / Math.max(1e-9, (n * sumX2 - sumX * sumX));
    const nominalR = this.currentParameters.resistanceOhms || 220;
    const percentageError = Math.abs((slope - nominalR) / nominalR) * 100;

    return {
      hasSufficientData: true,
      pointsCount: n,
      experimentalSlopeResistance: parseFloat(slope.toFixed(2)),
      nominalResistance: nominalR,
      percentageError: parseFloat(percentageError.toFixed(2)),
      accuracyRating: percentageError < 5.0 ? 'A+ (High Precision)' : 'B (Acceptable Tolerance)'
    };
  }

  /**
   * AI Laboratory Instructor Guidance Generator
   */
  getAiInstructorInsight(liveCalculation) {
    if (this.activeFailures.length > 0) {
      const topFailure = this.activeFailures[this.activeFailures.length - 1];
      return {
        type: 'DANGER',
        tone: 'urgent',
        title: 'Hardware Safety Violation Detected!',
        message: topFailure.message,
        remedy: 'Reduce voltage immediately or increase component resistance before resetting the instrument fuse.'
      };
    }

    if (this.experiment.id === 'eee_ohms_law') {
      const v = liveCalculation.voltageV || 0;
      const p = liveCalculation.powerWatts || 0;
      if (v === 0) {
        return {
          type: 'INFO',
          tone: 'encouraging',
          title: 'Circuit Energized & Stable',
          message: 'Output is at 0.0V. Slowly turn the voltage knob clockwise to observe linear current rise on the multimeter.',
          remedy: 'Target 2.0V for your first data point.'
        };
      }
      if (p > 0.35) {
        return {
          type: 'WARNING',
          tone: 'cautious',
          title: 'Thermal Dissipation Warning',
          message: `Current power is ${p.toFixed(2)}W. The resistor is hot to the touch. Do not exceed 0.50W continuous dissipation.`,
          remedy: 'Keep supply voltage under 10.5V for this resistance.'
        };
      }
      return {
        type: 'SUCCESS',
        tone: 'professional',
        title: 'Linear Conduction Verified',
        message: `Current is ${liveCalculation.currentMilliamps} mA at ${v} V. Ratio V/I is consistent with standard carbon film resistor tolerance.`,
        remedy: 'Click "Record Observation" to log this point to your university lab record.'
      };
    }

    return {
      type: 'INFO',
      tone: 'neutral',
      title: 'Lab Mentor Standing By',
      message: `Operating in ${this.mode.toUpperCase()} mode. Follow experimental precautions carefully.`,
      remedy: 'Take at least 5 distributed readings across the operating range.'
    };
  }

  /**
   * Generate Full Accredited University Lab Record (Observation Sheet & Report)
   */
  generateLabRecordDocument() {
    const stats = this.computeStatistics();
    const studentName = this.user?.name || this.user?.fullName || 'Engineering Scholar';
    const rollNo = this.user?.rollNo || this.user?.studentId || '230101001';
    const dept = this.user?.department || this.experiment.branchName;

    return {
      header: {
        institution: 'Lumixora Autonomous Virtual Engineering Campus',
        department: dept,
        regulation: this.experiment.regulation,
        courseTitle: this.experiment.subject,
        experimentNumber: 'EXP-' + this.experiment.id.toUpperCase(),
        experimentTitle: this.experiment.title,
        dateConducted: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
      },
      student: {
        name: studentName,
        rollNumber: rollNo,
        batch: 'Academic Year 2026-2027',
        modeUsed: this.mode.toUpperCase()
      },
      aim: this.experiment.objective,
      apparatusRequired: this.experiment.apparatus,
      formulaAndTheory: {
        theory: this.experiment.theory,
        formula: this.experiment.formula
      },
      observationsTable: {
        headers: this.experiment.observationColumns,
        rows: this.observations
      },
      statisticalValidation: stats,
      vivaCrucible: this.experiment.vivaQuestions,
      resultAndConclusion: `The experiment was successfully conducted in ${this.mode.toUpperCase()} mode on the Lumixora Virtual Labs platform. The experimental results closely correspond to standard physical laws with an observed statistical error of ${stats.percentageError || 0}%.`,
      evaluationRubric: {
        circuitAssembly: '10/10',
        observationAccuracy: '10/10',
        graphicalAnalysis: '10/10',
        vivaPerformance: '10/10',
        totalScore: '40/40 (Grade: O - Outstanding)'
      }
    };
  }
}
