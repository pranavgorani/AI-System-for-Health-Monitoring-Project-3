import {
  FlightState,
  EngineTelemetry,
  SubsystemHealth,
  AnomalyOutput,
  FaultPrediction,
  RulEstimate,
  Alert,
  MaintenanceAdvisory,
  MaintenanceRecord,
  CanMessage,
  ActiveFaultInjection,
  ActiveFaultType,
  UserRole,
  SensorQualityReport,
  PhysicsModelOutput,
  MissionRiskAssessment,
  MissionAssessmentStatus,
  ResearchSessionRecord,
  SavedChartComparison,
  DashboardWidgetConfig,
} from './types';
import {
  calculateNextTelemetry,
  calculatePhysicsResiduals,
  DEFAULT_COEFFICIENTS,
  EngineCoefficients,
} from './engine/physicsModel';
import { calculateSubsystemHealth } from './engine/healthCalculator';
import { validateSensors } from './engine/sensorValidator';
import { detectAnomalies, resetAnomalyDetectorState } from './ml/anomalyDetector';
import { classifyFaults } from './ml/faultClassifier';
import { estimateRul, DegradationLevel } from './ml/rulEstimator';
import { telemetryToCanFrames } from './engine/canSimulator';

export const DEFAULT_DASHBOARD_WIDGETS: DashboardWidgetConfig[] = [
  { id: 'health-overview', label: 'Engine Health & Digital Twin Preview', visible: true },
  { id: 'kpi-cards', label: '8-Channel KPI Telemetry Cards', visible: true },
  { id: 'subsystems', label: 'Subsystem Health Matrix', visible: true },
  { id: 'telemetry-charts', label: 'Live Telemetry Trend Charts', visible: true },
  { id: 'ai-insights', label: 'VITRION Neural & Anomaly Insights', visible: true },
  { id: 'research-notes', label: 'Scenario Controls & Research Notes', visible: true },
  { id: 'events-reports', label: 'Recent Events & Data Quality', visible: true },
];

export interface AppState {
  // Auth & Roles (Fictional demonstrator profiles, clearly separated from production auth)
  userRole: UserRole;
  isAuthenticated: boolean;
  authMode: 'DEMO_SANDBOX';
  currentUser: {
    name: string;
    callsign: string;
    email: string;
    role: UserRole;
  };

  // Bench & Platform Identifiers
  isDemoMode: boolean;
  engineId: string;
  uavId: string;
  missionId: string;
  isSimulating: boolean;
  simulationRateHz: 1 | 2 | 5 | 10;
  simulationSeed: number;
  rapidThrottleCycles: boolean;
  isCanActive: boolean;

  // Engine State Machine
  flightState: FlightState;
  coefficients: EngineCoefficients;
  degradationLevel: DegradationLevel;
  customDegradationRate: number;
  activeFault: ActiveFaultInjection;

  // Real-time Pipeline Outputs
  currentTelemetry: EngineTelemetry;
  telemetryHistory: EngineTelemetry[]; // bounded up to 180 points
  sensorReport: SensorQualityReport;
  physicsOutput: PhysicsModelOutput;
  health: SubsystemHealth;
  anomalies: AnomalyOutput;
  faults: FaultPrediction[];
  rul: RulEstimate;
  missionAssessment: MissionRiskAssessment;
  canMessages: CanMessage[];

  // Operational & Research Queues
  alerts: Alert[];
  maintenanceAdvisories: MaintenanceAdvisory[];
  maintenanceRecords: MaintenanceRecord[];
  savedSessions: ResearchSessionRecord[];
  uploadedDatasets: { name: string; rows: EngineTelemetry[]; importedAt: string }[];
  savedComparisons: SavedChartComparison[];
  researchNotes: string;
  dashboardWidgets: DashboardWidgetConfig[];
  reducedMotion: boolean;

  // Replay System (isolated from active live simulation)
  isReplaying: boolean;
  replayIndex: number;
  replaySpeed: number;
}

const DETERMINISTIC_INIT_TS = '2026-09-20T08:00:00.000Z';

