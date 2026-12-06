'use client';

import React from 'react';
import { FaultInjectionLab } from '@/components/faults/FaultInjectionLab';
import { FlaskConical } from 'lucide-react';

export default function VirtualResearchLabPage() {
  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex items-center gap-3.5">
        <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
          <FlaskConical className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold text-[#142F36]">
            Virtual Research Lab — Synthetic Scenario Sandbox
          </h1>
          <p className="text-xs text-[#536B73]">
            Configure deterministic PRNG seeds, ramp durations, and fault profiles to benchmark VITRION 3.0 models.
          </p>
        </div>
      </div>

      <FaultInjectionLab />
    </div>
  );
}
