'use client';

import React from 'react';
import { MissionSimulatorControl } from '@/components/mission/MissionSimulatorControl';
import { PlaneTakeoff } from 'lucide-react';

export default function ProfileSimulatorPage() {
  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex items-center gap-3.5">
        <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
          <PlaneTakeoff className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold text-[#142F36]">
            Operating Profile & Envelope Simulator
          </h1>
          <p className="text-xs text-[#536B73]">
            Simulate load transitions, altitude lapse rates, and rapid throttle cycling on the synthetic bench model.
          </p>
        </div>
      </div>

      <MissionSimulatorControl />
    </div>
  );
}
