import {
  FlightState,
  EngineTelemetry,
  ActiveFaultInjection,
  PhysicsModelOutput,
  ModelValidityRegion,
  ParameterResidual,
} from '../types';

export interface EngineCoefficients {
  bsfc: number;
  coolingEfficiency: number;
  frictionFactor: number;
  baselineVibration: number;
  ambientTempC: number;
  ambientPressureHpa: number;
  altitudeFt: number;
  displacementLiters: number;
  compressionRatio: number;
}

export const DEFAULT_COEFFICIENTS: EngineCoefficients = {
  bsfc: 0.285,
  coolingEfficiency: 1.0,
  frictionFactor: 0.08,
  baselineVibration: 2.1,
  ambientTempC: 22,
  ambientPressureHpa: 1013,
  altitudeFt: 6500,
  displacementLiters: 1.352,
  compressionRatio: 9.0,
};

interface StateTarget {
  rpm: number;
  throttle: number;
  baseFuelFlow: number;
  manifoldPressure: number;
}

const STATE_TARGETS: Record<FlightState, StateTarget> = {
  IDLE: { rpm: 1650, throttle: 12, baseFuelFlow: 7.2, manifoldPressure: 720 },
  TAXI: { rpm: 2150, throttle: 22, baseFuelFlow: 9.8, manifoldPressure: 810 },
  TAKEOFF: { rpm: 5650, throttle: 100, baseFuelFlow: 30.5, manifoldPressure: 1350 },
  CLIMB: { rpm: 5150, throttle: 85, baseFuelFlow: 25.8, manifoldPressure: 1200 },
  CRUISE: { rpm: 4650, throttle: 65, baseFuelFlow: 19.2, manifoldPressure: 1020 },
  HIGH_LOAD: { rpm: 5500, throttle: 95, baseFuelFlow: 29.0, manifoldPressure: 1320 },
  DESCENT: { rpm: 3200, throttle: 35, baseFuelFlow: 12.0, manifoldPressure: 860 },
  LANDING: { rpm: 2450, throttle: 25, baseFuelFlow: 10.2, manifoldPressure: 830 },
  SHUTDOWN: { rpm: 0, throttle: 0, baseFuelFlow: 0.0, manifoldPressure: 1013 },
};

const CHANNEL_SIGMAS: Record<string, number> = {
  egt: 22.0,
  cht: 7.5,
  oil_pressure: 0.35,
  oil_temperature: 5.0,
  fuel_flow: 1.8,
  vibration_rms: 0.45,
  efficiency: 2.5,
};

/**
 * Deterministic seeded PRNG (Mulberry32) for repeatable Virtual Lab runs.
 */
export function seededNoise(seed: number, tick: number, channelOffset = 0): number {
  let a = (seed + tick * 7919 + channelOffset * 104729) | 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
}

export function checkModelValidity(
  altitudeFt: number,
  ambientTempC: number,
  rpm: number
): { region: ModelValidityRegion; message?: string; confidence: number } {
  if (rpm > 6000 || altitudeFt > 26000 || ambientTempC < -45 || ambientTempC > 58) {
    return {
      region: 'OUT_OF_DOMAIN_REGION',
      message: 'Prediction confidence reduced: operating condition outside calibrated model envelope.',
      confidence: 45,
    };
  }

  if (altitudeFt > 20000 || ambientTempC > 46 || ambientTempC < -30 || rpm > 5750) {
    return {
      region: 'EXTRAPOLATED_REGION',
      message: 'Prediction confidence reduced: operating in extrapolated model regime.',
      confidence: 72,
    };
  }

  return {
    region: 'VALID_OPERATING_REGION',
    confidence: 96,
  };
}

