'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  subtext?: string;
  icon: LucideIcon;
  status?: 'healthy' | 'warning' | 'critical' | 'neutral' | 'ai';
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  subtext,
  icon: Icon,
  status = 'neutral',
  trend,
  className = '',
}) => {
  const statusStyles = {
    healthy: {
      border: 'border-[#DCE5E3] hover:border-[#0D9488]/50',
      badge: 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/25',
      valueColor: 'text-[#142F36]',
      dot: 'bg-[#0D9488]',
    },
    warning: {
      border: 'border-[#E9A23B]/50 hover:border-[#E9A23B]',
      badge: 'bg-[#FEF3C7] text-[#9A5B0B] border-[#E9A23B]/40',
      valueColor: 'text-[#9A5B0B]',
      dot: 'bg-[#E9A23B]',
    },
    critical: {
      border: 'border-[#DC525D]/50 hover:border-[#DC525D]',
      badge: 'bg-[#FEE2E2] text-[#B4232E] border-[#DC525D]/40',
      valueColor: 'text-[#B4232E]',
      dot: 'bg-[#DC525D]',
    },
    ai: {
      border: 'border-[#7865DB]/35 hover:border-[#7865DB]/60',
      badge: 'bg-[#EDE9FE] text-[#5B46C4] border-[#7865DB]/30',
      valueColor: 'text-[#5B46C4]',
      dot: 'bg-[#7865DB]',
    },
    neutral: {
      border: 'border-[#DCE5E3] hover:border-[#0D9488]/40',
      badge: 'bg-[#F4F7F6] text-[#536B73] border-[#DCE5E3]',
      valueColor: 'text-[#142F36]',
      dot: 'bg-[#536B73]',
    },
  };

  const st = statusStyles[status];

  return (
    <div
      className={`vitrion-card p-4 border transition-all duration-200 ${st.border} flex flex-col justify-between ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${st.dot}`} />
          <span className="text-[10px] font-mono font-semibold text-[#536B73] uppercase tracking-wider truncate">
            {title}
          </span>
        </div>
        <div className={`p-1.5 rounded-lg border shrink-0 ${st.badge}`}>
          <Icon className="w-3.5 h-3.5" />
        </div>
      </div>

      <div className="mt-2.5 flex items-baseline gap-1.5">
        <span className={`text-2xl font-mono font-bold tracking-tight tabular-nums ${st.valueColor}`}>
          {value}
        </span>
        {unit && <span className="text-xs font-mono text-[#536B73]">{unit}</span>}
      </div>

      {subtext && (
        <div className="mt-2 pt-2 border-t border-[#DCE5E3]/70 flex items-center justify-between gap-2">
          <span className="text-[11px] font-mono text-[#536B73] truncate">{subtext}</span>
          {trend && (
            <span
              className={`text-[10px] font-mono font-semibold shrink-0 ${
                trend === 'up'
                  ? 'text-[#0F766E]'
                  : trend === 'down'
                  ? 'text-[#B4232E]'
                  : 'text-[#536B73]'
              }`}
            >
              {trend === 'up' ? '▲' : trend === 'down' ? '▼' : '●'}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
