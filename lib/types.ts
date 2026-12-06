export type FlightState =
  | 'IDLE'
  | 'TAXI'
  | 'TAKEOFF'
  | 'CLIMB'
  | 'CRUISE'
  | 'HIGH_LOAD'
  | 'DESCENT'
  | 'LANDING'
  | 'SHUTDOWN';

export type HealthStatus = 'NORMAL' | 'GOOD' | 'DEGRADED' | 'CRITICAL';
export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL';
export type FaultSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type UserRole = 'ADMIN' | 'OPERATOR' | 'MAINTENANCE_ENGINEER' | 'ANALYST';

export type ValidationStatus = 'VALID' | 'SUSPECT' | 'INVALID' | 'OUT_OF_RANGE';
export type SourceType = 'SIMULATED' | 'SYNTHETIC_REPLAY' | 'CAN_TESTBED';

export interface EngineTelemetry {
  timestamp: string;
  engine_id: string;
  mission_id: string;
  flight_state: FlightState;

  // Core mechanics
  rpm: number;
  throttle: number;
  engine_load: number;
  engine_hours: number;
  manifold_pressure: number;
  load_estimate: number;

  // Thermal parameters (Cylinder Head & Exhaust Gas Temperatures)
  cht_1: number;
  cht_2: number;
  cht_3: number;
  cht_4: number;
  cht_avg: number;
  egt_1: number;
  egt_2: number;
  egt_3: number;
  egt_4: number;
  egt_avg: number;

  // Fluid Dynamics & Lubrication
  oil_pressure: number;
  oil_temperature: number;
  fuel_flow: number;
  fuel_level: number;

  // Mechanical Dynamics
  vibration_rms: number;
  vibration_peak: number;
  injection_timing: number;

  // Electrical & Environmental
  battery_voltage: number;
  alternator_current: number;
  altitude: number;
  ambient_temperature: number;
  ambient_pressure: number;

  // Efficiency
  efficiency: number;

  // Telemetry metadata & Sensor Quality
  can_frame_id: string;
  signal_quality: number;
  missing_data_flag: boolean;
  validation_status: ValidationStatus;
  source_type: SourceType;
  dataset_version: string;
  model_version: string;
}

export const PARAMETER_UNITS: Record<string, string> = {
  rpm: 'RPM',
  throttle: '%',
  engine_load: '%',
  engine_hours: 'hrs',
  manifold_pressure: 'hPa',
  load_estimate: '%',
  cht_1: '°C',
  cht_2: '°C',
  cht_3: '°C',
  cht_4: '°C',
  cht_avg: '°C',
  egt_1: '°C',
  egt_2: '°C',
  egt_3: '°C',
  egt_4: '°C',
  egt_avg: '°C',
  oil_pressure: 'bar',
  oil_temperature: '°C',
  fuel_flow: 'L/h',
  fuel_level: 'L',
  vibration_rms: 'mm/s',
  vibration_peak: 'mm/s',
  injection_timing: '°BTDC',
  battery_voltage: 'V',
  alternator_current: 'A',
  altitude: 'ft',
  ambient_temperature: '°C',
  ambient_pressure: 'hPa',
  efficiency: '%',
};

// ==========================================
// SENSOR AND DATA-QUALITY LAYER TYPES
// ==========================================
export type SensorAnomalyType = 'ENGINE_ANOMALY' | 'SENSOR_ANOMALY' | 'COMM_ANOMALY' | 'UNKNOWN';
export type SensorChannelStatus = 'HEALTHY' | 'SUSPECT' | 'DEGRADED' | 'FAILED' | 'FROZEN' | 'DRIFT';

export interface SensorChannelHealth {
  channel: string;
  label: string;
  currentValue: number;
  unit: string;
  status: SensorChannelStatus;
  confidence: number;
  anomalyType: SensorAnomalyType;
  reason: string;
  lastValidUpdate: string;
  qualityScore: number;
  isFrozen: boolean;
  isDrifting: boolean;
  rateOfChange: number;
}

