import { NextResponse } from 'next/server';
import { getState } from '@/lib/store';

export async function GET() {
  const state = getState();
  return NextResponse.json({
    health: state.health,
    mission_assessment: state.missionAssessment,
    timestamp: state.currentTelemetry.timestamp,
    modelVersion: 'v3.0-vitrion-greybox',
    datasetVersion: 'v2.4-synthetic-multiphysics',
    limitations: 'Weighted penalty formula applied across 7 calibrated subsystems. Research support only.',
  });
}