export function estimateExpectedState(
  rpm: number,
  throttle: number,
  engineLoad: number,
  altitudeFt: number,
  ambientTempC: number,
  ambientPressureHpa: number,
  coeffs: EngineCoefficients = DEFAULT_COEFFICIENTS
) {
  const isRunning = rpm > 250;
  if (!isRunning) {
    return {
      egt_avg: ambientTempC,
      egt_1: ambientTempC,
      egt_2: ambientTempC,
      egt_3: ambientTempC,
      egt_4: ambientTempC,
      cht_avg: ambientTempC,
      cht_1: ambientTempC,
      cht_2: ambientTempC,
      cht_3: ambientTempC,
      cht_4: ambientTempC,
      oil_pressure: 0.0,
      oil_temperature: ambientTempC,
      fuel_flow: 0.0,
      vibration_rms: 0.05,
      efficiency: 0.0,
    };
  }

  const expectedAmbientTemp = coeffs.ambientTempC - (altitudeFt / 1000) * 1.98;
  const expectedAmbientPressure = coeffs.ambientPressureHpa * Math.exp(-altitudeFt / 27000);
  const densityRatio = (expectedAmbientPressure / 1013.25) * (288.15 / (expectedAmbientTemp + 273.15));

  const expectedFuelFlow = Math.max(
    5.0,
    Math.round((7.0 + (engineLoad / 100) * 22.5) * Math.max(0.75, Math.min(1.2, densityRatio)) * 10) / 10
  );

  const expectedEgtAvg = Math.round(625 + engineLoad * 2.12 - expectedAmbientTemp * 0.15);

  const airspeedCooling = throttle > 50 && altitudeFt > 2000 ? 9 : 3;
  const expectedChtAvg = Math.round(
    90 + engineLoad * 0.52 + expectedAmbientTemp * 0.28 - airspeedCooling * coeffs.coolingEfficiency
  );

  const expectedOilPressure =
    Math.round(Math.max(1.8, 2.2 + (rpm / 5800) * 2.8 - Math.max(0, expectedChtAvg - 110) * 0.007) * 100) / 100;

  const expectedOilTemp = Math.round(65 + engineLoad * 0.46 + coeffs.frictionFactor * 150);

  const expectedVibration = Math.round((coeffs.baselineVibration + (rpm / 5800) * 1.5) * 100) / 100;

  const expectedEfficiency =
    Math.round(Math.max(20, Math.min(36, 34.0 - (engineLoad - 70) * 0.07 - coeffs.frictionFactor * 30)) * 10) / 10;

  return {
    egt_avg: expectedEgtAvg,
    egt_1: expectedEgtAvg + 2,
    egt_2: expectedEgtAvg - 2,
    egt_3: expectedEgtAvg + 1,
    egt_4: expectedEgtAvg - 1,
    cht_avg: expectedChtAvg,
    cht_1: expectedChtAvg + 1.2,
    cht_2: expectedChtAvg - 0.8,
    cht_3: expectedChtAvg + 0.5,
    cht_4: expectedChtAvg - 0.7,
    oil_pressure: expectedOilPressure,
    oil_temperature: expectedOilTemp,
    fuel_flow: expectedFuelFlow,
    vibration_rms: expectedVibration,
    efficiency: expectedEfficiency,
  };
}

export function calculatePhysicsResiduals(
  telemetry: EngineTelemetry,
  coeffs: EngineCoefficients = DEFAULT_COEFFICIENTS
): PhysicsModelOutput {
  const validity = checkModelValidity(telemetry.altitude, telemetry.ambient_temperature, telemetry.rpm);
  const expected = estimateExpectedState(
    telemetry.rpm,
    telemetry.throttle,
    telemetry.engine_load,
    telemetry.altitude,
    telemetry.ambient_temperature,
    telemetry.ambient_pressure,
    coeffs
  );

  const residualSpecs = [
    { key: 'egt_3', label: 'Cylinder 3 EGT', actual: telemetry.egt_3, exp: expected.egt_3, unit: '°C', sigma: CHANNEL_SIGMAS.egt },
    { key: 'egt_avg', label: 'Average EGT', actual: telemetry.egt_avg, exp: expected.egt_avg, unit: '°C', sigma: CHANNEL_SIGMAS.egt },
    { key: 'cht_3', label: 'Cylinder 3 CHT', actual: telemetry.cht_3, exp: expected.cht_3, unit: '°C', sigma: CHANNEL_SIGMAS.cht },
    { key: 'cht_avg', label: 'Average CHT', actual: telemetry.cht_avg, exp: expected.cht_avg, unit: '°C', sigma: CHANNEL_SIGMAS.cht },
    { key: 'fuel_flow', label: 'Fuel Flow Rate', actual: telemetry.fuel_flow, exp: expected.fuel_flow, unit: 'L/h', sigma: CHANNEL_SIGMAS.fuel_flow },
    { key: 'oil_pressure', label: 'Engine Oil Pressure', actual: telemetry.oil_pressure, exp: expected.oil_pressure, unit: 'bar', sigma: CHANNEL_SIGMAS.oil_pressure },
    { key: 'oil_temperature', label: 'Engine Oil Temp', actual: telemetry.oil_temperature, exp: expected.oil_temperature, unit: '°C', sigma: CHANNEL_SIGMAS.oil_temperature },
    { key: 'vibration_rms', label: 'Vibration RMS', actual: telemetry.vibration_rms, exp: expected.vibration_rms, unit: 'mm/s', sigma: CHANNEL_SIGMAS.vibration_rms },
    { key: 'efficiency', label: 'Engine Efficiency', actual: telemetry.efficiency, exp: expected.efficiency, unit: '%', sigma: CHANNEL_SIGMAS.efficiency },
  ];

  const residuals: ParameterResidual[] = residualSpecs.map((s) => {
    const rawRes = Math.round((s.actual - s.exp) * 100) / 100;
    const normRes = Math.round((rawRes / s.sigma) * 100) / 100;
    const isDiverging = Math.abs(normRes) > 1.8;

    return {
      parameter: s.key,
      label: s.label,
      actual: s.actual,
      expected: s.exp,
      residual: rawRes,
      normalizedResidual: normRes,
      unit: s.unit,
      trend: isDiverging ? 'DIVERGING' : 'STABLE',
      modelConfidence: validity.confidence,
      modelValidity: validity.region,
    };
  });

  return {
    validityRegion: validity.region,
    validityMessage: validity.message,
    modelConfidence: validity.confidence,
    expectedValues: expected,
    residuals,
  };
}