function computeMissionRisk(
  t: EngineTelemetry,
  health: SubsystemHealth,
  faults: FaultPrediction[],
  anomalies: AnomalyOutput
): MissionRiskAssessment {
  const fuelMarginPct = Math.max(0, Math.min(100, Math.round((t.fuel_level / 120) * 100)));
  const thermalMarginPct = Math.max(0, Math.min(100, Math.round(100 - (t.cht_avg / 155) * 100)));
  const oilPressureMarginPct = Math.max(0, Math.min(100, Math.round((t.oil_pressure / 5.0) * 100)));
  const vibrationMarginPct = Math.max(0, Math.min(100, Math.round(100 - (t.vibration_rms / 6.0) * 100)));

  let assessment: MissionAssessmentStatus = 'GO';
  let primaryRisk = 'Nominal simulated test-bench parameters across propulsion subsystems';
  let recommendation = 'Continue bench profile within calibrated envelope.';
  let restriction: string | undefined = undefined;
  let interruptionRisk: MissionRiskAssessment['interruptionRiskCategory'] = 'LOW';

  const hasCriticalFault = faults.some((f) => f.severity === 'CRITICAL') || health.overall < 50;
  const hasInjectorDegradation = faults.some(
    (f) => f.faultType === 'INJECTOR_DEGRADATION' || f.faultName.includes('Injector')
  );

  if (hasCriticalFault) {
    assessment = 'MAINTENANCE_REQUIRED';
    primaryRisk = faults[0]?.faultName || 'Critical simulated propulsion subsystem degradation';
    recommendation = 'Halt synthetic bench run and inspect simulated threshold exceedance.';
    restriction = 'Reduce bench power setting below 65% throttle';
    interruptionRisk = 'CRITICAL';
  } else if (hasInjectorDegradation) {
    assessment = 'CONDITIONAL_GO';
    primaryRisk = 'Reduced thermal and fuel trim margin on Cylinder #3';
    recommendation = 'Inspect Cylinder 3 injector calibration and verify EGT thermocouple plausibility.';
    restriction = 'Limit continuous simulated RPM to 4800; avoid rapid throttle steps';
    interruptionRisk = 'MEDIUM';
  } else if (faults.length > 0 || health.overall < 75 || thermalMarginPct < 15 || anomalies.isAnomaly) {
    assessment = 'CONDITIONAL_GO';
    primaryRisk = faults[0]?.faultName || 'Elevated anomaly score or reduced thermal margin';
    recommendation = 'Maintain elevated channel monitoring and verify sensor quality before drawing conclusions.';
    restriction = 'Avoid high-altitude / high-load transients in test profile';
    interruptionRisk = 'MEDIUM';
  }

  const faultRiskByFlightPhase = [
    {
      phase: 'TAKEOFF' as FlightState,
      riskLevel: (hasCriticalFault ? 'HIGH' : hasInjectorDegradation ? 'MEDIUM' : 'LOW') as 'LOW' | 'MEDIUM' | 'HIGH',
      notes: 'Full 100% throttle thermal surge',
    },
    {
      phase: 'CLIMB' as FlightState,
      riskLevel: (hasInjectorDegradation ? 'MEDIUM' : 'LOW') as 'LOW' | 'MEDIUM' | 'HIGH',
      notes: 'High manifold boost with elevated thermal load',
    },
    {
      phase: 'CRUISE' as FlightState,
      riskLevel: (hasCriticalFault ? 'HIGH' : 'LOW') as 'LOW' | 'MEDIUM' | 'HIGH',
      notes: 'Steady-state endurance bench cruise',
    },
    {
      phase: 'HIGH_LOAD' as FlightState,
      riskLevel: (hasInjectorDegradation ? 'HIGH' : 'MEDIUM') as 'LOW' | 'MEDIUM' | 'HIGH',
      notes: 'Rapid throttle transition stress profile',
    },
    {
      phase: 'DESCENT' as FlightState,
      riskLevel: 'LOW' as const,
      notes: 'Low-power cooling phase',
    },
  ];

  return {
    assessment,
    primaryRisk,
    fuelMarginPct,
    thermalMarginPct,
    oilPressureMarginPct,
    vibrationMarginPct,
    interruptionRiskCategory: interruptionRisk,
    faultRiskByFlightPhase,
    recommendation,
    operatingRestriction: restriction,
    disclaimer:
      'Synthetic research margin estimate only; not a certified avionics or operational clearance decision.',
  };
}

