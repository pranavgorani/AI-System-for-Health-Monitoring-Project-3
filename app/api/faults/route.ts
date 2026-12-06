import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getState, injectFault, clearFault } from '@/lib/store';
import type { ActiveFaultType } from '@/lib/types';

const FAULT_TYPES: [ActiveFaultType, ...ActiveFaultType[]] = [
  'NONE',
  'GRADUAL_INJECTOR_DEGRADATION',
  'MISFIRE',
  'INJECTOR_ABNORMALITY',
  'COMBUSTION_DEGRADATION',
  'LUBRICATION_ISSUE',
  'OVERHEATING',
  'ABNORMAL_VIBRATION',
  'COMBUSTION_INSTABILITY',
  'IGNITION_TIMING',
  'ELECTRICAL_FAULT',
  'SENSOR_DRIFT',
  'SENSOR_FAILURE',
  'FROZEN_SENSOR',
  'CAN_DROPOUT',
];

const FaultActionSchema = z.object({
  action: z.enum(['INJECT', 'CLEAR']).default('INJECT'),
  type: z.enum(FAULT_TYPES).default('OVERHEATING'),
  notes: z.string().max(400).optional(),
  severity: z.number().min(0.1).max(1.0).optional(),
  rampDurationSec: z.number().min(1).max(300).optional(),
});

export async function GET() {
  const state = getState();
  return NextResponse.json({
    active_faults: state.faults,
    active_injection: state.activeFault,
    modelVersion: 'v3.0-vitrion-greybox',
    datasetVersion: 'v2.4-synthetic-multiphysics',
    limitations: 'Synthetic 12-class research classifier. Not certified for operational safety or hardware control.',
  });
}

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = FaultActionSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid fault injection payload', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { action, type, notes, severity, rampDurationSec } = parsed.data;
    if (action === 'CLEAR' || type === 'NONE') {
      clearFault();
      return NextResponse.json({ status: 'CLEARED' });
    }

    injectFault(
      type,
      notes || 'API Injected Synthetic Fault',
      severity ?? 0.85,
      rampDurationSec
    );
    return NextResponse.json({ status: 'INJECTED', type });
  } catch {
    return NextResponse.json({ error: 'Malformed JSON request payload' }, { status: 400 });
  }
}
