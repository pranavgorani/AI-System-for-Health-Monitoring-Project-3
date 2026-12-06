'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAppState } from '@/lib/useAppState';
import {
  setRole,
  setEngineId,
  toggleSimulation,
  clearFault,
  acknowledgeAlert,
} from '@/lib/store';
import { UserRole } from '@/lib/types';
import { VitrionLogo } from '@/components/ui/VitrionLogo';
import {
  Play,
  Pause,
  Shield,
  Clock,
  Radio,
  RotateCcw,
  Sparkles,
  Search,
  Bell,
  Menu,
  Maximize2,
  Minimize2,
  Compass,
} from 'lucide-react';

interface HeaderProps {
  onOpenTour?: () => void;
  onOpenCommandPalette?: () => void;
  onOpenNeuralDrawer?: () => void;
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenTour,
  onOpenCommandPalette,
  onOpenNeuralDrawer,
  onToggleMobileMenu,
}) => {
  const state = useAppState();
  const [utcTime, setUtcTime] = useState('--:--:-- UTC');
  const [notifOpen, setNotifOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().split(' ')[4] + ' UTC');
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleFullscreen = async () => {
    if (typeof document === 'undefined') return;
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Fullscreen unavailable in restricted context
    }
  };

  const unreadAlerts = state.alerts.filter((a) => !a.acknowledged).length;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-[#DCE5E3] text-xs text-[#142F36] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
      {/* Brand & Bench Link */}
      <div className="flex items-center gap-3">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="lg:hidden p-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#142F36]"
            aria-label="Open navigation menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        <Link href="/" className="flex items-center gap-2.5 group">
          <VitrionLogo size={30} />
          <div className="leading-tight">
            <div className="font-display font-bold text-sm tracking-tight text-[#142F36] group-hover:text-[#0D9488] transition">
              VITRION <span className="text-[#0D9488]">AI</span>
            </div>
            <div className="text-[9px] font-mono text-[#536B73] uppercase tracking-wider">
              VITRION 3.0 · Bench Twin
            </div>
          </div>
        </Link>

        <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#FEF3C7] text-[#9A5B0B] border border-[#E9A23B]/40">
          Synthetic Telemetry
        </span>

        <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DDF5EC] text-[#0F766E] border border-[#0D9488]/25 font-mono text-[10px] font-semibold">
          <Radio className="w-3 h-3 animate-vitrion-pulse" />
          <span>{state.isSimulating ? `STREAMING · ${state.simulationRateHz} Hz` : 'PAUSED'}</span>
        </div>
      </div>

      {/* Bench Target Selectors */}
      <div className="hidden xl:flex items-center gap-3 text-[11px] font-mono text-[#536B73]">
        <label className="flex items-center gap-1.5">
          <span>UNIT:</span>
          <select
            aria-label="Target Test Bench Unit"
            value={state.engineId}
            onChange={(e) => setEngineId(e.target.value)}
            className="bg-[#F4F7F6] border border-[#DCE5E3] text-[#142F36] rounded-md px-2 py-1 font-semibold focus:outline-none focus:border-[#0D9488]"
          >
            <option value="VITRION-TB-01">VITRION-TB-01 (Cell A)</option>
            <option value="VITRION-TB-02">VITRION-TB-02 (Cell B)</option>
            <option value="VITRION-TB-03">VITRION-TB-03 (Dyno Rig)</option>
          </select>
        </label>
        <span>
          BENCH: <strong className="text-[#142F36]">{state.uavId}</strong>
        </span>
      </div>

      {/* Controls & Utilities */}
      <div className="flex items-center gap-2">
        <div className="hidden md:flex items-center gap-1 font-mono text-[11px] text-[#536B73] mr-1">
          <Clock className="w-3.5 h-3.5" />
          <span>{utcTime}</span>
        </div>

        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="px-2.5 py-1.5 rounded-lg bg-[#F4F7F6] hover:bg-[#EAF0EE] border border-[#DCE5E3] text-[#536B73] hover:text-[#142F36] flex items-center gap-2 text-[11px] font-mono transition"
            title="Search Modules & Actions (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5 text-[#0D9488]" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden md:inline px-1.5 py-0.5 text-[9px] bg-white border border-[#DCE5E3] rounded">
              Ctrl+K
            </kbd>
          </button>
        )}

        <button
          type="button"
          onClick={toggleSimulation}
          className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 text-[11px] font-mono font-semibold border transition ${
            state.isSimulating
              ? 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/30 hover:bg-[#cceee1]'
              : 'bg-[#FEF3C7] text-[#9A5B0B] border-[#E9A23B]/40'
          }`}
          title="Pause or Resume Synthetic Simulation"
        >
          {state.isSimulating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          <span className="hidden sm:inline">{state.isSimulating ? 'Live' : 'Paused'}</span>
        </button>

        {state.activeFault.type !== 'NONE' && (
          <button
            type="button"
            onClick={clearFault}
            className="px-2.5 py-1.5 rounded-lg flex items-center gap-1 text-[11px] font-mono font-semibold bg-[#FEE2E2] text-[#B4232E] border border-[#DC525D]/40 hover:bg-[#fecaca] transition"
            title="Clear Active Synthetic Fault"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Clear Fault</span>
          </button>
        )}

        {onOpenNeuralDrawer && (
          <button
            type="button"
            onClick={onOpenNeuralDrawer}
            className="px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 text-[11px] font-semibold bg-[#EDE9FE] text-[#5B46C4] border border-[#7865DB]/30 hover:bg-[#ddd6fe] transition"
            title="Open VITRION Neural AI Drawer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Neural AI</span>
          </button>
        )}

        {onOpenTour && (
          <button
            type="button"
            onClick={onOpenTour}
            className="hidden md:flex px-2.5 py-1.5 rounded-lg items-center gap-1 text-[11px] font-medium bg-white border border-[#DCE5E3] text-[#142F36] hover:border-[#0D9488]/50 transition"
            title="Launch Guided Platform Tour"
          >
            <Compass className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>Tour</span>
          </button>
        )}

        {/* Notifications Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] hover:border-[#0D9488]/40 text-[#142F36]"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4 text-[#536B73]" />
            {unreadAlerts > 0 && (
              <span className="absolute -top-1.5 -right-1.5 px-1 min-w-[16px] text-center bg-[#DC525D] text-white rounded-full text-[9px] font-mono font-bold">
                {unreadAlerts}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#DCE5E3] rounded-xl shadow-ceramic-lg z-50 overflow-hidden">
              <div className="px-3.5 py-2.5 bg-[#F4F7F6] border-b border-[#DCE5E3] flex items-center justify-between">
                <span className="text-xs font-display font-bold text-[#142F36]">
                  Event Notifications ({unreadAlerts} unread)
                </span>
                <Link
                  href="/alerts"
                  onClick={() => setNotifOpen(false)}
                  className="text-[11px] font-mono text-[#0F766E] hover:underline"
                >
                  View All
                </Link>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-[#DCE5E3]/70">
                {state.alerts.slice(0, 5).map((a) => (
                  <div key={a.id} className="p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          a.severity === 'CRITICAL'
                            ? 'bg-[#FEE2E2] text-[#B4232E]'
                            : a.severity === 'WARNING'
                            ? 'bg-[#FEF3C7] text-[#9A5B0B]'
                            : 'bg-[#DDF5EC] text-[#0F766E]'
                        }`}
                      >
                        {a.severity}
                      </span>
                      {!a.acknowledged && (
                        <button
                          type="button"
                          onClick={() => acknowledgeAlert(a.id)}
                          className="text-[10px] font-mono text-[#0F766E] hover:underline"
                        >
                          Acknowledge
                        </button>
                      )}
                    </div>
                    <div className="font-medium text-[#142F36]">{a.description}</div>
                    <div className="text-[10px] font-mono text-[#536B73]">{a.subsystem}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Fullscreen Presentation Toggle */}
        <button
          type="button"
          onClick={toggleFullscreen}
          className="hidden sm:flex p-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#536B73] hover:text-[#142F36]"
          title="Toggle Presentation Fullscreen"
          aria-label="Toggle Fullscreen"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        {/* Role Selector */}
        <div className="hidden sm:flex items-center gap-1 bg-[#F4F7F6] border border-[#DCE5E3] rounded-lg px-2 py-1">
          <Shield className="w-3.5 h-3.5 text-[#0D9488]" />
          <select
            aria-label="Demo Role Profile"
            value={state.userRole}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="bg-transparent text-[10px] font-mono font-bold text-[#142F36] focus:outline-none cursor-pointer"
          >
            <option value="ADMIN">ADMIN</option>
            <option value="OPERATOR">OPERATOR</option>
            <option value="MAINTENANCE_ENGINEER">MAINT ENG</option>
            <option value="ANALYST">ANALYST</option>
          </select>
        </div>
      </div>
    </header>
  );
};
