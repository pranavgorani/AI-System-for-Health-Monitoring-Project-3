'use client';

import React from 'react';

interface HealthRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
}

export const HealthRing: React.FC<HealthRingProps> = ({
  score,
  size = 152,
  strokeWidth = 11,
  label = 'HEALTH INDEX',
  sublabel,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  let strokeColor = '#0D9488';
  let statusText = 'NORMAL';
  let statusBadge = 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/25';

  if (clamped < 50) {
    strokeColor = '#DC525D';
    statusText = 'CRITICAL';
    statusBadge = 'bg-[#FEE2E2] text-[#B4232E] border-[#DC525D]/35';
  } else if (clamped < 75) {
    strokeColor = '#E9A23B';
    statusText = 'DEGRADED';
    statusBadge = 'bg-[#FEF3C7] text-[#9A5B0B] border-[#E9A23B]/40';
  } else if (clamped < 90) {
    strokeColor = '#0D9488';
    statusText = 'GOOD';
    statusBadge = 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/25';
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90 w-full h-full" viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#E8EFED"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-mono font-bold text-[#142F36] tracking-tight tabular-nums">
            {clamped}%
          </span>
          <span className={`mt-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${statusBadge}`}>
            {statusText}
          </span>
        </div>
      </div>

      {label && (
        <div className="mt-3 text-center">
          <p className="text-[11px] font-mono font-bold text-[#142F36] tracking-wider uppercase">
            {label}
          </p>
          {sublabel && <p className="text-[11px] text-[#536B73] mt-0.5">{sublabel}</p>}
        </div>
      )}
    </div>
  );
};