export interface SensorQualityReport {
  overallSensorConfidence: number;
  validChannelCount: number;
  suspectChannelCount: number;
  failedChannelCount: number;
  anomalyClassification: SensorAnomalyType;
  channels: Record<string, SensorChannelHealth>;
  timestamp: string;
}

// ==========================================
// PHYSICS GREY-BOX RESIDUAL TYPES
// ==========================================
export type ModelValidityRegion =
  | 'VALID_OPERATING_REGION'
  | 'EXTRAPOLATED_REGION'
  | 'OUT_OF_DOMAIN_REGION';

export interface ParameterResidual {
  parameter: string;
  label: string;
  actual: number;
  expected: number;
  residual: number;
  normalizedResidual: number;
  unit: string;
  trend: 'STABLE' | 'DIVERGING' | 'CONVERGING';
  modelConfidence: number;
  modelValidity: ModelValidityRegion;
}

export interface PhysicsModelOutput {
  validityRegion: ModelValidityRegion;
  validityMessage?: string;
  modelConfidence: number;
  expectedValues: {
    egt_avg: number;
    egt_1: number;
    egt_2: number;
    egt_3: number;
    egt_4: number;
    cht_avg: number;
    cht_1: number;
    cht_2: number;
    cht_3: number;
    cht_4: number;
    oil_pressure: number;
    oil_temperature: number;
    fuel_flow: number;
    vibration_rms: number;
    efficiency: number;
  };
  residuals: ParameterResidual[];
}

export interface SubsystemHealth {
  overall: number;
  combustion: number;
  fuel_system: number;
  lubrication: number;
  cooling: number;
  exhaust: number;
  crankshaft: number;
  propeller: number;
  electrical: number;
  sensors: number;
  status: HealthStatus;
  confidence: number;
  contributions?: Record<string, number>;
  disclaimer: string;
}

export interface ContributingFactor {
  parameter: string;
  contribution: number;
  direction: 'higher' | 'lower' | 'erratic';
  severity: 'low' | 'medium' | 'high';
  baseline: number;
  current: number;
  unit: string;
}

export interface AnomalyOutput {
  score: number;
  classification: 'NORMAL' | 'INFORMATION' | 'ADVISORY' | 'WARNING' | 'CRITICAL';
  confidence: number;
  contributingFactors: ContributingFactor[];
  isAnomaly: boolean;
  modelType: string;
  dataQuality: number;
  affectedParameter?: string;
  affectedCylinder?: number | 'ALL';
  persistenceDurationSec: number;
  detectionLeadTimeSec: number;
  explanation: string;
}

export type FaultClassificationType =
  | 'MISFIRE'
  | 'INJECTOR_DEGRADATION'
  | 'IGNITION_TIMING_ABNORMALITY'
  | 'LUBRICATION_PRESSURE_LOSS'
  | 'OVERHEATING_TREND'
  | 'ABNORMAL_VIBRATION'
  | 'COMBUSTION_INSTABILITY'
  | 'EGT_SENSOR_DRIFT'
  | 'OIL_PRESSURE_SENSOR_FAILURE'
  | 'ELECTRICAL_ALTERNATOR_FAULT'
  | 'CAN_FRAME_DROPOUT'
  | 'FROZEN_SENSOR';

export interface AlternativeHypothesis {
  faultName: string;
  probability: number;
  rationale: string;
}

export interface FaultPrediction {
  id: string;
  faultName: string;
  faultType?: FaultClassificationType;
  probability: number;
  affectedSubsystem: string;
  affectedCylinder?: number | 'ALL';
  detectedParameters: string[];
  evidence?: string[];
  alternativeHypotheses?: AlternativeHypothesis[];
  severity: FaultSeverity;
  firstDetectedTime: string;
  currentStatus: 'ACTIVE' | 'RESOLVING' | 'CLEARED';
  recommendedInspection: string;
  explanation: string;
  dataLimitations?: string;
}

