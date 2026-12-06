'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAppState } from '@/lib/useAppState';
import {
  updateCoefficients,
  resetToDefaults,
  setRole,
  setSimulationRate,
  setReducedMotion,
} from '@/lib/store';
import { UserRole } from '@/lib/types';
import { Sliders, RotateCcw, Save, CheckCircle2, Shield } from 'lucide-react';

export default function SettingsAdminPage() {
  const state = useAppState();
  const [altitudeFt, setAltitudeFt] = useState(String(state.coefficients.altitudeFt));
  const [ambientTempC, setAmbientTempC] = useState(String(state.coefficients.ambientTempC));
  const [coolingEff, setCoolingEff] = useState(String(state.coefficients.coolingEfficiency));
  const [frictionFactor, setFrictionFactor] = useState(String(state.coefficients.frictionFactor));
  const [savedOk, setSavedOk] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleResetDefaults = () => {
    resetToDefaults();
    setAltitudeFt('6500');
    setAmbientTempC('22');
    setCoolingEff('1');
    setFrictionFactor('0.08');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const alt = Number(altitudeFt);
    const temp = Number(ambientTempC);
    const cool = Number(coolingEff);
    const fric = Number(frictionFactor);

    updateCoefficients({
      altitudeFt: Number.isFinite(alt) ? alt : state.coefficients.altitudeFt,
      ambientTempC: Number.isFinite(temp) ? temp : state.coefficients.ambientTempC,
      coolingEfficiency: Number.isFinite(cool) ? cool : state.coefficients.coolingEfficiency,
      frictionFactor: Number.isFinite(fric) ? fric : state.coefficients.frictionFactor,
    });

    setSavedOk(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSavedOk(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              Settings, Simulation Rate & Physics Parameters
            </h1>
            <p className="text-xs text-[#536B73]">
              Configure physics model boundary constants, simulation tick frequency, and accessibility preferences.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetDefaults}
          className="px-3.5 py-2 rounded-lg text-xs font-mono font-semibold bg-white border border-[#DCE5E3] hover:border-[#0D9488] text-[#142F36] flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <form onSubmit={handleSave} className="vitrion-card p-5 space-y-4">
          <h2 className="font-display text-sm font-bold text-[#142F36]">
            Grey-Box Physics Constants
          </h2>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <label className="space-y-1">
              <span className="text-[10px] text-[#536B73]">ALTITUDE (ft)</span>
              <input
                type="number"
                step="100"
                value={altitudeFt}
                onChange={(e) => setAltitudeFt(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-[#536B73]">AMBIENT TEMP (°C)</span>
              <input
                type="number"
                step="0.5"
                value={ambientTempC}
                onChange={(e) => setAmbientTempC(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-[#536B73]">COOLING EFFICIENCY</span>
              <input
                type="number"
                step="0.05"
                value={coolingEff}
                onChange={(e) => setCoolingEff(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-[#536B73]">FRICTION FACTOR</span>
              <input
                type="number"
                step="0.01"
                value={frictionFactor}
                onChange={(e) => setFrictionFactor(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]"
              />
            </label>
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Apply Physics Parameters</span>
          </button>

          {savedOk && (
            <div className="text-xs font-mono text-[#0F766E] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Parameters updated across live telemetry & grey-box pipeline.</span>
            </div>
          )}
        </form>

        <div className="vitrion-card p-5 space-y-4">
          <h2 className="font-display text-sm font-bold text-[#142F36]">
            Simulation Cadence, Demo Role & Accessibility
          </h2>

          <div className="space-y-1.5">
            <span className="text-[10px] font-mono text-[#536B73] uppercase block">
              Telemetry Update Frequency
            </span>
            <div className="flex gap-2 text-xs font-mono">
              {([1, 2, 5, 10] as const).map((hz) => (
                <button
                  key={hz}
                  type="button"
                  onClick={() => setSimulationRate(hz)}
                  className={`px-3 py-1.5 rounded-lg border font-semibold ${
                    state.simulationRateHz === hz
                      ? 'bg-[#142F36] text-white border-[#142F36]'
                      : 'bg-[#F4F7F6] text-[#142F36] border-[#DCE5E3]'
                  }`}
                >
                  {hz} Hz
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3] text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={state.reducedMotion}
              onChange={(e) => setReducedMotion(e.target.checked)}
              className="accent-[#0D9488]"
            />
            <div>
              <span className="font-semibold text-[#142F36] block">Reduced-Motion Accessibility Mode</span>
              <span className="text-[11px] text-[#536B73]">
                Disables continuous rotor rotation, particle drift, and CSS transitions.
              </span>
            </div>
          </label>

          <div className="space-y-1.5">
            <span className="text-[10px] font-mono text-[#536B73] uppercase flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-[#0D9488]" />
              <span>Active Sandbox Role</span>
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              {(['ADMIN', 'OPERATOR', 'MAINTENANCE_ENGINEER', 'ANALYST'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRole(role)}
                  className={`py-2 px-3 rounded-lg border text-left ${
                    state.userRole === role
                      ? 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/40 font-bold'
                      : 'bg-[#F4F7F6] text-[#536B73] border-[#DCE5E3]'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