const INITIAL_TELEMETRY: EngineTelemetry = calculateNextTelemetry(
  null,
  'CRUISE',
  DEFAULT_COEFFICIENTS,
  { type: 'NONE', subsystem: 'none', severity: 0, startedAt: '', notes: '' },
  0,
  { seed: 202609, deterministicTimestamp: DETERMINISTIC_INIT_TS }
);
const INITIAL_SENSOR_REPORT = validateSensors(INITIAL_TELEMETRY, []);
const INITIAL_PHYSICS = calculatePhysicsResiduals(INITIAL_TELEMETRY);
const INITIAL_HEALTH = calculateSubsystemHealth(INITIAL_TELEMETRY, INITIAL_SENSOR_REPORT);
const INITIAL_ANOMALIES = detectAnomalies(INITIAL_TELEMETRY, INITIAL_PHYSICS, INITIAL_SENSOR_REPORT);
const INITIAL_FAULTS = classifyFaults(
  INITIAL_TELEMETRY,
  { type: 'NONE', subsystem: 'none', severity: 0, startedAt: '', notes: '' },
  INITIAL_PHYSICS,
  INITIAL_SENSOR_REPORT
);
const INITIAL_RUL = estimateRul(
  INITIAL_HEALTH.overall,
  INITIAL_TELEMETRY.engine_hours,
  'NORMAL',
  undefined,
  INITIAL_FAULTS,
  INITIAL_PHYSICS,
  INITIAL_SENSOR_REPORT
);
const INITIAL_MISSION_ASSESSMENT = computeMissionRisk(
  INITIAL_TELEMETRY,
  INITIAL_HEALTH,
  INITIAL_FAULTS,
  INITIAL_ANOMALIES
);

const SEEDED_SESSIONS: ResearchSessionRecord[] = [
  {
    id: 'SES-BENCH-01',
    name: 'Baseline Steady Cruise Run (Seed 202609)',
    createdAt: '2026-09-18T10:15:00.000Z',
    scenario: 'NONE',
    seed: 202609,
    flightState: 'CRUISE',
    notes: 'Nominal 4-cylinder opposed bench baseline under ISA standard conditions.',
    summary: {
      avgHealth: 96,
      minHealth: 94,
      maxEgt: 774,
      maxCht: 129,
      maxVibration: 3.3,
      peakAnomalyScore: 0.16,
      frameCount: 120,
    },
    frames: [],
    bookmarked: true,
  },
  {
    id: 'SES-INJ3-02',
    name: 'Cyl 3 Injector Ramp Benchmark (Seed 404103)',
    createdAt: '2026-09-19T14:40:00.000Z',
    scenario: 'GRADUAL_INJECTOR_DEGRADATION',
    seed: 404103,
    flightState: 'CRUISE',
    notes: 'Gradual +46°C EGT3 divergence with +8% compensatory fuel trim and +14% vibration RMS.',
    summary: {
      avgHealth: 81,
      minHealth: 73,
      maxEgt: 832,
      maxCht: 138,
      maxVibration: 3.9,
      peakAnomalyScore: 0.64,
      frameCount: 120,
    },
    frames: [],
    bookmarked: true,
  },
];

