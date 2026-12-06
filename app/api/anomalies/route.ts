import { NextResponse } from 'next/server';
import { getState } from '@/lib/store';

export async function GET() {
  const state = getState();
  return NextResponse.json({
    anomalies: state.anomalies,
    physicsModel: state.physicsOutput,
    confidence: state.anomalies.confidence,
    persistenceDurationSec: state.anomalies.persistenceDurationSec,
    detectionLeadTimeSec: state.anomalies.detectionLeadTimeSec,
    timestamp: state.currentTelemetry.timestamp,
    modelVersion: 'v3.0-vitrion-greybox',
    datasetVersion: 'v2.4-synthetic-multiphysics',
    limitations: 'Temporal persistence threshold N=3 frames applied. Synthetic demonstrator output.',
  });
}
