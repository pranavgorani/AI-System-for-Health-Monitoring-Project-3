'use client';

import React, { useEffect, useState } from 'react';
import { Award, ShieldAlert, CheckCircle2, Info } from 'lucide-react';

interface ClassMetric {
  samples: number;
  precision: number;
  recall: number;
  f1: number;
  lead_time_sec: number;
}

interface ValidationApiResponse {
  evaluationMetrics: {
    dataset_version: string;
    validation_strategy: string;
    total_test_samples: number;
    accuracy: number;
    precision: number;
    recall: number;
    f1_score: number;
    mean_lead_time_sec: number;
    false_alarm_rate_filtered_pct: number;
    false_alarm_rate_unfiltered_pct: number;
    per_class: Record<string, ClassMetric>;
    confusion_matrix: {
      true_positive: number;
      false_positive: number;
      true_negative: number;
      false_negative: number;
    };
  };
  modelArtifact: {
    model_name: string;
    version: string;
    features: string[];
    status: string;
  };
  disclaimer: string;
}

export default function ValidationBenchmarksPage() {
  const [data, setData] = useState<ValidationApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/validation')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Failed to load validation artifacts'))))
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : 'Unable to load validation data'));
  }, []);

  if (error) {
    return (
      <div className="vitrion-card p-8 text-center text-xs font-mono text-[#B4232E]">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="vitrion-card p-8 text-center text-xs font-mono text-[#536B73]">
        Loading actual recorded metrics from ml/evaluation_metrics.json...
      </div>
    );
  }

  const m = data.evaluationMetrics;
  const cm = m.confusion_matrix;

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              Model Validation & Recorded Benchmarks
            </h1>
            <p className="text-xs text-[#536B73]">
              Loaded directly from <code className="font-mono text-[#142F36]">ml/evaluation_metrics.json</code> · {m.validation_strategy} ({m.total_test_samples} synthetic samples).
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-[#EDE9FE] text-[#5B46C4]">
          {data.modelArtifact.model_name} · {m.dataset_version}
        </span>
      </div>

      <div className="vitrion-card p-3.5 border-[#E9A23B]/45 bg-[#FFFDF8] text-xs font-mono text-[#9A5B0B] flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        <span>{data.disclaimer}</span>
      </div>

      {/* Exact Recorded Top-Level Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono">
        {[
          { label: 'Accuracy', val: `${m.accuracy}%`, note: `${m.total_test_samples} frames` },
          { label: 'Precision', val: `${m.precision}%`, note: 'Positive calls' },
          { label: 'Recall', val: `${m.recall}%`, note: 'Fault sensitivity' },
          { label: 'F1 Score', val: `${m.f1_score}%`, note: 'Harmonic mean' },
          { label: 'FAR (N=3 Filter)', val: `${m.false_alarm_rate_filtered_pct}%`, note: `vs ${m.false_alarm_rate_unfiltered_pct}% raw` },
          { label: 'Mean Lead Time', val: `+${m.mean_lead_time_sec}s`, note: 'Before idx 480' },
        ].map((kpi) => (
          <div key={kpi.label} className="vitrion-card p-4">
            <div className="text-[10px] text-[#536B73] uppercase">{kpi.label}</div>
            <div className="text-2xl font-bold text-[#142F36] mt-1">{kpi.val}</div>
            <div className="text-[10px] text-[#0F766E] mt-1">{kpi.note}</div>
          </div>
        ))}
      </div>

      {/* Per-Class Evaluation Table */}
      <div className="vitrion-card p-5 space-y-3">
        <h2 className="font-display text-sm font-bold text-[#142F36]">
          Recorded Per-Scenario Breakdown (ml/evaluate.py)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#F4F7F6] text-[#536B73] border-b border-[#DCE5E3] text-[10px] uppercase">
              <tr>
                <th className="py-2.5 px-3">Scenario Dataset</th>
                <th className="py-2.5 px-3">Samples</th>
                <th className="py-2.5 px-3">Precision</th>
                <th className="py-2.5 px-3">Recall</th>
                <th className="py-2.5 px-3">F1 Score</th>
                <th className="py-2.5 px-3 text-right">Lead Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE5E3]/70">
              {Object.entries(m.per_class).map(([name, c]) => (
                <tr key={name} className="hover:bg-[#F9FBFA]">
                  <td className="py-2.5 px-3 font-semibold text-[#142F36]">{name}</td>
                  <td className="py-2.5 px-3">{c.samples}</td>
                  <td className="py-2.5 px-3">{c.precision}%</td>
                  <td className={`py-2.5 px-3 font-bold ${c.recall < 25 ? 'text-[#B4232E]' : c.recall < 60 ? 'text-[#9A5B0B]' : 'text-[#0F766E]'}`}>
                    {c.recall}%
                  </td>
                  <td className="py-2.5 px-3">{c.f1}%</td>
                  <td className="py-2.5 px-3 text-right">{c.lead_time_sec}s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Binary Confusion Counts & Honest Audit Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="vitrion-card p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#142F36]">
            Recorded Confusion Matrix Counts (Total = {cm.true_positive + cm.false_positive + cm.true_negative + cm.false_negative})
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3.5 rounded-xl bg-[#DDF5EC]/70 border border-[#0D9488]/25">
              <div className="text-[10px] text-[#0F766E]">TRUE POSITIVE</div>
              <div className="text-2xl font-bold text-[#142F36]">{cm.true_positive}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FEF3C7]/70 border border-[#E9A23B]/40">
              <div className="text-[10px] text-[#9A5B0B]">FALSE POSITIVE</div>
              <div className="text-2xl font-bold text-[#142F36]">{cm.false_positive}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3]">
              <div className="text-[10px] text-[#536B73]">TRUE NEGATIVE</div>
              <div className="text-2xl font-bold text-[#142F36]">{cm.true_negative}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FEE2E2]/70 border border-[#DC525D]/35">
              <div className="text-[10px] text-[#B4232E]">FALSE NEGATIVE</div>
              <div className="text-2xl font-bold text-[#142F36]">{cm.false_negative}</div>
            </div>
          </div>
        </div>

        <div className="vitrion-card p-5 space-y-3 text-xs text-[#536B73]">
          <div className="font-display font-bold text-sm text-[#142F36] flex items-center gap-2">
            <Info className="w-4 h-4 text-[#0D9488]" />
            <span>Why Gradual Scenarios Show Lower Recall in Offline Z-Score Eval</span>
          </div>
          <p className="leading-relaxed">
            In <code className="font-mono text-[#142F36]">ml/evaluate.py</code>, every sample in a fault CSV (including early pre-ramp frames 0–120 where the engine is still nominal) is labeled as positive truth, while the static z-score threshold (<code className="font-mono text-[#142F36]">max_z &gt; 2.8</code>) only triggers once the ramp grows large enough.
          </p>
          <div className="flex items-center gap-2 text-[#0F766E] font-mono text-[11px]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Reporting exact unadjusted artifact numbers keeps VITRION 3.0 scientifically transparent.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
