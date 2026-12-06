'use client';

import React from 'react';
import { MissionReplayPlayer } from '@/components/mission/MissionReplayPlayer';
import { History } from 'lucide-react';

export default function HistoricalReplayPage() {
  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex items-center gap-3.5">
        <div className="p-2.5 rounded-xl bg-[#EDE9FE] border border-[#7865DB]/30 text-[#5B46C4]">
          <History className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold text-[#142F36]">
            Time Machine — Historical Session Replay
          </h1>
          <p className="text-xs text-[#536B73]">
            Scrub saved research runs, CSV datasets, or benchmark fault ramps independently without overwriting the live simulation.
          </p>
        </div>
      </div>

      <MissionReplayPlayer />
    </div>
  );
}
