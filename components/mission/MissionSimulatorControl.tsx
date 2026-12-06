'use client';

import React from 'react';
import { useAppState } from '@/lib/useAppState';
import {
  setFlightState,
  updateCoefficients,
  setRapidThrottleCycles,
} from '@/lib/store';
import { FlightState } from '@/lib/types';
import { Sliders, ShieldAlert, Compass } from 'lucide-react';

export const MissionSimulatorControl: React.FC = () => {
  const state = useAppState();
  const risk = state.missionAssessment;

  const flightStates: FlightState[] = [
    'IDLE',
    'TAXI',
    'TAKEOFF',
    'CLIMB',
    'CRUISE',
    'HIGH_LOAD',
    'DESCENT',
    'LANDING',
    'SHUTDOWN',
  ];

  const envPresets = [
    { label: 'ISA Standard (6,500 ft / 22°C)', alt: 6500, temp: 22, press: 1013 },
    { label: 'Sea Level Bench (0 ft / 25°C)', alt: 0, temp: 25, press: 1013 },
    { label: 'Hot Ambient Stress (4,000 ft / 44°C)', alt: 4000, temp: 44, press: 990 },
    { label: 'High Altitude Envelope (18,000 ft / -15°C)', alt: 18000, temp: -15, press: 505 },
  ];

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-3.5 border-[#E9A23B]/45 bg-[#FFFDF8] text-xs font-mono text-[#9A5B0B] flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        <span>{risk.disclaimer}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 vitrion-card p-5 space-y-5">
          <div>
            <h2 className="font-display text-sm font-bold text-[#142F36] mb-2.5 flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#0D9488]" />
              <span>Test-Bench Operating Phase</span>
            </h2>
            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              {flightStates.map((fs) => (
                <button
                  key={fs}
                  type="button"
                  onClick={() => setFlightState(fs)}
                  className={`py-2 px-3 rounded-lg border font-semibold transition ${
                    state.flightState === fs
                      ? 'bg-[#142F36] text-white border-[#142F36]'
                      : 'bg-[#F4F7F6] text-[#142F36] border-[#DCE5E3] hover:border-[#0D9488]'
                  }`}
                >
                  {fs}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="font-display text-sm font-bold text-[#142F36] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#5B46C4]" />
              <span>Environmental & Altitude Envelope Presets</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
              {envPresets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() =>
                    updateCoefficients({
                      altitudeFt: p.alt,
                      ambientTempC: p.temp,
                      ambientPressureHpa: p.press,
                    })
                  }
                  className="p-2.5 rounded-lg bg-[#F4F7F6] hover:bg-[#DDF5EC] border border-[#DCE5E3] text-left text-[#142F36] transition"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3] text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={state.rapidThrottleCycles}
              onChange={(e) => setRapidThrottleCycles(e.target.checked)}
              className="accent-[#0D9488]"
            />
            <div>
              <span className="font-semibold text-[#142F36] block">
                Simulate Rapid Throttle Transients
              </span>
              <span className="text-[11px] text-[#536B73]">
                Applies cyclic ±14% throttle and RPM load swings in the physics simulator.
              </span>
            </div>
          </label>
        </div>

        {/* Synthetic Margin Assessment */}
        <div className="lg:col-span-5 vitrion-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#142F36]">
              Synthetic Operating Margins
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                risk.assessment === 'GO'
                  ? 'bg-[#DDF5EC] text-[#0F766E]'
                  : risk.assessment === 'CONDITIONAL_GO'
                  ? 'bg-[#FEF3C7] text-[#9A5B0B]'
                  : 'bg-[#FEE2E2] text-[#B4232E]'
              }`}
            >
              {risk.assessment.replace(/_/g, ' ')}
            </span>
          </div>

          <p className="text-xs text-[#536B73]">{risk.primaryRisk}</p>

          <div className="space-y-2.5 text-xs font-mono">
            {[
              { label: 'Fuel Reserve Margin', pct: risk.fuelMarginPct },
              { label: 'Thermal CHT Margin', pct: risk.thermalMarginPct },
              { label: 'Oil Pressure Margin', pct: risk.oilPressureMarginPct },
              { label: 'Vibration Margin', pct: risk.vibrationMarginPct },
            ].map((m) => (
              <div key={m.label} className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#536B73]">{m.label}</span>
                  <strong className="text-[#142F36]">{m.pct}%</strong>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#EAF0EE] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${m.pct}%`,
                      backgroundColor: m.pct > 45 ? '#0D9488' : m.pct > 20 ? '#E9A23B' : '#DC525D',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#142F36]">
            <strong>Bench Recommendation:</strong> {risk.recommendation}
          </div>
        </div>
      </div>
    </div>
  );
};
