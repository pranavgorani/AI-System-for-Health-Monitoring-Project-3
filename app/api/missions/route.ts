import { NextResponse } from 'next/server';
import { getState } from '@/lib/store';

export async function GET() {
  const state = getState();
  return NextResponse.json({
    sessions: state.savedSessions.map((s) => ({
      id: s.id,
      name: s.name,
      scenario: s.scenario,
      seed: s.seed,
      flightState: s.flightState,
      createdAt: s.createdAt,
      summary: s.summary,
    })),
  });
}