const INITIAL_MAINTENANCE_RECORDS: MaintenanceRecord[] = [
  {
    id: 'REC-001',
    title: 'Bench Cell Pre-Run Thermocouple Zero-Point Check',
    component: 'EGT Type-K Harness (Cyl 1-4)',
    subsystem: 'Sensors & Instrumentation',
    status: 'VERIFIED',
    priority: 'LOW',
    origin: 'MANUAL_ENTRY',
    inspector: 'Research Operator (Bench Lead)',
    notes: 'Verified cold-junction compensation across all 4 exhaust ports prior to synthetic test profile.',
    attachments: [{ name: 'thermocouple-bench-log.txt', sizeLabel: '4.2 KB', addedAt: '2026-09-18T09:30:00Z' }],
    createdAt: '2026-09-18T09:30:00.000Z',
    updatedAt: '2026-09-18T09:45:00.000Z',
  },
  {
    id: 'REC-002',
    title: 'Cylinder 3 Injector Spray Pattern Bench Inspection',
    component: 'Fuel Injector #3 Nozzle',
    subsystem: 'Fuel Injection & Combustion',
    status: 'OPEN',
    priority: 'MEDIUM',
    origin: 'MODEL_SUMMARY',
    inspector: 'VITRION Research Summary',
    notes: 'Generated from synthetic injector degradation scenario study; requires manual bench verification.',
    attachments: [],
    createdAt: '2026-09-19T15:10:00.000Z',
    updatedAt: '2026-09-19T15:10:00.000Z',
  },
];

export const INITIAL_STATE: AppState = {
  userRole: 'ADMIN',
  isAuthenticated: true,
  authMode: 'DEMO_SANDBOX',
  currentUser: {
    name: 'Research Bench Lead',
    callsign: 'VITRION-LAB-01',
    email: 'admin.demo@vitrion.local',
    role: 'ADMIN',
  },
  isDemoMode: true,
  engineId: 'VITRION-TB-01',
  uavId: 'CELL-BENCH-04',
  missionId: 'RUN-2026-09',
  isSimulating: true,
  simulationRateHz: 1,
  simulationSeed: 202609,
  rapidThrottleCycles: false,
  isCanActive: true,
  flightState: 'CRUISE',
  coefficients: { ...DEFAULT_COEFFICIENTS },
  degradationLevel: 'NORMAL',
  customDegradationRate: 0.25,
  activeFault: { type: 'NONE', subsystem: 'none', severity: 0, startedAt: '', notes: '' },
  currentTelemetry: INITIAL_TELEMETRY,
  telemetryHistory: [INITIAL_TELEMETRY],
  sensorReport: INITIAL_SENSOR_REPORT,
  physicsOutput: INITIAL_PHYSICS,
  health: INITIAL_HEALTH,
  anomalies: INITIAL_ANOMALIES,
  faults: INITIAL_FAULTS,
  rul: INITIAL_RUL,
  missionAssessment: INITIAL_MISSION_ASSESSMENT,
  canMessages: telemetryToCanFrames(INITIAL_TELEMETRY),
  alerts: [
    {
      id: 'ALT-101',
      timestamp: DETERMINISTIC_INIT_TS,
      severity: 'INFO',
      subsystem: 'Telemetry Bridge',
      description: 'Virtual CAN 2.0B / J1939 synthetic telemetry stream initialized',
      evidence: 'All primary synthetic channels initialized and passing plausibility checks',
      recommendedAction: 'Monitor baseline telemetry or launch a Virtual Lab scenario',
      acknowledged: true,
      resolved: false,
    },
  ],
  maintenanceAdvisories: [
    {
      id: 'ADV-001',
      issue: 'Routine 50-hr Bench Injector Flow Verification (Simulated)',
      subsystem: 'Combustion System',
      priority: 'LOW',
      reason: 'Simulated operating hours approaching routine bench inspection interval',
      confidence: 96,
      suggestedInspection: 'Inspect Cylinder 3 nozzle spray uniformity and thermocouple seating.',
      detectedCondition: 'Nominal synthetic wear profile',
      supportingEvidence: ['Simulated operating hours: 142.5 hrs', 'Cylinder EGT spread within nominal bounds'],
      estimatedUrgencyHours: 7.5,
      status: 'SCHEDULED',
    },
  ],
  maintenanceRecords: INITIAL_MAINTENANCE_RECORDS,
  savedSessions: SEEDED_SESSIONS,
  uploadedDatasets: [],
  savedComparisons: [
    {
      id: 'CMP-001',
      name: 'Cyl 3 EGT vs Fuel Flow',
      primaryChannel: 'egt_3',
      secondaryChannel: 'fuel_flow',
      createdAt: '2026-09-19T12:00:00.000Z',
    },
  ],
  researchNotes:
    'Evaluating VITRION 3.0 grey-box physics residuals against synthetic Cylinder 3 injector restriction profiles.',
  dashboardWidgets: DEFAULT_DASHBOARD_WIDGETS,
  reducedMotion: false,
  isReplaying: false,
  replayIndex: 0,
  replaySpeed: 1.0,
};

