'use client';

import React, { useState, useMemo } from 'react';
import { useAppState } from '@/lib/useAppState';
import { acknowledgeAlert, resolveAlert } from '@/lib/store';
import { Bell, Search, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export default function AlertsCenterPage() {
  const state = useAppState();
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState<string>('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.alerts.filter((a) => {
      const matchSev = severity === 'ALL' || a.severity === severity;
      const matchQ =
        !q ||
        a.description.toLowerCase().includes(q) ||
        a.subsystem.toLowerCase().includes(q) ||
        a.evidence.toLowerCase().includes(q);
      return matchSev && matchQ;
    });
  }, [state.alerts, search, severity]);

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#FEF3C7] border border-[#E9A23B]/40 text-[#9A5B0B]">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              Alerts & Event Notification Center
            </h1>
            <p className="text-xs text-[#536B73]">
              Chronological record of synthetic anomaly triggers, acknowledgments, and resolutions.
            </p>
          </div>
        </div>

        <div className="flex gap-1.5 text-xs font-mono">
          {['ALL', 'CRITICAL', 'WARNING', 'INFO'].map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverity(sev)}
              className={`px-3 py-1.5 rounded-lg border ${
                severity === sev
                  ? 'bg-[#142F36] text-white border-[#142F36]'
                  : 'bg-white text-[#536B73] border-[#DCE5E3]'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#536B73] absolute left-3 top-2.5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search alerts by subsystem or description..."
          className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[#DCE5E3] text-xs text-[#142F36]"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((a) => (
          <div key={a.id} className="vitrion-card p-4 flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 flex-1 min-w-[240px]">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                <span
                  className={`px-2 py-0.5 rounded-full font-bold inline-flex items-center gap-1 ${
                    a.severity === 'CRITICAL'
                      ? 'bg-[#FEE2E2] text-[#B4232E]'
                      : a.severity === 'WARNING'
                      ? 'bg-[#FEF3C7] text-[#9A5B0B]'
                      : 'bg-[#DDF5EC] text-[#0F766E]'
                  }`}
                >
                  {a.severity === 'INFO' ? <Info className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                  <span>{a.severity}</span>
                </span>
                <span className="text-[#536B73]">{a.subsystem}</span>
                <span className="text-[#536B73]">· {a.timestamp.slice(0, 19).replace('T', ' ')} UTC</span>
              </div>

              <div className="font-display font-bold text-sm text-[#142F36]">{a.description}</div>
              <div className="text-xs text-[#536B73]">Evidence: {a.evidence}</div>
              <div className="text-[11px] font-mono text-[#0F766E]">Suggested check: {a.recommendedAction}</div>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              {!a.acknowledged ? (
                <button
                  type="button"
                  onClick={() => acknowledgeAlert(a.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#DDF5EC] text-[#0F766E] border border-[#0D9488]/30 font-semibold"
                >
                  Acknowledge
                </button>
              ) : (
                <span className="text-[#0F766E] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Ack
                </span>
              )}

              {!a.resolved && (
                <button
                  type="button"
                  onClick={() => resolveAlert(a.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#142F36] text-white font-semibold"
                >
                  Resolve
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
