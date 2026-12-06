'use client';

import React from 'react';
import { ContributingFactor } from '@/lib/types';

interface ExplainabilityBarProps {
  factors: ContributingFactor[];
}

export const ExplainabilityBar: React.FC<ExplainabilityBarProps> = ({ factors }) => {
  if (!factors || factors.length === 0) {
    return (
      <div className="text-xs font-mono text-[#536B73] py-4 text-center">
        No anomalous parameter attributions detected in current frame.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {factors.slice(0, 6).map((f) => {
        const barColor =
          f.severity === 'high'
            ? 'bg-[#DC525D]'
            : f.severity === 'medium'
            ? 'bg-[#E9A23B]'
            : 'bg-[#0D9488]';

        const textColor =
          f.severity === 'high'
            ? 'text-[#B4232E]'
            : f.severity === 'medium'
            ? 'text-[#9A5B0B]'
            : 'text-[#0F766E]';

        return (
          <div key={f.parameter} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[#142F36] font-semibold truncate">{f.parameter}</span>
                <span className="text-[10px] text-[#536B73] shrink-0">
                  ({f.direction === 'higher' ? '▲ above' : '▼ below'} {f.baseline} {f.unit})
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[#536B73]">
                  {f.current} {f.unit}
                </span>
                <span className={`font-bold tabular-nums ${textColor}`}>+{f.contribution}%</span>
              </div>
            </div>

            <div className="w-full h-2 rounded-full bg-[#EAF0EE] overflow-hidden border border-[#DCE5E3]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                style={{ width: `${Math.min(100, Math.max(4, f.contribution))}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