let state: AppState = { ...INITIAL_STATE };
const listeners = new Set<() => void>();
const STORAGE_KEY = 'vitrion_ai_workspace_v3';

export function getState(): AppState {
  return state;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function persistWorkspace(): void {
  if (typeof window === 'undefined') return;
  try {
    const payload = {
      maintenanceRecords: state.maintenanceRecords,
      savedSessions: state.savedSessions.slice(0, 20),
      savedComparisons: state.savedComparisons,
      researchNotes: state.researchNotes,
      dashboardWidgets: state.dashboardWidgets,
      reducedMotion: state.reducedMotion,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota or storage restriction errors cleanly
  }
}

let hasHydratedStorage = false;
export function hydrateClientWorkspace(): void {
  if (typeof window === 'undefined' || hasHydratedStorage) return;
  hasHydratedStorage = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    state = {
      ...state,
      maintenanceRecords: Array.isArray(parsed.maintenanceRecords)
        ? parsed.maintenanceRecords
        : state.maintenanceRecords,
      savedSessions: Array.isArray(parsed.savedSessions) ? parsed.savedSessions : state.savedSessions,
      savedComparisons: Array.isArray(parsed.savedComparisons)
        ? parsed.savedComparisons
        : state.savedComparisons,
      researchNotes: typeof parsed.researchNotes === 'string' ? parsed.researchNotes : state.researchNotes,
      dashboardWidgets: Array.isArray(parsed.dashboardWidgets)
        ? parsed.dashboardWidgets
        : state.dashboardWidgets,
      reducedMotion: Boolean(parsed.reducedMotion),
    };
    if (state.reducedMotion) {
      document.documentElement.classList.add('reduce-motion');
    }
    notify();
  } catch {
    // Ignore malformed localStorage gracefully
  }
}

function notify(): void {
  listeners.forEach((l) => l());
}

let tickCounter = 0;

export function processTelemetryFrame(
  nextTelem: EngineTelemetry,
  activeFault: ActiveFaultInjection = state.activeFault
) {
  const sensorReport = validateSensors(nextTelem, state.telemetryHistory);
  const physicsOutput = calculatePhysicsResiduals(nextTelem, state.coefficients);
  const nextHealth = calculateSubsystemHealth(nextTelem, sensorReport);
  const nextAnomalies = detectAnomalies(nextTelem, physicsOutput, sensorReport);
  const nextFaults = classifyFaults(nextTelem, activeFault, physicsOutput, sensorReport);
  const nextRul = estimateRul(
    nextHealth.overall,
    nextTelem.engine_hours,
    state.degradationLevel,
    state.customDegradationRate,
    nextFaults,
    physicsOutput,
    sensorReport
  );
  const nextMissionRisk = computeMissionRisk(nextTelem, nextHealth, nextFaults, nextAnomalies);
  const nextCan = state.isCanActive ? telemetryToCanFrames(nextTelem) : state.canMessages;

  return {
    sensorReport,
    physicsOutput,
    nextHealth,
    nextAnomalies,
    nextFaults,
    nextRul,
    nextMissionRisk,
    nextCan,
  };
}

export function stepSimulation(): void {
  if (!state.isSimulating) return;

  tickCounter++;
  const nextTelem = calculateNextTelemetry(
    state.currentTelemetry,
    state.flightState,
    state.coefficients,
    state.activeFault,
    tickCounter,
    {
      seed: state.simulationSeed,
      rapidThrottleCycles: state.rapidThrottleCycles,
    }
  );

  const {
    sensorReport,
    physicsOutput,
    nextHealth,
    nextAnomalies,
    nextFaults,
    nextRul,
    nextMissionRisk,
    nextCan,
  } = processTelemetryFrame(nextTelem);

  // Bounded 180-frame buffer
  const history = [...state.telemetryHistory.slice(-179), nextTelem];

  const currentAlerts = [...state.alerts];
  const currentAdvisories = [...state.maintenanceAdvisories];
  nextFaults.forEach((f, idx) => {
    const existing = currentAlerts.find((a) => a.description.includes(f.faultName) && !a.resolved);
    if (!existing) {
      currentAlerts.unshift({
        id: `ALT-${tickCounter}-${idx}-${f.id}`,
        timestamp: nextTelem.timestamp,
        severity: f.severity === 'CRITICAL' ? 'CRITICAL' : f.severity === 'HIGH' ? 'WARNING' : 'INFO',
        subsystem: f.affectedSubsystem,
        description: `${f.faultName} detected by VITRION Diagnostic Pipeline`,
        evidence: f.detectedParameters.join('; '),
        recommendedAction: f.recommendedInspection,
        acknowledged: false,
        resolved: false,
      });

      currentAdvisories.unshift({
        id: `ADV-${tickCounter}-${idx}`,
        issue: f.faultName,
        subsystem: f.affectedSubsystem,
        priority: f.severity === 'CRITICAL' ? 'CRITICAL' : f.severity === 'HIGH' ? 'HIGH' : 'MEDIUM',
        reason: f.explanation,
        confidence: f.probability,
        suggestedInspection: f.recommendedInspection,
        detectedCondition: f.detectedParameters.join(', '),
        supportingEvidence: [
          `Model-assigned score: ${f.probability}%`,
          `Subsystem status: ${nextHealth.status}`,
          ...(f.evidence || f.detectedParameters),
        ],
        estimatedUrgencyHours: f.severity === 'CRITICAL' ? 2 : 12,
        status: 'PENDING',
      });
    }
  });

  state = {
    ...state,
    currentTelemetry: nextTelem,
    telemetryHistory: history,
    sensorReport,
    physicsOutput,
    health: nextHealth,
    anomalies: nextAnomalies,
    faults: nextFaults,
    rul: nextRul,
    missionAssessment: nextMissionRisk,
    canMessages: nextCan,
    alerts: currentAlerts.slice(0, 50),
    maintenanceAdvisories: currentAdvisories.slice(0, 30),
  };

  notify();
}

export function setFlightState(newState: FlightState): void {
  state = { ...state, flightState: newState };
  notify();
}

export function setSimulationRate(rate: 1 | 2 | 5 | 10): void {
  state = { ...state, simulationRateHz: rate };
  notify();
}

export function setSimulationSeed(seed: number): void {
  state = { ...state, simulationSeed: Math.max(1, Math.floor(seed)) };
  notify();
}

export function setRapidThrottleCycles(enabled: boolean): void {
  state = { ...state, rapidThrottleCycles: enabled };
  notify();
}

export function injectFault(
  type: ActiveFaultType,
  notes: string = '',
  severity: number = 0.85,
  rampDurationSec?: number
): void {
  let subsystem = 'Combustion';
  if (type === 'LUBRICATION_ISSUE') subsystem = 'Lubrication';
  else if (type === 'ABNORMAL_VIBRATION') subsystem = 'Crankshaft & Propeller';
  else if (type.includes('SENSOR')) subsystem = 'Sensors & Instrumentation';
  else if (type === 'ELECTRICAL_FAULT') subsystem = 'Electrical & Bus';
  else if (type === 'OVERHEATING') subsystem = 'Cooling & Thermal';
  else if (type === 'GRADUAL_INJECTOR_DEGRADATION') subsystem = 'Fuel Injection & Combustion';

  state = {
    ...state,
    activeFault: {
      type,
      subsystem,
      severity: Math.max(0.1, Math.min(1.0, severity)),
      startedAt: new Date().toISOString(),
      startedTick: tickCounter,
      rampDurationSec: rampDurationSec && rampDurationSec > 0 ? rampDurationSec : undefined,
      notes: notes || `Synthetic injection of ${type} research profile`,
      affectedCylinder: type.includes('INJECTOR') || type === 'MISFIRE' ? 3 : undefined,
    },
  };
  notify();
}

export function clearFault(): void {
  resetAnomalyDetectorState();
  state = {
    ...state,
    activeFault: { type: 'NONE', subsystem: 'none', severity: 0, startedAt: '', notes: '' },
  };
  notify();
}

export function toggleSimulation(): void {
  state = { ...state, isSimulating: !state.isSimulating };
  notify();
}

export function toggleCanStream(): void {
  state = { ...state, isCanActive: !state.isCanActive };
  notify();
}

export function injectManualCanFrame(frame: Omit<CanMessage, 'id' | 'timestamp'>): void {
  const created: CanMessage = {
    ...frame,
    id: `CAN-MAN-${Date.now()}`,
    timestamp: new Date().toISOString(),
  };
  state = {
    ...state,
    canMessages: [created, ...state.canMessages].slice(0, 40),
  };
  notify();
}

export function setDegradation(level: DegradationLevel, customRate?: number): void {
  const nextRul = estimateRul(
    state.health.overall,
    state.currentTelemetry.engine_hours,
    level,
    customRate ?? state.customDegradationRate,
    state.faults,
    state.physicsOutput,
    state.sensorReport
  );
  state = {
    ...state,
    degradationLevel: level,
    customDegradationRate: customRate ?? state.customDegradationRate,
    rul: nextRul,
  };
  notify();
}

export function acknowledgeAlert(alertId: string): void {
  state = {
    ...state,
    alerts: state.alerts.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a)),
  };
  notify();
}

