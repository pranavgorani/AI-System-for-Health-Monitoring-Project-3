import { NextResponse } from 'next/server';
import { getState } from '@/lib/store';

export async function GET() {
  const state = getState();
  return NextResponse.json({
    rul: state.rul,
    degradation_level: state.degradationLevel,
    confidence_interval: state.rul.confidenceInterval,
    confidence_level: state.rul.confidenceLevel,
    failure_criteria: state.rul.endOfLifeCriterion,
    timestamp: state.currentTelemetry.timestamp,
    modelVersion: 'v3.0-vitrion-greybox',
    datasetVersion: 'v2.4-synthetic-multiphysics',
    limitations: 'Synthetic degradation projection; not a validated operational maintenance deadline.',
  });
}
