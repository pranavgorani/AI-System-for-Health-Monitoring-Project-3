'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  LayoutDashboard,
  Cpu,
  HeartPulse,
  Activity,
  Brain,
  Hourglass,
  Sparkles,
  FlaskConical,
  History,
  Award,
  Layers,
  Wrench,
  FileText,
  Database,
  Sliders,
  Binary,
  LineChart,
  Gauge,
  Bell,
  PlaneTakeoff,
  Flame,
  RotateCcw,
  X,
} from 'lucide-react';
import { injectFault, clearFault, toggleSimulation, setReducedMotion, getState } from '@/lib/store';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenNeural: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  category: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onOpenNeural,
}) => {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleClose = useCallback(() => {
    setQuery('');
    onClose();
  }, [onClose]);

  const items: CommandItem[] = useMemo(() => {
    const go = (href: string) => {
      router.push(href);
      handleClose();
    };
    return [
      { id: 'nav-home', label: 'Home / Overview Experience', category: 'Navigation', keywords: 'landing hero 3d home', icon: Sparkles, action: () => go('/') },
      { id: 'nav-dash', label: 'Intelligence Console (Dashboard)', category: 'Navigation', keywords: 'dashboard overview command', icon: LayoutDashboard, action: () => go('/dashboard') },
      { id: 'nav-health', label: 'Health Overview & Subsystem Explorer', category: 'Navigation', keywords: 'health subsystems cooling oil', icon: HeartPulse, action: () => go('/health') },
      { id: 'nav-neural', label: 'VITRION Neural AI Assistant', category: 'Intelligence', keywords: 'ai assistant chat hindi english', icon: Sparkles, action: () => go('/neural') },
      { id: 'nav-diag', label: 'Explainable AI Studio', category: 'Intelligence', keywords: 'xai diagnostics residuals evidence', icon: Brain, action: () => go('/diagnostics') },
      { id: 'nav-rul', label: 'Predictive Analytics Studio (RUL)', category: 'Intelligence', keywords: 'rul forecast degradation uncertainty', icon: Hourglass, action: () => go('/rul') },
      { id: 'nav-twin', label: '3D Digital Twin Visualization', category: 'Visualization', keywords: '3d webgl engine exploded thermal', icon: Cpu, action: () => go('/digital-twin') },
      { id: 'nav-telem', label: 'Pulse Intelligence (26-Ch Telemetry)', category: 'Visualization', keywords: 'telemetry pulse sensors charts csv', icon: Activity, action: () => go('/telemetry') },
      { id: 'nav-faults', label: 'Fault Analysis & Component Diagnostics', category: 'Visualization', keywords: 'fault analysis hypotheses', icon: Flame, action: () => go('/fault-analysis') },
      { id: 'nav-lab', label: 'Virtual Research Lab (Scenario Runner)', category: 'Research', keywords: 'fault lab injector seed experiment', icon: FlaskConical, action: () => go('/fault-lab') },
      { id: 'nav-replay', label: 'Time Machine (Historical Replay)', category: 'Research', keywords: 'replay timeline playback history', icon: History, action: () => go('/mission-replay') },
      { id: 'nav-trends', label: 'Historical Session Trends', category: 'Research', keywords: 'trends comparison sessions', icon: LineChart, action: () => go('/historical-trends') },
      { id: 'nav-val', label: 'ML Validation & Benchmarks', category: 'Research', keywords: 'validation metrics accuracy f1', icon: Award, action: () => go('/validation') },
      { id: 'nav-arch', label: 'Software Architecture Explorer', category: 'Research', keywords: 'architecture pipeline latency', icon: Layers, action: () => go('/architecture') },
      { id: 'nav-sim', label: 'Profile & Envelope Simulator', category: 'Research', keywords: 'simulator altitude ambient', icon: PlaneTakeoff, action: () => go('/mission-simulator') },
      { id: 'nav-can', label: 'Virtual CAN 2.0B Bus Monitor', category: 'Research', keywords: 'can bus frames j1939', icon: Binary, action: () => go('/can-bus') },
      { id: 'nav-perf', label: 'Engine Performance Envelopes', category: 'Research', keywords: 'performance bsfc thermal curve', icon: Gauge, action: () => go('/performance') },
      { id: 'nav-maint', label: 'Digital Maintenance Workspace', category: 'Management', keywords: 'maintenance records notes tasks', icon: Wrench, action: () => go('/maintenance') },
      { id: 'nav-reports', label: 'AI Research Report Generator', category: 'Management', keywords: 'reports pdf csv html json export', icon: FileText, action: () => go('/reports') },
      { id: 'nav-alerts', label: 'Alerts & Event Log', category: 'Management', keywords: 'alerts notifications acknowledge', icon: Bell, action: () => go('/alerts') },
      { id: 'nav-data', label: 'Data Management & CSV Import', category: 'Management', keywords: 'data import csv datasets', icon: Database, action: () => go('/data-management') },
      { id: 'nav-admin', label: 'Settings & Physics Parameters', category: 'Management', keywords: 'settings admin coefficients', icon: Sliders, action: () => go('/admin') },
      {
        id: 'act-neural',
        label: 'Open VITRION Neural Quick Drawer',
        category: 'Quick Action',
        keywords: 'drawer assistant ask ai',
        icon: Sparkles,
        action: () => {
          handleClose();
          onOpenNeural();
        },
      },
      {
        id: 'act-inj3',
        label: 'Trigger Synthetic Cyl 3 Injector Degradation',
        category: 'Quick Action',
        keywords: 'inject injector cylinder 3 fault scenario',
        icon: Flame,
        action: () => {
          injectFault('GRADUAL_INJECTOR_DEGRADATION', 'Command Palette Trigger', 0.85, 25);
          handleClose();
        },
      },
      {
        id: 'act-clear',
        label: 'Clear Active Synthetic Fault',
        category: 'Quick Action',
        keywords: 'clear reset nominal fault',
        icon: RotateCcw,
        action: () => {
          clearFault();
          handleClose();
        },
      },
      {
        id: 'act-sim',
        label: 'Toggle Live Simulation Stream',
        category: 'Quick Action',
        keywords: 'pause resume stream simulation',
        icon: Activity,
        action: () => {
          toggleSimulation();
          handleClose();
        },
      },
      {
        id: 'act-motion',
        label: 'Toggle Reduced-Motion Mode',
        category: 'Accessibility',
        keywords: 'reduced motion accessibility animation',
        icon: Sliders,
        action: () => {
          setReducedMotion(!getState().reducedMotion);
          handleClose();
        },
      },
    ];
  }, [router, handleClose, onOpenNeural]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.keywords.toLowerCase().includes(q)
    );
  }, [items, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-[#142F36]/30 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white border border-[#DCE5E3] rounded-2xl shadow-ceramic-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Global Command Palette"
      >
        <div className="px-4 py-3 border-b border-[#DCE5E3] flex items-center gap-3">
          <Search className="w-4 h-4 text-[#0D9488]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search modules, scenarios, or actions (e.g. Digital Twin, Neural, Injector)..."
            className="flex-1 bg-transparent text-sm text-[#142F36] placeholder-[#536B73] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[#536B73] hover:text-[#142F36] hover:bg-[#F4F7F6]"
            aria-label="Close Command Palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-[#DCE5E3]/60">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs font-mono text-[#536B73]">
              No matching command or module found.
            </div>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.action}
                  className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F4F7F6] transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-1.5 rounded-lg bg-[#DDF5EC] text-[#0F766E] shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-medium text-[#142F36] truncate">{item.label}</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F4F7F6] border border-[#DCE5E3] text-[#536B73] shrink-0">
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 bg-[#F4F7F6] border-t border-[#DCE5E3] flex items-center justify-between text-[10px] font-mono text-[#536B73]">
          <span>Press ESC to close</span>
          <span>Ctrl+K · VITRION 3.0 Quick Navigator</span>
        </div>
      </div>
    </div>
  );
};
