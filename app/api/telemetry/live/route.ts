import { NextResponse } from 'next/server';
import { getState } from '@/lib/store';

export async function GET() {
  const state = getState();
  return NextResponse.json({
    telemetry: state.currentTelemetry,
    sensor_quality: state.sensorReport,
    can_frames: state.canMessages,
    timestamp: state.currentTelemetry.timestamp,
    modelVersion: 'v3.0-vitrion-greybox',
    datasetVersion: 'v2.4-synthetic-multiphysics',
    limitations: 'Synthetic test-bench telemetry stream. Research and educational demonstration only.',
  });
}
