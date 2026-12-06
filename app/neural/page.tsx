'use client';

import React from 'react';
import { useAppState } from '@/lib/useAppState';
import { VitrionNeuralAssistant } from '@/components/neural/VitrionNeuralAssistant';
import { Sparkles, Activity, Brain, ShieldAlert, Cpu } from 'lucide-react';
import Link from 'next/link';

export default function NeuralAssistantPage() {
  const state = useAppState();
  const t = state.currentTelemetry;
  const h = state.health;

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#EDE9FE] border border-[#7865DB]/30 text-[#5B46C4]">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              VITRION Neural — Grounded Research Assistant
            </h1>
            <p className="text-xs text-[#536B73]">
              Context-aware explainer for synthetic telemetry, residual anomalies, component anatomy, and model limitations (English & Hindi).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/diagnostics"
            className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-[#F4F7F6] text-[#142F36] border border-[#DCE5E3] hover:border-[#0D9488] transition flex items-center gap-1.5"
          >
            <Brain className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>Explainable AI Studio</span>
          </Link>
          <Link
            href="/digital-twin"
            className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-[#DDF5EC] text-[#0F766E] border border-[#0D9488]/30 transition flex items-center gap-1.5"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>3D Digital Twin</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <VitrionNeuralAssistant />
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="vitrion-card p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#142F36] uppercase">
              <Activity className="w-4 h-4 text-[#0D9488]" />
              <span>Live Context Fed to Assistant</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]">
                <div className="text-[10px] text-[#536B73]">HEALTH</div>
                <div className="font-bold text-[#0F766E]">{h.overall}% ({h.status})</div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]">
                <div className="text-[10px] text-[#536B73]">ANOMALY</div>
                <div className="font-bold text-[#5B46C4]">{state.anomalies.score}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]">
                <div className="text-[10px] text-[#536B73]">EGT 3 / AVG</div>
                <div className="font-bold text-[#142F36]">{t.egt_3} / {t.egt_avg}°C</div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]">
                <div className="text-[10px] text-[#536B73]">SENSOR CONF</div>
                <div className="font-bold text-[#142F36]">{state.sensorReport.overallSensorConfidence}%</div>
              </div>
            </div>
          </div>

          <div className="vitrion-card p-4 space-y-2 border-[#E9A23B]/40 bg-[#FFFDF8]">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#9A5B0B] uppercase">
              <ShieldAlert className="w-4 h-4" />
              <span>AI Guardrails & Provider Info</span>
            </div>
            <ul className="text-xs text-[#536B73] space-y-1.5 list-disc pl-4">
              <li>Keys stay strictly server-side via <code className="font-mono text-[#142F36]">/api/ai/chat</code>.</li>
              <li>Without an external API key, VITRION runs in Local Grounded Mode using live app state.</li>
              <li>Cannot fabricate accuracy scores, maintenance clearances, or control hardware.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
