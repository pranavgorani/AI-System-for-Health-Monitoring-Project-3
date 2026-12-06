'use client';

import React from 'react';
import { useAppState } from '@/lib/useAppState';
import { setDegradation } from '@/lib/store';
import { DegradationLevel } from '@/lib/ml/rulEstimator';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend,
} from 'recharts';
import { Hourglass, Download, ShieldAlert, AlertTriangle, Info } from 'lucide-react';

export default function PredictiveAnalyticsStudioPage() {
  const state = useAppState();
  const r = state.rul;
  const h = state.health;
  const t = state.currentTelemetry;
  const sensor = state.sensorReport;

  const isDataInsufficient =
    t.missing_data_flag ||
    sensor.overallSensorConfidence < 50 ||
    state.telemetryHistory.length < 1;

  const modes: { level: DegradationLevel; label: string; rate: string }[] = [
    { level: 'NORMAL', label: 'Nominal Wear', rate: '0.18 pts/hr' },
    { level: 'MILD', label: 'Mild Wear', rate: '0.35 pts/hr' },
    { level: 'MODERATE', label: 'Moderate', rate: '0.65 pts/hr' },
    { level: 'SEVERE', label: 'Severe Stress', rate: '1.45 pts/hr' },
    { level: 'CUSTOM', label: 'Custom Rate', rate: `${state.customDegradationRate} pts/hr` },
  ];

  const exportPrognosticsJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      engineId: state.engineId,
      dataSufficient: !isDataInsufficient,
      rul: r,
      disclaimer: r.statusDisclaimer,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vitrion-rul-forecast-${state.engineId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#EDE9FE] border border-[#7865DB]/30 text-[#5B46C4]">
            <Hourglass className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              Predictive Analytics Studio (RUL & Uncertainty)
            </h1>
            <p className="text-xs text-[#536B73]">
              Component-specific synthetic degradation trajectories with explicit {r.confidenceLevel}% confidence bounds.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={exportPrognosticsJson}
          className="px-3.5 py-2 rounded-lg text-xs font-mono font-semibold bg-[#142F36] hover:bg-[#0F766E] text-white flex items-center gap-1.5 transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Forecast JSON</span>
        </button>
      </div>

      {/* Research Non-Deadline Notice */}
      <div className="vitrion-card p-3.5 border-[#E9A23B]/45 bg-[#FFFDF8] text-xs font-mono text-[#9A5B0B] flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        <span>{r.statusDisclaimer}</span>
      </div>

      {isDataInsufficient ? (
        <div className="vitrion-card p-10 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-[#9A5B0B] mx-auto" />
          <h2 className="font-display text-lg font-bold text-[#142F36]">Insufficient Data for Forecast</h2>
          <p className="text-xs text-[#536B73] max-w-md mx-auto">
            Sensor quality ({sensor.overallSensorConfidence}%) is below the 50% sufficiency threshold or telemetry link is experiencing dropout. Restore valid telemetry rather than fabricating an RUL figure.
          </p>
        </div>
      ) : (
        <>
          {/* Summary KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="vitrion-card p-4">
              <div className="text-[10px] font-mono text-[#536B73] uppercase">Median Estimate</div>
              <div className="text-3xl font-mono font-bold text-[#142F36] mt-1">
                {r.estimatedHours} <span className="text-sm font-normal text-[#536B73]">hrs</span>
              </div>
              <div className="text-[11px] font-mono text-[#0F766E] mt-1">
                {r.confidenceLevel}% Interval: [{r.confidenceInterval[0]} – {r.confidenceInterval[1]} hrs]
              </div>
            </div>

            <div className="vitrion-card p-4">
              <div className="text-[10px] font-mono text-[#536B73] uppercase">Target Component</div>
              <div className="text-sm font-display font-bold text-[#142F36] mt-1">
                {r.predictedComponent}
              </div>
              <div className="text-[11px] text-[#536B73] mt-1">{r.currentDegradationIndicator}</div>
            </div>

            <div className="vitrion-card p-4">
              <div className="text-[10px] font-mono text-[#536B73] uppercase">Degradation Rate</div>
              <div className="text-2xl font-mono font-bold text-[#5B46C4] mt-1">
                {r.degradationRatePerHour} <span className="text-xs font-normal text-[#536B73]">pts/hr</span>
              </div>
              <div className="text-[11px] font-mono text-[#536B73] mt-1">
                Consumed: {r.consumedHours} / {r.baselineUsefulLife} hrs
              </div>
            </div>

            <div className="vitrion-card p-4">
              <div className="text-[10px] font-mono text-[#536B73] uppercase">Data Sufficiency</div>
              <div className="text-sm font-mono font-bold text-[#0F766E] mt-1">
                SUFFICIENT ({sensor.overallSensorConfidence}% Conf)
              </div>
              <div className="text-[11px] text-[#536B73] mt-1">{r.modelStatus}</div>
            </div>
          </div>

          {/* Degradation Mode Selector */}
          <div className="vitrion-card p-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-mono font-bold text-[#142F36] uppercase">
              Benchmark Wear Profile:
            </span>
            <div className="flex flex-wrap gap-2">
              {modes.map((m) => (
                <button
                  key={m.level}
                  type="button"
                  onClick={() => setDegradation(m.level)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition ${
                    state.degradationLevel === m.level
                      ? 'bg-[#142F36] text-white border-[#142F36]'
                      : 'bg-[#F4F7F6] text-[#142F36] border-[#DCE5E3] hover:border-[#0D9488]'
                  }`}
                >
                  {m.label} ({m.rate})
                </button>
              ))}
            </div>
          </div>

          {/* Forecast Chart with Uncertainty Band */}
          <div className="vitrion-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[#142F36]">
                Health Trajectory Forecast with {r.confidenceLevel}% Uncertainty Band
              </h2>
              <span className="text-[11px] font-mono text-[#536B73]">
                Benchmark Threshold: 40% Health
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={r.projectedCurve}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8EFED" />
                  <XAxis
                    dataKey="hoursAhead"
                    tickFormatter={(v) => `+${v}h`}
                    tick={{ fontSize: 10, fill: '#536B73' }}
                  />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#536B73' }} width={36} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #DCE5E3',
                      borderRadius: '10px',
                      fontSize: '11px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <ReferenceLine y={40} stroke="#DC525D" strokeDasharray="4 4" label={{ value: '40% Benchmark', fontSize: 10, fill: '#B4232E' }} />
                  <Area
                    type="monotone"
                    dataKey="confidenceMax"
                    name="Upper Uncertainty Bound"
                    stroke="none"
                    fill="#DDF5EC"
                    fillOpacity={0.75}
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="confidenceMin"
                    name="Lower Uncertainty Bound"
                    stroke="none"
                    fill="#FFFFFF"
                    fillOpacity={0.9}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="projectedHealth"
                    name="Median Projected Health (%)"
                    stroke="#0D9488"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: '#0D9488' }}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Model Assumptions & Limitations */}
          <div className="vitrion-card p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <div className="font-mono font-bold text-[#142F36] uppercase flex items-center gap-1.5">
                <Info className="w-4 h-4 text-[#0D9488]" />
                <span>Failure Criterion & Assumptions</span>
              </div>
              <p className="text-[#536B73]">{r.endOfLifeCriterion}</p>
              <p className="text-[#536B73]">Current Composite Health: <strong className="text-[#142F36]">{h.overall}%</strong></p>
            </div>
            <div className="space-y-1.5">
              <div className="font-mono font-bold text-[#142F36] uppercase">Data Source & Limitations</div>
              <p className="text-[#536B73]">Source: {r.dataSource}</p>
              <p className="text-[#536B73]">
                Intervals widen dynamically when sensor confidence falls below 75% or operating conditions depart from the calibrated regime.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