export interface RulProjection {
  hoursAhead: number;
  projectedHealth: number;
  status: HealthStatus;
  confidenceMin: number;
  confidenceMax: number;
}

export interface RulEstimate {
  predictedComponent: string;
  endOfLifeCriterion: string;
  currentDegradationIndicator: string;
  estimatedHours: number;
  confidenceInterval: [number, number];
  confidenceLevel: number;
  degradationRatePerHour: number;
  projectedCurve: RulProjection[];
  baselineUsefulLife: number;
  consumedHours: number;
  dataSource: string;
  modelStatus: string;
  statusDisclaimer: string;
}

export interface Alert {
  id: string;
  timestamp: string;
  severity: AlertSeverity;
  subsystem: string;
  description: string;
  evidence: string;
  recommendedAction: string;
  acknowledged: boolean;
  resolved: boolean;
}

export interface MaintenanceAdvisory {
  id: string;
  issue: string;
  subsystem: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  reason: string;
  confidence: number;
  suggestedInspection: string;
  detectedCondition: string;
  supportingEvidence: string[];
  estimatedUrgencyHours: number;
  status: 'PENDING' | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface MaintenanceRecord {
  id: string;
  title: string;
  component: string;
  subsystem: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'VERIFIED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  origin: 'MANUAL_ENTRY' | 'MODEL_SUMMARY';
  inspector: string;
  notes: string;
  attachments: { name: string; sizeLabel: string; addedAt: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface CanMessage {
  id: string;
  canId: string;
  signal: string;
  value: number | string;
  unit: string;
  timestamp: string;
  status: 'OK' | 'WARNING' | 'ERROR';
}

export type ActiveFaultType =
  | 'NONE'
  | 'GRADUAL_INJECTOR_DEGRADATION'
  | 'MISFIRE'
  | 'INJECTOR_ABNORMALITY'
  | 'COMBUSTION_DEGRADATION'
  | 'LUBRICATION_ISSUE'
  | 'OVERHEATING'
  | 'ABNORMAL_VIBRATION'
  | 'COMBUSTION_INSTABILITY'
  | 'IGNITION_TIMING'
  | 'ELECTRICAL_FAULT'
  | 'SENSOR_DRIFT'
  | 'SENSOR_FAILURE'
  | 'FROZEN_SENSOR'
  | 'CAN_DROPOUT';

export interface ActiveFaultInjection {
  type: ActiveFaultType;
  subsystem: string;
  severity: number;
  startedAt: string;
  notes: string;
  rampDurationSec?: number;
  startedTick?: number;
  affectedCylinder?: number;
  affectedParameter?: string;
  expectedSymptom?: string;
  expectedLeadTimeSec?: number;
}

export interface MissionRiskAssessment {
  assessment: 'GO' | 'CONDITIONAL_GO' | 'MAINTENANCE_REQUIRED';
  primaryRisk: string;
  fuelMarginPct: number;
  thermalMarginPct: number;
  oilPressureMarginPct: number;
  vibrationMarginPct: number;
  interruptionRiskCategory: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  faultRiskByFlightPhase: {
    phase: FlightState;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
    notes: string;
  }[];
  recommendation: string;
  operatingRestriction?: string;
  disclaimer: string;
}

export type MissionAssessmentStatus = MissionRiskAssessment['assessment'];

export interface ResearchSessionRecord {
  id: string;
  name: string;
  createdAt: string;
  scenario: ActiveFaultType;
  seed: number;
  flightState: FlightState;
  notes: string;
  summary: {
    avgHealth: number;
    minHealth: number;
    maxEgt: number;
    maxCht: number;
    maxVibration: number;
    peakAnomalyScore: number;
    frameCount: number;
  };
  frames: EngineTelemetry[];
  bookmarked?: boolean;
}

export interface SavedChartComparison {
  id: string;
  name: string;
  primaryChannel: string;
  secondaryChannel: string;
  createdAt: string;
}

export interface DashboardWidgetConfig {
  id: string;
  label: string;
  visible: boolean;
}
