import { describe, it, expect, beforeEach } from 'vitest';
import {
  calculateNextTelemetry,
  calculatePhysicsResiduals,
  DEFAULT_COEFFICIENTS,
} from '@/lib/engine/physicsModel';
import { validateSensors } from '@/lib/engine/sensorValidator';
import { calculateSubsystemHealth, DOCUMENTED_HEALTH_WEIGHTS } from '@/lib/engine/healthCalculator';
import { detectAnomalies, resetAnomalyDetectorState } from '@/lib/ml/anomalyDetector';
import { classifyFaults } from '@/lib/ml/faultClassifier';
import { estimateRul } from '@/lib/ml/rulEstimator';
import { buildLocalGroundedReply, NeuralContextSchema } from '@/lib/ai/vitrionNeural';
import {
  getState,
  injectFault,
  clearFault,
  injectManualCanFrame,
  addMaintenanceRecord,
  saveResearchSession,
  resetToDefaults,
} from '@/lib/store';

describe('VITRION AI 3.0 Core PHM Pipeline & Store', () => {
  beforeEach(() => {
    resetAnomalyDetectorState();
    resetToDefaults();
  });

  it('produces deterministic telemetry for identical seeds and ticks', () => {
    const a = calculateNextTelemetry(
      null,
      'CRUISE',
      DEFAULT_COEFFICIENTS,
      { type: 'NONE', subsystem: 'none', severity: 0, startedAt: '', notes: '' },
      12,
      { seed: 202609, deterministicTimestamp: '2026-09-20T08:00:12.000Z' }
    );
    const b = calculateNextTelemetry(
      null,
      'CRUISE',
      DEFAULT_COEFFICIENTS,
      { type: 'NONE', subsystem: 'none', severity: 0, startedAt: '', notes: '' },
      12,
      { seed: 202609, deterministicTimestamp: '2026-09-20T08:00:12.000Z' }
    );
    expect(a).toEqual(b);
    expect(a.engine_id).toBe('VITRION-TB-01');
  });

  it('validates nominal channels and flags oil pressure transducer dropout', () => {
    const nominal = calculateNextTelemetry(null, 'CRUISE', DEFAULT_COEFFICIENTS, undefined, 1, {
      seed: 100,
      deterministicTimestamp: '2026-09-20T08:00:01.000Z',
    });
    const reportNominal = validateSensors(nominal, []);
    expect(reportNominal.overallSensorConfidence).toBeGreaterThan(90);

    const faulty = { ...nominal, oil_pressure: 0 };
    const reportFaulty = validateSensors(faulty, [nominal]);
    expect(reportFaulty.channels.oil_pressure.status).toBe('FAILED');
    expect(reportFaulty.failedChannelCount).toBeGreaterThanOrEqual(1);
  });

  it('computes health weights summing to 1.0 and responds to injector degradation', () => {
    const sumWeights = Object.values(DOCUMENTED_HEALTH_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(sumWeights).toBeCloseTo(1.0, 5);

    const nominal = calculateNextTelemetry(null, 'CRUISE', DEFAULT_COEFFICIENTS, undefined, 5);
    const nominalHealth = calculateSubsystemHealth(nominal);
    expect(nominalHealth.overall).toBeGreaterThanOrEqual(85);

    const degraded = calculateNextTelemetry(
      nominal,
      'CRUISE',
      DEFAULT_COEFFICIENTS,
      {
        type: 'GRADUAL_INJECTOR_DEGRADATION',
        subsystem: 'Fuel Injection',
        severity: 1.0,
        startedAt: '2026-09-20T08:00:00.000Z',
        startedTick: 0,
        rampDurationSec: 5,
        notes: 'Test ramp',
      },
      10
    );
    const degradedHealth = calculateSubsystemHealth(degraded);
    expect(degradedHealth.combustion).toBeLessThan(nominalHealth.combustion);
  });

  it('classifies Cylinder 3 Injector Degradation and bounds RUL with uncertainty interval', () => {
    const faultSpec = {
      type: 'GRADUAL_INJECTOR_DEGRADATION' as const,
      subsystem: 'Fuel Injection',
      severity: 0.9,
      startedAt: '2026-09-20T08:00:00.000Z',
      startedTick: 0,
      rampDurationSec: 5,
      notes: 'Test injector fault',
    };
    const telem = calculateNextTelemetry(null, 'CRUISE', DEFAULT_COEFFICIENTS, faultSpec, 10);
    const physics = calculatePhysicsResiduals(telem);
    const sensor = validateSensors(telem, []);
    const health = calculateSubsystemHealth(telem, sensor);
    const anomaly = detectAnomalies(telem, physics, sensor);
    const faults = classifyFaults(telem, faultSpec, physics, sensor);
    const rul = estimateRul(health.overall, telem.engine_hours, 'NORMAL', undefined, faults, physics, sensor);

    expect(anomaly.score).toBeGreaterThan(0.1);
    expect(faults.some((f) => f.faultType === 'INJECTOR_DEGRADATION')).toBe(true);
    expect(rul.confidenceInterval[0]).toBeLessThanOrEqual(rul.estimatedHours);
    expect(rul.confidenceInterval[1]).toBeGreaterThanOrEqual(rul.estimatedHours);
  });

  it('generates grounded English and Hindi replies in VITRION Neural local mode', () => {
    const ctx = NeuralContextSchema.parse({
      engineId: 'VITRION-TB-01',
      overallHealth: 84,
      healthStatus: 'GOOD',
      egt3: 842,
      egtAvg: 790,
    });
    const enResp = buildLocalGroundedReply('Explain Cylinder 3 EGT readings', ctx, 'en', false);
    expect(enResp.mode).toBe('LOCAL_GROUNDED');
    expect(enResp.reply).toContain('842°C');
    expect(enResp.suggestedRoute?.href).toBe('/telemetry');

    const hiResp = buildLocalGroundedReply('स्वास्थ्य बताएं', ctx, 'hi', true);
    expect(hiResp.mode).toBe('LOCAL_GROUNDED');
    expect(hiResp.reply).toContain('84%');
  });

  it('updates shared store for faults, CAN frames, maintenance records, and saved sessions', () => {
    injectFault('OVERHEATING', 'Unit test overheating', 0.9, 10);
    expect(getState().activeFault.type).toBe('OVERHEATING');
    clearFault();
    expect(getState().activeFault.type).toBe('NONE');

    const prevCanLen = getState().canMessages.length;
    injectManualCanFrame({
      canId: '0x18FF9900',
      signal: 'UNIT_TEST_SIG',
      value: 42,
      unit: '°C',
      status: 'OK',
    });
    expect(getState().canMessages.length).toBeGreaterThanOrEqual(prevCanLen);
    expect(getState().canMessages[0].signal).toBe('UNIT_TEST_SIG');

    const prevRecLen = getState().maintenanceRecords.length;
    addMaintenanceRecord({
      title: 'Test bench borescope',
      component: 'Cylinder 3',
      subsystem: 'Combustion',
      status: 'OPEN',
      priority: 'MEDIUM',
      origin: 'MANUAL_ENTRY',
      inspector: 'Test Engineer',
      notes: 'Manual check',
      attachments: [],
    });
    expect(getState().maintenanceRecords.length).toBe(prevRecLen + 1);

    const ses = saveResearchSession('Test Session', 'Saved from Vitest');
    expect(ses.name).toBe('Test Session');
    expect(getState().savedSessions[0].id).toBe(ses.id);
  });
});
