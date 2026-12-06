'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAppState } from '@/lib/useAppState';
import { DigitalTwinEngine } from '@/components/digital-twin/DigitalTwinEngine';
import { TwinPartId } from '@/components/digital-twin/engineParts';
import { Cpu, FlaskConical, Brain } from 'lucide-react';

function DigitalTwinContent() {
  const state = useAppState();
  const params = useSearchParams();
  const initialPart = (params.get('component') as TwinPartId | null) ?? 'combustion';

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              VITRION 3D Digital Twin
            </h1>
            <p className="text-xs text-[#536B73]">
              Interactive WebGL educational 4-cylinder engine visualization synchronized to synthetic telemetry ({state.engineId} · {state.flightState}).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/fault-lab"
            className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-[#FEE2E2] text-[#B4232E] border border-[#DC525D]/30 hover:bg-[#fecaca] transition flex items-center gap-1.5"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Virtual Lab</span>
          </Link>
          <Link
            href="/diagnostics"
            className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-[#EDE9FE] text-[#5B46C4] border border-[#7865DB]/30 hover:bg-[#ddd6fe] transition flex items-center gap-1.5"
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Explainable AI</span>
          </Link>
        </div>
      </div>

      <DigitalTwinEngine
        health={state.health}
        telemetry={state.currentTelemetry}
        initialPart={initialPart}
      />
    </div>
  );
}

export default function DigitalTwinPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs font-mono text-[#536B73]">Loading Digital Twin...</div>}>
      <DigitalTwinContent />
    </Suspense>
  );
}
