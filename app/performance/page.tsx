'use client';

import React, { useMemo } from 'react';
import { useAppState } from '@/lib/useAppState';
import { estimateExpectedState } from '@/lib/engine/physicsModel';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Gauge, Download } from 'lucide-react';

export default function EnginePerformancePage() {
  const state = useAppState();
  const history = state.telemetryHistory;

  const envelopeData = useMemo(() => {
    const loads = [20, 35, 50, 65, 80, 95];
    return loads.map((load) => {
      const rpm = Math.round(1800 + (load / 100) * 3800);
      const exp = estimateExpectedState(
        rpm,
        load,
        load,
        state.coefficients.altitudeFt,
        state.coefficients.ambientTempC,
        state.coefficients.ambientPressureHpa,
        state.coefficients
      );
      const nearby = history.filter((h) => Math.abs(h.engine_load - load) <= 10);
      const liveAvgEgt =
        nearby.length > 0
          ? Math.round(nearby.reduce((s, x) => s + x.egt_avg, 0) / nearby.length)
          : undefined;
      const liveAvgFuel =
        nearby.length > 0
          ? Math.round((nearby.reduce((s, x) => s + x.fuel_flow, 0) / nearby.length) * 10) / 10
          : undefined;

      return {
        load: `${load}%`,
        expectedEgt: exp.egt_avg,
        observedEgt: liveAvgEgt,
        expectedFuel: exp.fuel_flow,
        observedFuel: liveAvgFuel,
        expectedEff: exp.efficiency,
      };
    });
  }, [history, state.coefficients]);

  const exportCsv = () => {
    const rows = [
      'Load,Expected_EGT_C,Observed_EGT_C,Expected_Fuel_Lh,Observed_Fuel_Lh,Expected_Efficiency_Pct',
      ...envelopeData.map(
        (d) =>
          `${d.load},${d.expectedEgt},${d.observedEgt ?? ''},${d.expectedFuel},${d.observedFuel ?? ''},${d.expectedEff}`
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vitrion-performance-envelope-${state.engineId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <Gauge className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              Engine Performance Envelopes (Theoretical vs Observed)
            </h1>
            <p className="text-xs text-[#536B73]">
              Overlays live buffered telemetry ({history.length} frames) onto the calibrated thermodynamic reference curve.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="px-3.5 py-2 rounded-lg text-xs font-mono font-semibold bg-[#142F36] hover:bg-[#0F766E] text-white flex items-center gap-1.5 transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Envelope CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="vitrion-card p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#142F36]">
            Load vs Exhaust Gas Temperature (°C)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={envelopeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFED" />
                <XAxis dataKey="load" tick={{ fontSize: 10, fill: '#536B73' }} />
                <YAxis domain={[550, 900]} tick={{ fontSize: 10, fill: '#536B73' }} width={36} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="expectedEgt" name="Grey-Box Expected EGT" stroke="#0D9488" strokeWidth={2.2} />
                <Scatter dataKey="observedEgt" name="Observed Telemetry Avg" fill="#DC525D" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="vitrion-card p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#142F36]">
            Load vs Fuel Flow (L/h) & Thermal Efficiency (%)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={envelopeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFED" />
                <XAxis dataKey="load" tick={{ fontSize: 10, fill: '#536B73' }} />
                <YAxis tick={{ fontSize: 10, fill: '#536B73' }} width={36} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="expectedFuel" name="Expected Fuel (L/h)" stroke="#7865DB" strokeWidth={2.2} />
                <Line type="monotone" dataKey="expectedEff" name="Expected Eff (%)" stroke="#0D9488" strokeWidth={2} />
                <Scatter dataKey="observedFuel" name="Observed Fuel (L/h)" fill="#E9A23B" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
