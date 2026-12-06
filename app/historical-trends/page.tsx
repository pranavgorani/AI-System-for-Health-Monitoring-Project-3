'use client';

import React, { useState, useMemo } from 'react';
import { useAppState } from '@/lib/useAppState';
import { toggleBookmarkSession } from '@/lib/store';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { LineChart, Bookmark, Filter } from 'lucide-react';

export default function HistoricalTrendsPage() {
  const state = useAppState();
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const visibleSessions = useMemo(() => {
    return state.savedSessions.filter((s) => (onlyBookmarked ? s.bookmarked : true));
  }, [state.savedSessions, onlyBookmarked]);

  const chartData = useMemo(
    () =>
      visibleSessions.map((s) => ({
        name: s.id,
        avgHealth: s.summary.avgHealth,
        maxEgtScaled: Math.round(s.summary.maxEgt / 10),
        peakAnomalyPct: Math.round(s.summary.peakAnomalyScore * 100),
      })),
    [visibleSessions]
  );

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <LineChart className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              Historical Research Session Trends
            </h1>
            <p className="text-xs text-[#536B73]">
              Compare saved simulation sessions, seeded benchmarks, and peak anomaly indices.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOnlyBookmarked(!onlyBookmarked)}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border flex items-center gap-1.5 ${
            onlyBookmarked
              ? 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/30'
              : 'bg-white text-[#536B73] border-[#DCE5E3]'
          }`}
        >
          <Filter className="w-3.5 h-3.5" />
          <span>{onlyBookmarked ? 'Showing Bookmarked' : 'All Saved Sessions'}</span>
        </button>
      </div>

      <div className="vitrion-card p-5 space-y-3">
        <h2 className="font-display text-sm font-bold text-[#142F36]">
          Session Health vs Scaled EGT & Peak Anomaly Score
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EFED" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#536B73' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#536B73' }} />
              <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="avgHealth" name="Avg Health (%)" fill="#0D9488" radius={[6, 6, 0, 0]} />
              <Bar dataKey="maxEgtScaled" name="Max EGT (÷10 °C)" fill="#E9A23B" radius={[6, 6, 0, 0]} />
              <Bar dataKey="peakAnomalyPct" name="Peak Anomaly (%)" fill="#7865DB" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleSessions.map((ses) => (
          <div key={ses.id} className="vitrion-card p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-display font-bold text-sm text-[#142F36]">{ses.name}</div>
                <div className="text-[10px] font-mono text-[#536B73]">
                  {ses.id} · Seed {ses.seed} · {ses.scenario}
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleBookmarkSession(ses.id)}
                className={`p-1.5 rounded-lg border ${
                  ses.bookmarked
                    ? 'bg-[#FEF3C7] text-[#9A5B0B] border-[#E9A23B]/40'
                    : 'bg-[#F4F7F6] text-[#536B73] border-[#DCE5E3]'
                }`}
                title="Toggle Bookmark"
              >
                <Bookmark className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-[#536B73]">{ses.notes}</p>
            <div className="grid grid-cols-4 gap-2 text-[11px] font-mono pt-1">
              <div>Health: <strong>{ses.summary.avgHealth}%</strong></div>
              <div>Max EGT: <strong>{ses.summary.maxEgt}°C</strong></div>
              <div>Vib: <strong>{ses.summary.maxVibration}</strong></div>
              <div>Anomaly: <strong>{ses.summary.peakAnomalyScore}</strong></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