export function resolveAlert(alertId: string): void {
  state = {
    ...state,
    alerts: state.alerts.map((a) => (a.id === alertId ? { ...a, resolved: true, acknowledged: true } : a)),
  };
  notify();
}

export function updateAdvisoryStatus(id: string, status: MaintenanceAdvisory['status']): void {
  state = {
    ...state,
    maintenanceAdvisories: state.maintenanceAdvisories.map((m) =>
      m.id === id ? { ...m, status } : m
    ),
  };
  notify();
}

export function addMaintenanceRecord(
  record: Omit<MaintenanceRecord, 'id' | 'createdAt' | 'updatedAt'>
): void {
  const now = new Date().toISOString();
  const created: MaintenanceRecord = {
    ...record,
    id: `REC-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: now,
    updatedAt: now,
  };
  state = {
    ...state,
    maintenanceRecords: [created, ...state.maintenanceRecords],
  };
  persistWorkspace();
  notify();
}

export function updateMaintenanceRecordStatus(
  id: string,
  status: MaintenanceRecord['status']
): void {
  const now = new Date().toISOString();
  state = {
    ...state,
    maintenanceRecords: state.maintenanceRecords.map((r) =>
      r.id === id ? { ...r, status, updatedAt: now } : r
    ),
  };
  persistWorkspace();
  notify();
}

export function saveResearchSession(name: string, notes: string): ResearchSessionRecord {
  const frames = [...state.telemetryHistory];
  const avgHealth = state.health.overall;
  const maxEgt = frames.reduce((m, f) => Math.max(m, f.egt_1, f.egt_2, f.egt_3, f.egt_4), 0);
  const maxCht = frames.reduce((m, f) => Math.max(m, f.cht_1, f.cht_2, f.cht_3, f.cht_4), 0);
  const maxVibration = frames.reduce((m, f) => Math.max(m, f.vibration_rms), 0);

  const session: ResearchSessionRecord = {
    id: `SES-${Date.now().toString(36).toUpperCase()}`,
    name: name.trim() || `Bench Session ${state.savedSessions.length + 1}`,
    createdAt: new Date().toISOString(),
    scenario: state.activeFault.type,
    seed: state.simulationSeed,
    flightState: state.flightState,
    notes: notes.trim() || state.researchNotes,
    summary: {
      avgHealth,
      minHealth: Math.min(avgHealth, state.health.overall),
      maxEgt,
      maxCht,
      maxVibration,
      peakAnomalyScore: state.anomalies.score,
      frameCount: frames.length,
    },
    frames: frames.slice(-120),
    bookmarked: false,
  };

  state = {
    ...state,
    savedSessions: [session, ...state.savedSessions].slice(0, 20),
  };
  persistWorkspace();
  notify();
  return session;
}

export function toggleBookmarkSession(id: string): void {
  state = {
    ...state,
    savedSessions: state.savedSessions.map((s) =>
      s.id === id ? { ...s, bookmarked: !s.bookmarked } : s
    ),
  };
  persistWorkspace();
  notify();
}

export function addUploadedDataset(name: string, rows: EngineTelemetry[]): void {
  state = {
    ...state,
    uploadedDatasets: [
      { name, rows, importedAt: new Date().toISOString() },
      ...state.uploadedDatasets.filter((d) => d.name !== name),
    ].slice(0, 10),
  };
  notify();
}

export function saveChartComparison(primaryChannel: string, secondaryChannel: string, name?: string): void {
  const item: SavedChartComparison = {
    id: `CMP-${Date.now().toString(36).toUpperCase()}`,
    name: name?.trim() || `${primaryChannel.toUpperCase()} vs ${secondaryChannel.toUpperCase()}`,
    primaryChannel,
    secondaryChannel,
    createdAt: new Date().toISOString(),
  };
  state = {
    ...state,
    savedComparisons: [item, ...state.savedComparisons].slice(0, 12),
  };
  persistWorkspace();
  notify();
}

export function removeChartComparison(id: string): void {
  state = {
    ...state,
    savedComparisons: state.savedComparisons.filter((c) => c.id !== id),
  };
  persistWorkspace();
  notify();
}

export function setResearchNotes(notes: string): void {
  state = { ...state, researchNotes: notes };
  persistWorkspace();
  notify();
}

export function setWidgetVisibility(id: string, visible: boolean): void {
  state = {
    ...state,
    dashboardWidgets: state.dashboardWidgets.map((w) => (w.id === id ? { ...w, visible } : w)),
  };
  persistWorkspace();
  notify();
}

export function restoreDefaultWidgets(): void {
  state = {
    ...state,
    dashboardWidgets: DEFAULT_DASHBOARD_WIDGETS.map((w) => ({ ...w })),
  };
  persistWorkspace();
  notify();
}

export function setReducedMotion(enabled: boolean): void {
  state = { ...state, reducedMotion: enabled };
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('reduce-motion', enabled);
  }
  persistWorkspace();
  notify();
}

export function setRole(role: UserRole): void {
  const emailMap: Record<UserRole, string> = {
    ADMIN: 'admin.demo@vitrion.local',
    OPERATOR: 'operator.demo@vitrion.local',
    MAINTENANCE_ENGINEER: 'maintenance.demo@vitrion.local',
    ANALYST: 'analyst.demo@vitrion.local',
  };

  state = {
    ...state,
    userRole: role,
    currentUser: {
      ...state.currentUser,
      role,
      email: emailMap[role],
    },
  };
  notify();
}

export function setEngineId(engineId: string): void {
  state = { ...state, engineId };
  notify();
}

export function setMissionId(missionId: string): void {
  state = { ...state, missionId };
  notify();
}

export function updateCoefficients(coeffs: Partial<EngineCoefficients>): void {
  state = {
    ...state,
    coefficients: { ...state.coefficients, ...coeffs },
  };
  notify();
}

export function resetToDefaults(): void {
  resetAnomalyDetectorState();
  tickCounter = 0;
  state = {
    ...INITIAL_STATE,
    telemetryHistory: [INITIAL_TELEMETRY],
    dashboardWidgets: state.dashboardWidgets,
    savedSessions: state.savedSessions,
    maintenanceRecords: state.maintenanceRecords,
    savedComparisons: state.savedComparisons,
    reducedMotion: state.reducedMotion,
  };
  notify();
}
