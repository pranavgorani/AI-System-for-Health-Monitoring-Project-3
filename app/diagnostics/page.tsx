'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAppState } from '@/lib/useAppState';
import { ExplainabilityBar } from '@/components/ui/ExplainabilityBar';
import {
  Brain,
  ArrowRight,
  Database,
  ShieldCheck,
  Activity,
  BarChart3,
  FileText,
  Info,
  AlertTriangle,
} from 'lucide-react';

type PipelineStageId = 'telemetry' | 'validation' | 'analysis' | 'visualization' | 'report';

export default function ExplainableAiStudioPage() {
  const state = useAppState();
  const [activeStage, setActiveStage] = useState<PipelineStageId>('analysis');

  const t = state.currentTelemetry;
  const sensor = state.sensorReport;
  const physics = state.physicsOutput;
  const anomalies = state.anomalies;
  const faults = state.faults;
  const sensorConf = sensor?.overallSensorConfidence ?? 0;

  const stages: {
    id: PipelineStageId;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'telemetry', label: '1. Synthetic Telemetry', subtitle: `${t.source_type} · 26 ch`, icon: Database },
    { id: 'validation', label: '2. Validation', subtitle: `${sensorConf}% confidence`, icon: ShieldCheck },
    { id: 'analysis', label: '3. Existing Analysis', subtitle: `Score ${anomalies.score}`, icon: Brain },
    { id: 'visualization', label: '4. Visualization', subtitle: '3D Twin & Charts', icon: BarChart3 },
    { id: 'report', label: '5. Research Report', subtitle: 'PDF / CSV / JSON', icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#EDE9FE] border border-[#7865DB]/30 text-[#5B46C4]">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              Explainable AI Studio
            </h1>
            <p className="text-xs text-[#536B73]">
              Audit grey-box model inputs, normalized residuals, alternative hypotheses, uncertainty damping, and dataset provenance.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="px-2.5 py-1 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#142F36]">
            Model: <strong>{t.model_version}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#142F36]">
            Dataset: <strong>{t.dataset_version}</strong>
          </span>
        </div>
      </div>

      {/* Animated 5-Stage Data-Flow Inspector */}
      <div className="vitrion-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[#142F36]">
            Interactive Data-Flow Pipeline (Click any stage to inspect)
          </h2>
          <span className="text-[11px] font-mono text-[#536B73]">
            Read-only audit of existing models
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-stretch">
          {stages.map((st, idx) => {
            const Icon = st.icon;
            const active = activeStage === st.id;
            return (
              <div key={st.id} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveStage(st.id)}
                  className={`flex-1 p-3.5 rounded-xl border text-left transition ${
                    active
                      ? 'bg-[#DDF5EC] border-[#0D9488] shadow-sm'
                      : 'bg-[#F4F7F6] border-[#DCE5E3] hover:border-[#0D9488]/50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${active ? 'text-[#0F766E]' : 'text-[#536B73]'}`} />
                    <span className="text-xs font-display font-bold text-[#142F36]">{st.label}</span>
                  </div>
                  <div className="text-[11px] font-mono text-[#536B73] mt-1">{st.subtitle}</div>
                </button>
                {idx < stages.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-[#0D9488] hidden sm:block shrink-0" />
                )}
              </div>
            );
          })}
        </div>

        {/* Stage Inspector Detail Panel */}
        <div className="p-4 rounded-xl bg-[#F9FBFA] border border-[#DCE5E3] text-xs space-y-2">
          {activeStage === 'telemetry' && (
            <>
              <div className="font-mono font-bold text-[#0F766E] uppercase">Stage 1 · Model Input Overview</div>
              <p className="text-[#536B73]">
                Ingesting 26 synthetic parameters from <code className="font-mono text-[#142F36]">{t.source_type}</code> ({t.dataset_version}) at {t.rpm} RPM, {t.engine_load}% torque load, {t.altitude} ft altitude, and {t.ambient_temperature}°C ambient temperature.
              </p>
            </>
          )}
          {activeStage === 'validation' && (
            <>
              <div className="font-mono font-bold text-[#0F766E] uppercase">Stage 2 · Signal Integrity & Damping</div>
              <p className="text-[#536B73]">
                Sensor validator checked {sensor.validChannelCount} healthy, {sensor.suspectChannelCount} suspect/drift, and {sensor.failedChannelCount} failed/frozen channels. Overall sensor confidence is <strong>{sensorConf}%</strong>. When confidence drops below 70% with a SENSOR_ANOMALY tag, anomaly z-scores are damped by 0.55× to curb false engine alerts.
              </p>
            </>
          )}
          {activeStage === 'analysis' && (
            <>
              <div className="font-mono font-bold text-[#5B46C4] uppercase">Stage 3 · Grey-Box Residuals & Persistence Filter</div>
              <p className="text-[#536B73]">
                Validity envelope: <strong>{physics.validityRegion}</strong> (confidence {physics.modelConfidence}%). Hybrid anomaly score is <strong>{anomalies.score}</strong> ({anomalies.classification}) with N=3 frame temporal persistence ({anomalies.persistenceDurationSec}s active).
              </p>
            </>
          )}
          {activeStage === 'visualization' && (
            <>
              <div className="font-mono font-bold text-[#0F766E] uppercase">Stage 4 · Synchronized Visual Rendering</div>
              <p className="text-[#536B73]">
                Shared store pushes synchronized state to the 3D WebGL Digital Twin, 26-channel Pulse Intelligence charts, and Component Health Explorer without modifying underlying thresholds.
              </p>
            </>
          )}
          {activeStage === 'report' && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono font-bold text-[#0F766E] uppercase">Stage 5 · Reproducible Research Artifact</div>
                <p className="text-[#536B73]">
                  Export snapshots, selected charts, recorded residuals, and explicit disclaimers as PDF, CSV, JSON, or printable HTML.
                </p>
              </div>
              <Link href="/reports" className="px-3 py-1.5 rounded-lg bg-[#0D9488] text-white font-semibold">
                Open Report Generator →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Factor Attribution & Physics Residuals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 vitrion-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#142F36]">
              Anomaly Factor Attribution
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#EDE9FE] text-[#5B46C4]">
              {anomalies.classification} ({anomalies.score})
            </span>
          </div>
          <ExplainabilityBar factors={anomalies.contributingFactors} />
          <div className="p-3 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[11px] text-[#536B73]">
            <strong className="text-[#142F36]">Uncertainty Note:</strong> {anomalies.modelType}. Data quality: {anomalies.dataQuality}%.
          </div>
        </div>

        <div className="lg:col-span-7 vitrion-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#142F36]">
              First-Principles Grey-Box Residuals (Actual − Expected)
            </h2>
            <span className="text-[11px] font-mono text-[#536B73]">
              Threshold: |z| ≥ 1.8σ diverging
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#F4F7F6] text-[#536B73] border-b border-[#DCE5E3] text-[10px] uppercase">
                <tr>
                  <th className="py-2 px-3">Parameter</th>
                  <th className="py-2 px-3">Actual</th>
                  <th className="py-2 px-3">Expected</th>
                  <th className="py-2 px-3">Residual</th>
                  <th className="py-2 px-3">z-Score</th>
                  <th className="py-2 px-3 text-right">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE5E3]/70">
                {physics.residuals.map((r) => (
                  <tr key={r.parameter} className="hover:bg-[#F9FBFA]">
                    <td className="py-2 px-3 font-semibold text-[#142F36]">{r.label}</td>
                    <td className="py-2 px-3">{r.actual} {r.unit}</td>
                    <td className="py-2 px-3 text-[#536B73]">{r.expected} {r.unit}</td>
                    <td className="py-2 px-3">
                      {r.residual > 0 ? `+${r.residual}` : r.residual} {r.unit}
                    </td>
                    <td className={`py-2 px-3 font-bold ${Math.abs(r.normalizedResidual) >= 2.5 ? 'text-[#B4232E]' : Math.abs(r.normalizedResidual) >= 1.8 ? 'text-[#9A5B0B]' : 'text-[#0F766E]'}`}>
                      {r.normalizedResidual > 0 ? `+${r.normalizedResidual}` : r.normalizedResidual}σ
                    </td>
                    <td className="py-2 px-3 text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${r.trend === 'DIVERGING' ? 'bg-[#FEF3C7] text-[#9A5B0B]' : 'bg-[#DDF5EC] text-[#0F766E]'}`}>
                        {r.trend}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recorded Evidence & Alternative Hypotheses */}
      <div className="vitrion-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[#142F36]">
            Active Classifier Evidence & Alternative Hypotheses
          </h2>
          <Activity className="w-4 h-4 text-[#0D9488]" />
        </div>

        {faults.length === 0 ? (
          <div className="p-4 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#536B73]">
            No active diagnostic fault class triggered. Inject a scenario in the Virtual Research Lab to inspect differential evidence and competing hypotheses.
          </div>
        ) : (
          <div className="space-y-4">
            {faults.map((f) => (
              <div key={f.id} className="p-4 rounded-xl bg-[#F9FBFA] border border-[#DCE5E3] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#B4232E]" />
                    <span className="font-display font-bold text-sm text-[#142F36]">{f.faultName}</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#FEE2E2] text-[#B4232E]">
                    Rule Score: {f.probability}% · {f.severity}
                  </span>
                </div>

                <p className="text-xs text-[#536B73]">{f.explanation}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-white border border-[#DCE5E3] space-y-1.5">
                    <div className="font-mono font-bold text-[10px] text-[#0F766E] uppercase">Recorded Evidence</div>
                    <ul className="list-disc pl-4 space-y-1 text-[#142F36]">
                      {(f.evidence ?? f.detectedParameters).map((ev) => (
                        <li key={ev}>{ev}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded-lg bg-white border border-[#DCE5E3] space-y-1.5">
                    <div className="font-mono font-bold text-[10px] text-[#5B46C4] uppercase">Alternative Hypotheses Considered</div>
                    {f.alternativeHypotheses && f.alternativeHypotheses.length > 0 ? (
                      f.alternativeHypotheses.map((alt) => (
                        <div key={alt.faultName} className="text-[11px] text-[#536B73]">
                          <strong className="text-[#142F36]">{alt.faultName} ({alt.probability}%):</strong> {alt.rationale}
                        </div>
                      ))
                    ) : (
                      <div className="text-[11px] text-[#536B73]">No competing hypotheses logged.</div>
                    )}
                  </div>
                </div>

                {f.dataLimitations && (
                  <div className="text-[11px] font-mono text-[#9A5B0B] flex items-start gap-1.5">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>Model Limitation: {f.dataLimitations}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
