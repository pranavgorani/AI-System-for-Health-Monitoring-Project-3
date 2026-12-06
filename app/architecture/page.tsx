'use client';

import React, { useState } from 'react';
import { Layers, Cpu, ShieldCheck, Activity, ArrowRight } from 'lucide-react';
import { DOCUMENTED_HEALTH_WEIGHTS } from '@/lib/engine/healthCalculator';

export default function SystemArchitecturePage() {
  const [selectedView, setSelectedView] = useState<'pipeline' | 'stack' | 'latency'>('pipeline');

  const pipelineLayers = [
    {
      num: '01',
      title: 'Synthetic Telemetry & Seeded Bench Simulator',
      desc: 'Deterministic Mulberry32 noise + thermodynamic state machine generating 26 channels at 1–10 Hz.',
      module: 'lib/engine/physicsModel.ts',
    },
    {
      num: '02',
      title: 'Signal Integrity & Sensor Validation Layer',
      desc: 'Detects dropped frames, frozen channels (15 ticks), out-of-range spikes, rate-of-change violations, and EGT/CHT decoupling.',
      module: 'lib/engine/sensorValidator.ts',
    },
    {
      num: '03',
      title: 'First-Principles Grey-Box Residual Engine',
      desc: 'Computes dynamic expected baselines across RPM/load/ISA density and normalizes z = (actual − expected) / sigma.',
      module: 'lib/engine/physicsModel.ts',
    },
    {
      num: '04',
      title: 'Hybrid Anomaly Scorer & N=3 Persistence Filter',
      desc: 'Fuses channel deviations with sensor-quality damping (0.55× when sensor fault suspected) and 3-frame persistence.',
      module: 'lib/ml/anomalyDetector.ts',
    },
    {
      num: '05',
      title: '12-Class Fault Classifier & Differential Evidence',
      desc: 'Evaluates competing hypotheses and counter-evidence across combustion, thermal, oil, vibration, electrical, and sensor modes.',
      module: 'lib/ml/faultClassifier.ts',
    },
    {
      num: '06',
      title: 'Composite Health Index (Calibrated 7-Weight Formula)',
      desc: `Weights: Combustion ${DOCUMENTED_HEALTH_WEIGHTS.combustion * 100}%, Thermal ${DOCUMENTED_HEALTH_WEIGHTS.thermal * 100}%, Lubrication ${DOCUMENTED_HEALTH_WEIGHTS.lubrication * 100}%, Vibration ${DOCUMENTED_HEALTH_WEIGHTS.vibration * 100}%, Fuel ${DOCUMENTED_HEALTH_WEIGHTS.fuel_system * 100}%, Electrical ${DOCUMENTED_HEALTH_WEIGHTS.electrical * 100}%, Sensors ${DOCUMENTED_HEALTH_WEIGHTS.sensors * 100}%.`,
      module: 'lib/engine/healthCalculator.ts',
    },
    {
      num: '07',
      title: 'Uncertainty-Aware RUL & VITRION Neural Layer',
      desc: 'Projects 80% uncertainty bands and exposes grounded telemetry snapshots to /api/ai/chat.',
      module: 'lib/ml/rulEstimator.ts · lib/ai/vitrionNeural.ts',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              VITRION 3.0 Software Architecture
            </h1>
            <p className="text-xs text-[#536B73]">
              End-to-end interactive visualization of telemetry processing, Three.js digital twin, and server-side AI boundaries.
            </p>
          </div>
        </div>

        <div className="flex gap-1.5 text-xs font-mono">
          {(['pipeline', 'stack', 'latency'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSelectedView(tab)}
              className={`px-3 py-1.5 rounded-lg border capitalize transition ${
                selectedView === tab
                  ? 'bg-[#142F36] text-white border-[#142F36]'
                  : 'bg-[#F4F7F6] text-[#536B73] border-[#DCE5E3]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {selectedView === 'pipeline' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pipelineLayers.map((l) => (
            <div key={l.num} className="vitrion-card p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#0F766E]">LAYER {l.num}</span>
                <code className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F4F7F6] border border-[#DCE5E3] text-[#536B73]">
                  {l.module}
                </code>
              </div>
              <h2 className="font-display font-bold text-base text-[#142F36]">{l.title}</h2>
              <p className="text-xs text-[#536B73] leading-relaxed">{l.desc}</p>
            </div>
          ))}
        </div>
      )}

      {selectedView === 'stack' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="vitrion-card p-5 space-y-2">
            <Cpu className="w-5 h-5 text-[#0D9488]" />
            <h3 className="font-display font-bold text-sm text-[#142F36]">Frontend & 3D Twin</h3>
            <p className="text-[#536B73]">Next.js 15 App Router, React 19, TypeScript 5.7, Tailwind CSS, Motion, Recharts, Three.js, React Three Fiber v9, Drei v10.</p>
          </div>
          <div className="vitrion-card p-5 space-y-2">
            <ShieldCheck className="w-5 h-5 text-[#5B46C4]" />
            <h3 className="font-display font-bold text-sm text-[#142F36]">API & Validation</h3>
            <p className="text-[#536B73]">Zod schema validation across REST endpoints, server-side AI provider adapter with local grounded fallback, security response headers.</p>
          </div>
          <div className="vitrion-card p-5 space-y-2">
            <Activity className="w-5 h-5 text-[#0D9488]" />
            <h3 className="font-display font-bold text-sm text-[#142F36]">Offline ML Companion</h3>
            <p className="text-[#536B73]">Python scripts (`ml/generate_datasets.py`, `train.py`, `evaluate.py`) exporting `evaluation_metrics.json` served via `/api/validation`.</p>
          </div>
        </div>
      )}

      {selectedView === 'latency' && (
        <div className="vitrion-card p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#142F36]">
            Client Simulation & Pipeline Execution Scope
          </h2>
          <p className="text-xs text-[#536B73] leading-relaxed">
            In browser demonstration mode, the TypeScript PHM pipeline runs synchronously inside a bounded 180-frame ring buffer at configurable 1–10 Hz rates, pausing automatically when the browser tab is hidden to conserve CPU and battery.
          </p>
          <div className="flex items-center gap-2 text-xs font-mono text-[#0F766E]">
            <span>Telemetry</span>
            <ArrowRight className="w-3.5 h-3.5" />
            <span>Validator</span>
            <ArrowRight className="w-3.5 h-3.5" />
            <span>Grey-Box</span>
            <ArrowRight className="w-3.5 h-3.5" />
            <span>Store & Memoized Charts</span>
          </div>
        </div>
      )}
    </div>
  );
}