export interface SimulationStepOptions {
  seed?: number;
  rapidThrottleCycles?: boolean;
  deterministicTimestamp?: string;
}

/**
 * Deterministic physics-inspired aero piston engine simulator with forward state progression.
 */
export function calculateNextTelemetry(
  previous: EngineTelemetry | null,
  state: FlightState,
  coeffs: EngineCoefficients = DEFAULT_COEFFICIENTS,
  activeFault: ActiveFaultInjection = { type: 'NONE', subsystem: 'none', severity: 0, startedAt: '', notes: '' },
  tickCount: number = 0,
  options: SimulationStepOptions = {}
): EngineTelemetry {
  const baseTarget = STATE_TARGETS[state] || STATE_TARGETS.CRUISE;
  const seed = options.seed ?? 202609;

  // Optional rapid throttle transient cycling for Mission Simulator stress tests
  const cycleOffset =
    options.rapidThrottleCycles && state !== 'SHUTDOWN' && state !== 'IDLE'
      ? Math.sin(tickCount * 0.45) * 14
      : 0;
  const targetThrottle = Math.max(5, Math.min(100, baseTarget.throttle + cycleOffset));
  const targetRpm =
    state === 'SHUTDOWN'
      ? 0
      : Math.max(1200, Math.min(5800, baseTarget.rpm + cycleOffset * 28));

  const prevRpm = previous ? previous.rpm : targetRpm;
  const prevThrottle = previous ? previous.throttle : targetThrottle;

  const rpmJitter = seededNoise(seed, tickCount, 1) * 14 + Math.sin(tickCount * 0.4) * 8;
  const rpm = Math.max(0, Math.round(prevRpm * 0.85 + targetRpm * 0.15 + (state === 'SHUTDOWN' ? 0 : rpmJitter)));
  const throttle = Math.round((prevThrottle * 0.85 + targetThrottle * 0.15) * 10) / 10;

  let engineLoad = Math.min(100, Math.max(0, throttle * 0.6 + (rpm / 5800) * 40));
  engineLoad = Math.round(engineLoad * 10) / 10;

  const manifoldPressure = baseTarget.manifoldPressure + Math.round(Math.sin(tickCount * 0.2) * 12);

  const effectiveAmbientTemp = coeffs.ambientTempC - (coeffs.altitudeFt / 1000) * 1.98;
  const effectiveAmbientPressure = coeffs.ambientPressureHpa * Math.exp(-coeffs.altitudeFt / 27000);

  let fuelFlow =
    baseTarget.baseFuelFlow * (engineLoad / 100) * (rpm > 200 ? 1 : 0) +
    seededNoise(seed, tickCount, 2) * 0.25;
  fuelFlow = Math.max(0, Math.round(fuelFlow * 10) / 10);

  const baseEgt =
    rpm > 200
      ? 620 + engineLoad * 2.2 - effectiveAmbientTemp * 0.2 + Math.sin(tickCount * 0.5) * 4
      : effectiveAmbientTemp;

  const airspeedCooling = state === 'CRUISE' || state === 'DESCENT' ? 8 : 0;
  const baseCht =
    rpm > 200
      ? 90 +
        engineLoad * 0.55 +
        effectiveAmbientTemp * 0.3 -
        airspeedCooling * coeffs.coolingEfficiency +
        Math.cos(tickCount * 0.2) * 2
      : effectiveAmbientTemp;

  let egt_1 = Math.round(baseEgt + 3 + Math.sin(tickCount * 0.1) * 3);
  let egt_2 = Math.round(baseEgt - 2 + Math.cos(tickCount * 0.15) * 3);
  let egt_3 = Math.round(baseEgt + 1 + Math.sin(tickCount * 0.2) * 2);
  let egt_4 = Math.round(baseEgt - 1 + Math.cos(tickCount * 0.25) * 3);

  let cht_1 = Math.round((baseCht + 1.5) * 10) / 10;
  let cht_2 = Math.round((baseCht - 1.0) * 10) / 10;
  let cht_3 = Math.round((baseCht + 0.5) * 10) / 10;
  let cht_4 = Math.round((baseCht - 0.8) * 10) / 10;

  let oilPressure =
    rpm > 200 ? 2.2 + (rpm / 5800) * 2.8 - Math.max(0, baseCht - 110) * 0.008 : 0.1;
  oilPressure = Math.max(0.2, Math.round(oilPressure * 100) / 100);

  let oilTemp =
    rpm > 200
      ? 65 + engineLoad * 0.48 + coeffs.frictionFactor * 150 + Math.sin(tickCount * 0.1) * 1.5
      : effectiveAmbientTemp;
  oilTemp = Math.round(oilTemp * 10) / 10;

  let vibration =
    rpm > 200
      ? coeffs.baselineVibration + (rpm / 5800) * 1.6 + Math.abs(Math.sin(tickCount * 0.7)) * 0.35
      : 0.1;
  vibration = Math.round(vibration * 100) / 100;
  let vibrationPeak = Math.round((vibration * 1.414 + 0.2) * 100) / 100;

  let batteryVoltage = rpm > 1500 ? 28.2 + Math.sin(tickCount * 0.3) * 0.2 : 24.6;
  batteryVoltage = Math.round(batteryVoltage * 10) / 10;

  let alternatorCurrent = rpm > 1500 ? 24 + engineLoad * 0.18 : 4.5;
  alternatorCurrent = Math.round(alternatorCurrent * 10) / 10;

  const prevFuel = previous ? previous.fuel_level : 120.0;
  const fuelBurnPerSec = fuelFlow / 3600;
  const fuelLevel = Math.max(0, Math.round((prevFuel - fuelBurnPerSec) * 100) / 100);

  const prevHours = previous ? previous.engine_hours : 142.5;
  const engineHours = Math.round((prevHours + (rpm > 200 ? 1 / 3600 : 0)) * 1000) / 1000;

  const injectionTiming = rpm > 200 ? Math.round((22 + (rpm / 5800) * 4) * 10) / 10 : 0;

  let efficiency =
    rpm > 200
      ? Math.min(38.5, Math.max(22.0, 34.0 - (engineLoad - 70) * 0.08 - coeffs.frictionFactor * 30))
      : 0;
  efficiency = Math.round(efficiency * 10) / 10;

  // Calculate gradual ramp progress when rampDurationSec is configured
  const elapsedFaultTicks = Math.max(1, tickCount - (activeFault.startedTick ?? 0));
  const rampDuration = Math.max(1, activeFault.rampDurationSec ?? 1);
  const rampProgress = activeFault.rampDurationSec
    ? Math.min(1.0, Math.max(0.25, elapsedFaultTicks / rampDuration))
    : 1.0;

  if (activeFault.type === 'GRADUAL_INJECTOR_DEGRADATION') {
    const ramp = Math.min(1.0, (activeFault.severity || 0.85) * rampProgress);
    egt_3 += Math.round(46 * ramp);
    cht_3 += Math.round(12 * ramp);
    fuelFlow = Math.round(fuelFlow * (1 + 0.08 * ramp) * 10) / 10;
    vibration = Math.round(vibration * (1 + 0.14 * ramp) * 100) / 100;
    vibrationPeak = Math.round(vibration * 1.5 * 100) / 100;
    efficiency = Math.max(16, Math.round((efficiency - 7.0 * ramp) * 10) / 10);
  } else if (activeFault.type === 'MISFIRE') {
    egt_3 = Math.max(250, egt_3 - Math.round(220 * rampProgress));
    vibration += 4.2 * rampProgress;
    vibrationPeak += 6.5 * rampProgress;
    efficiency = Math.max(14, efficiency - 9 * rampProgress);
    engineLoad = Math.max(10, engineLoad - 8 * rampProgress);
  } else if (activeFault.type === 'INJECTOR_ABNORMALITY') {
    egt_1 += Math.round(78 * rampProgress);
    fuelFlow = Math.max(0, fuelFlow - 3.2 * rampProgress);
    vibration += 1.8 * rampProgress;
  } else if (activeFault.type === 'COMBUSTION_DEGRADATION') {
    egt_1 += Math.round(45 * rampProgress);
    egt_2 += Math.round(48 * rampProgress);
    egt_3 += Math.round(52 * rampProgress);
    egt_4 += Math.round(44 * rampProgress);
    efficiency -= 6.5 * rampProgress;
  } else if (activeFault.type === 'LUBRICATION_ISSUE') {
    oilPressure = Math.max(0.8, oilPressure - 2.4 * rampProgress);
    oilTemp += 34 * rampProgress;
    vibration += 1.9 * rampProgress;
  } else if (activeFault.type === 'SENSOR_DRIFT') {
    const driftOffset = Math.min(60, elapsedFaultTicks * 0.8);
    cht_2 += driftOffset;
    egt_2 += driftOffset * 1.5;
  } else if (activeFault.type === 'SENSOR_FAILURE') {
    oilPressure = 0.0;
  } else if (activeFault.type === 'FROZEN_SENSOR') {
    oilPressure = 3.8;
  } else if (activeFault.type === 'COMBUSTION_INSTABILITY') {
    const oscillation = Math.sin(tickCount * 1.8) * 65;
    egt_1 += oscillation;
    egt_3 -= oscillation;
    vibration += 2.4;
  } else if (activeFault.type === 'OVERHEATING') {
    cht_1 += 38 * rampProgress;
    cht_2 += 42 * rampProgress;
    cht_3 += 39 * rampProgress;
    cht_4 += 41 * rampProgress;
    oilTemp += 26 * rampProgress;
    egt_1 += 65 * rampProgress;
    egt_2 += 70 * rampProgress;
  } else if (activeFault.type === 'ABNORMAL_VIBRATION') {
    vibration = 7.8 + Math.sin(tickCount * 2.2) * 1.1;
    vibrationPeak = 11.2;
  } else if (activeFault.type === 'ELECTRICAL_FAULT') {
    batteryVoltage = 21.8;
    alternatorCurrent = 2.0;
  } else if (activeFault.type === 'IGNITION_TIMING') {
    vibration += 2.8;
    egt_1 += 35;
    egt_2 += 38;
    efficiency -= 4.5;
  }

  const cht_avg = Math.round(((cht_1 + cht_2 + cht_3 + cht_4) / 4) * 10) / 10;
  const egt_avg = Math.round(((egt_1 + egt_2 + egt_3 + egt_4) / 4) * 10) / 10;

  return {
    timestamp: options.deterministicTimestamp ?? new Date().toISOString(),
    engine_id: previous?.engine_id || 'VITRION-TB-01',
    mission_id: previous?.mission_id || 'RUN-2026-09',
    flight_state: state,
    rpm,
    throttle,
    engine_load: engineLoad,
    engine_hours: engineHours,
    manifold_pressure: manifoldPressure,
    load_estimate: Math.round(engineLoad * 0.95),
    cht_1: Math.round(cht_1 * 10) / 10,
    cht_2: Math.round(cht_2 * 10) / 10,
    cht_3: Math.round(cht_3 * 10) / 10,
    cht_4: Math.round(cht_4 * 10) / 10,
    cht_avg,
    egt_1: Math.round(egt_1),
    egt_2: Math.round(egt_2),
    egt_3: Math.round(egt_3),
    egt_4: Math.round(egt_4),
    egt_avg: Math.round(egt_avg),
    oil_pressure: Math.round(oilPressure * 100) / 100,
    oil_temperature: Math.round(oilTemp * 10) / 10,
    fuel_flow: Math.round(fuelFlow * 10) / 10,
    fuel_level: Math.round(fuelLevel * 10) / 10,
    vibration_rms: Math.round(vibration * 100) / 100,
    vibration_peak: Math.round(vibrationPeak * 100) / 100,
    injection_timing: injectionTiming,
    battery_voltage: batteryVoltage,
    alternator_current: alternatorCurrent,
    altitude: Math.round(coeffs.altitudeFt),
    ambient_temperature: Math.round(effectiveAmbientTemp * 10) / 10,
    ambient_pressure: Math.round(effectiveAmbientPressure),
    efficiency: Math.max(0, Math.round(efficiency * 10) / 10),
    can_frame_id: '0x18FEE400',
    signal_quality: activeFault.type === 'CAN_DROPOUT' ? 42 : 98,
    missing_data_flag: activeFault.type === 'CAN_DROPOUT',
    validation_status: activeFault.type === 'CAN_DROPOUT' ? 'INVALID' : 'VALID',
    source_type: 'SIMULATED',
    dataset_version: 'v2.4-synthetic-bench',
    model_version: 'v3.0-vitrion-greybox',
  };
}
