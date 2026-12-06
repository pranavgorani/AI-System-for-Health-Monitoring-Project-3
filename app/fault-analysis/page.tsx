'use client';

import React from 'react';
import Link from 'next/link';
import { useAppState } from '@/lib/useAppState';
import { Compass, AlertTriangle, CheckCircle2, ArrowRight, Info } from 'lucide-react';

export default function FaultAnalysisPage() {
  const state = useAppState();
  const faults = state.faults;

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              Fault Analysis & Component Diagnostics
            </h1>
            <p className="text-xs text-[#536B73]">
              12-class synthetic failure-mode isolation with evidence trails and alternative hypotheses.
            </p>
          </div>
        </div>

        <Link
          href="/fault-lab"
          className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white inline-flex items-center gap-1.5 transition"
        >
          <span>Open Virtual Lab</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {faults.length === 0 ? (
        <div className="vitrion-card p-10 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-[#0D9488] mx-auto" />
          <h2 className="font-display text-lg font-bold text-[#142F36]">
            No Active Fault Classes Triggered
          </h2>
          <p className="text-xs text-[#536B73] max-w-md mx-auto">
            All 12 failure-mode rules remain inactive under current synthetic telemetry. Trigger a scenario in the Virtual Research Lab to inspect isolation evidence.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {faults.map((f) => (
            <div key={f.id} className="vitrion-card p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DCE5E3] pb-3">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-[#B4232E]" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#142F36]">{f.faultName}</h2>
                    <div className="text-xs font-mono text-[#536B73]">
                      Subsystem: {f.affectedSubsystem} · Cylinder: {f.affectedCylinder ?? 'ALL'}
                    </div>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#FEE2E2] text-[#B4232E]">
                  {f.severity} · Score {f.probability}%
                </span>
              </div>

              <p className="text-xs text-[#142F36] leading-relaxed">{f.explanation}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3] space-y-1.5">
                  <div className="font-mono font-bold text-[10px] text-[#0F766E] uppercase">
                    Observed Parameter Evidence
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-[#142F36]">
                    {(f.evidence ?? f.detectedParameters).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3] space-y-1.5">
                  <div className="font-mono font-bold text-[10px] text-[#5B46C4] uppercase">
                    Alternative Hypotheses
                  </div>
                  {(f.alternativeHypotheses ?? []).map((alt) => (
                    <div key={alt.faultName} className="text-[#536B73]">
                      <strong className="text-[#142F36]">{alt.faultName} ({alt.probability}%):</strong>{' '}
                      {alt.rationale}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#DDF5EC]/60 border border-[#0D9488]/20 text-xs text-[#142F36]">
                <strong className="font-mono text-[#0F766E]">Suggested Bench Check:</strong>{' '}
                {f.recommendedInspection}
              </div>

              {f.dataLimitations && (
                <div className="text-[11px] font-mono text-[#9A5B0B] flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>{f.dataLimitations}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
