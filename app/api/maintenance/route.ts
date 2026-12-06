import { NextResponse } from 'next/server';
import { getState } from '@/lib/store';

export async function GET() {
  const state = getState();
  return NextResponse.json({
    advisories: state.maintenanceAdvisories,
    records: state.maintenanceRecords,
    timestamp: state.currentTelemetry.timestamp,
  });
}
