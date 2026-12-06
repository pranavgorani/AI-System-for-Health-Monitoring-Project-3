'use client';

import React, { useState } from 'react';
import { useAppState } from '@/lib/useAppState';
import {
  injectFault,
  clearFault,
  toggleSimulation,
  setSimulationSeed,
  setResearchNotes,
  saveResearchSession,
  resetToDefaults,
} from '@/lib/store';
import { estimateExpectedState } from '@/lib/engine/physicsModel';
import { ActiveFaultType } from '@/lib/types';
import {
  FlaskConical,
  Play,
  Pause,
  RotateCcw,
  Save,
  Download,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

interface FaultPreset {
  type: ActiveFaultType;
  name: string;
  subsystem: string;
  description: string;
  tag: string;
}

const FAULT_PRESETS: FaultPreset[] = [
  {
    type: 'GRADUAL_INJECTOR_DEGRADATION',
    name: 'Cyl 3 Injector Degradation (Benchmark)',
    subsystem: 'Fuel Injection & Combustion',
    description: 'Progressive nozzle restriction: Cyl 3 EGT +46°C, fuel trim +8%, vibration +14%.',
    tag: 'Primary Benchmark',
  },
  {
    type: 'OVERHEATING',
    name: 'Coupled Thermal Overheating',
    subsystem: 'Cooling & Thermal',
    description: 'Cooling heat-rejection loss raising CHT, EGT, and sump oil temperature.',
    tag: 'Thermal',
  },
  {
    type: 'LUBRICATION_ISSUE',
    name: 'Lubrication Pressure Decay',
    subsystem: 'Lubrication',
    description: 'Oil gallery pressure drop below 2.0 bar with elevated friction heating.',
    tag: 'Hydraulic',
  },
  {
    type: 'ABNORMAL_VIBRATION',
    name: 'Rotating Assembly Vibration',
    subsystem: 'Crankshaft & Propeller',
    description: 'Crankcase RMS vibration spike (> 6.5 mm/s) simulating unbalance.',
    tag: 'Mechanical',
  },
  {
    type: 'MISFIRE',
    name: 'Cylinder 3 Misfire',
    subsystem: 'Combustion',
    description: 'Exhaust gas temperature drop on Cylinder 3 with torsional vibration surge.',
    tag: 'Combustion',
  },
  {
    type: 'SENSOR_DRIFT',
    name: 'Thermocouple Monotonic Drift',
    subsystem: 'Sensors & Instrumentation',
    description: 'Decoupled EGT2/CHT2 drift testing sensor-vs-engine disambiguation.',
    tag: 'Sensor Study',
  },
  {
    type: 'FROZEN_SENSOR',
    name: 'Frozen Oil Pressure Transducer',
    subsystem: 'Sensors & Instrumentation',
    description: 'Zero-entropy stuck reading triggering frozen-sensor flagging after 15 ticks.',
    tag: 'Sensor Study',
  },
  {
    type: 'ELECTRICAL_FAULT',
    name: 'Alternator & 28V Bus Sag',
    subsystem: 'Electrical & Bus',
    description: 'Bus voltage drop to 21.8 V with collapsed alternator output.',
    tag: 'Electrical',
  },
  {
    type: 'CAN_DROPOUT',
    name: 'CAN 2.0B Bus Frame Dropout',
    subsystem: 'CAN Communications',
    description: 'Simulated bus link timeout setting missing_data_flag = true.',
    tag: 'Comm Loss',
  },
];

export const FaultInjectionLab: React.FC = () => {
  const state = useAppState();
  const [severity, setSeverity] = useState(0.85);
  const [rampDuration, setRampDuration] = useState(25);
  const [sessionName, setSessionName] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const t = state.currentTelemetry;
  const expected = estimateExpectedState(
    t.rpm,
    t.throttle,
    t.engine_load,
    t.altitude,
    t.ambient_temperature,
    t.ambient_pressure,
    state.coefficients
  );

  const handleSaveSession = () => {
    const rec = saveResearchSession(
      sessionName || `Lab ${state.activeFault.type} (Seed ${state.simulationSeed})`,
      state.researchNotes
    );
    setSavedNotice(`Saved session "${rec.name}" (${rec.summary.frameCount} frames)`);
    setSessionName('');
    setTimeout(() => setSavedNotice(null), 3000);
  };

  const handleExportLabJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      environment: 'VITRION 3.0 Isolated Synthetic Research Lab',
      seed: state.simulationSeed,
      activeFault: state.activeFault,
      telemetry: t,
      expectedBaseline: expected,
      health: state.health,
      anomalies: state.anomalies,
      faults: state.faults,
      notes: state.researchNotes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vitrion-lab-experiment-seed-${state.simulationSeed}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-3.5 border-[#E9A23B]/45 bg-[#FFFDF8] text-xs font-mono text-[#9A5B0B] flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        <span>
          ISOLATED RESEARCH ENVIRONMENT: All scenarios mutate synthetic test-bench equations only. Zero connection to physical engines or operational flight hardware.
        </span>
      </div>

      {/* Seed, Playback & Ramp Controls */}
      <div className="vitrion-card p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <label className="space-y-1 text-xs font-mono">
          <span className="text-[10px] text-[#536B73] uppercase block">Deterministic Seed</span>
          <input
            type="number"
            min={1}
            value={state.simulationSeed}
            onChange={(e) => setSimulationSeed(Number(e.target.value) || 202609)}
            className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#142F36] font-bold"
          />
        </label>

        <label className="space-y-1 text-xs font-mono">
          <span className="text-[10px] text-[#536B73] uppercase block">
            Severity ({Math.round(severity * 100)}%)
          </span>
          <input
            type="range"
            min={0.2}
            max={1.0}
            step={0.05}
            value={severity}
            onChange={(e) => setSeverity(parseFloat(e.target.value))}
            className="w-full accent-[#0D9488]"
          />
        </label>

        <label className="space-y-1 text-xs font-mono">
          <span className="text-[10px] text-[#536B73] uppercase block">
            Ramp Duration ({rampDuration} ticks)
          </span>
          <input
            type="range"
            min={5}
            max={120}
            step={5}
            value={rampDuration}
            onChange={(e) => setRampDuration(parseInt(e.target.value, 10))}
            className="w-full accent-[#7865DB]"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={toggleSimulation}
            className="px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-[#DDF5EC] text-[#0F766E] border border-[#0D9488]/30 flex items-center gap-1"
          >
            {state.isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{state.isSimulating ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={clearFault}
            className="px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-white text-[#142F36] border border-[#DCE5E3] hover:border-[#0D9488]"
          >
            Clear Fault
          </button>
          <button
            type="button"
            onClick={resetToDefaults}
            className="px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-[#F4F7F6] text-[#536B73] border border-[#DCE5E3] hover:text-[#142F36] flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Scenario Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {FAULT_PRESETS.map((preset) => {
          const isActive = state.activeFault.type === preset.type;
          return (
            <div
              key={preset.type}
              className={`vitrion-card p-4 flex flex-col justify-between space-y-3 transition ${
                isActive ? 'border-[#DC525D] ring-2 ring-[#DC525D]/15 bg-[#FFF9F9]' : ''
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#EDE9FE] text-[#5B46C4]">
                    {preset.tag}
                  </span>
                  {isActive && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#FEE2E2] text-[#B4232E]">
                      ACTIVE
                    </span>
                  )}
                </div>
                <h3 className="font-display font-bold text-sm text-[#142F36]">{preset.name}</h3>
                <p className="text-xs text-[#536B73] leading-relaxed">{preset.description}</p>
              </div>

              <button
                type="button"
                onClick={() =>
                  injectFault(
                    preset.type,
                    `Lab Scenario (Seed ${state.simulationSeed}, Ramp ${rampDuration}s)`,
                    severity,
                    rampDuration
                  )
                }
                className={`w-full py-2 rounded-lg text-xs font-mono font-semibold transition flex items-center justify-center gap-1.5 ${
                  isActive
                    ? 'bg-[#DC525D] text-white'
                    : 'bg-[#F4F7F6] hover:bg-[#DDF5EC] text-[#142F36] hover:text-[#0F766E] border border-[#DCE5E3]'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>{isActive ? 'Re-Inject with Current Params' : 'Run Synthetic Scenario'}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Side-by-Side Recorded Result Comparison + Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 vitrion-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#142F36]">
              Side-by-Side Comparison: Nominal Baseline vs Active Run
            </h2>
            <Sparkles className="w-4 h-4 text-[#5B46C4]" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#F4F7F6] text-[#536B73] border-b border-[#DCE5E3] text-[10px] uppercase">
                <tr>
                  <th className="py-2 px-3">Channel</th>
                  <th className="py-2 px-3">Expected Baseline</th>
                  <th className="py-2 px-3">Recorded Active</th>
                  <th className="py-2 px-3 text-right">Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE5E3]/70">
                {[
                  { label: 'Cylinder 3 EGT', base: expected.egt_3, act: t.egt_3, unit: '°C' },
                  { label: 'Average CHT', base: expected.cht_avg, act: t.cht_avg, unit: '°C' },
                  { label: 'Fuel Flow Rate', base: expected.fuel_flow, act: t.fuel_flow, unit: 'L/h' },
                  { label: 'Oil Pressure', base: expected.oil_pressure, act: t.oil_pressure, unit: 'bar' },
                  { label: 'Vibration RMS', base: expected.vibration_rms, act: t.vibration_rms, unit: 'mm/s' },
                  { label: 'Efficiency', base: expected.efficiency, act: t.efficiency, unit: '%' },
                ].map((row) => {
                  const delta = Math.round((row.act - row.base) * 100) / 100;
                  return (
                    <tr key={row.label}>
                      <td className="py-2 px-3 font-semibold text-[#142F36]">{row.label}</td>
                      <td className="py-2 px-3 text-[#536B73]">{row.base} {row.unit}</td>
                      <td className="py-2 px-3 font-bold text-[#142F36]">{row.act} {row.unit}</td>
                      <td className={`py-2 px-3 text-right font-bold ${Math.abs(delta) > 0.5 ? 'text-[#9A5B0B]' : 'text-[#0F766E]'}`}>
                        {delta > 0 ? `+${delta}` : delta} {row.unit}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 vitrion-card p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#142F36]">
            Experiment Notes & Session Export
          </h2>
          <input
            type="text"
            value={sessionName}
            onChange={(e) => setSessionName(e.target.value)}
            placeholder="Session label (optional)..."
            className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#142F36]"
          />
          <textarea
            rows={4}
            value={state.researchNotes}
            onChange={(e) => setResearchNotes(e.target.value)}
            placeholder="Document hypothesis, seed observations, and anomalies..."
            className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#142F36]"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSaveSession}
              className="flex-1 py-2 px-3 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Session</span>
            </button>
            <button
              type="button"
              onClick={handleExportLabJson}
              className="flex-1 py-2 px-3 rounded-lg bg-[#142F36] hover:bg-[#0F766E] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Results</span>
            </button>
          </div>
          {savedNotice && (
            <div className="text-xs font-mono text-[#0F766E] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>{savedNotice}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
