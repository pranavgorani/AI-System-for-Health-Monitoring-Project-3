'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppState } from '@/lib/useAppState';
import {
  LayoutDashboard,
  HeartPulse,
  Sparkles,
  Brain,
  Hourglass,
  Cpu,
  Activity,
  Compass,
  FlaskConical,
  History,
  Award,
  Layers,
  Wrench,
  FileText,
  Database,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Bell,
  Binary,
  LineChart,
  Gauge,
  PlaneTakeoff,
  X,
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onCloseMobile }) => {
  const pathname = usePathname();
  const state = useAppState();
  const [collapsed, setCollapsed] = useState(false);

  const activeAlertsCount = state.alerts.filter((a) => !a.acknowledged).length;
  const pendingAdvisories = state.maintenanceAdvisories.filter((m) => m.status === 'PENDING').length;
  const activeFaultCount = state.faults.length;

  const sections: NavSection[] = [
    {
      title: 'OVERVIEW',
      items: [
        { name: 'Intelligence Console', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Health Overview', href: '/health', icon: HeartPulse },
      ],
    },
    {
      title: 'INTELLIGENCE',
      items: [
        { name: 'VITRION Neural', href: '/neural', icon: Sparkles },
        { name: 'Explainable AI', href: '/diagnostics', icon: Brain },
        { name: 'Predictive Analytics', href: '/rul', icon: Hourglass },
      ],
    },
    {
      title: 'VISUALIZATION',
      items: [
        { name: 'Digital Twin', href: '/digital-twin', icon: Cpu },
        { name: 'Telemetry', href: '/telemetry', icon: Activity },
        {
          name: 'Component Explorer',
          href: '/fault-analysis',
          icon: Compass,
          badge: activeFaultCount > 0 ? activeFaultCount : undefined,
        },
      ],
    },
    {
      title: 'RESEARCH',
      items: [
        { name: 'Virtual Lab', href: '/fault-lab', icon: FlaskConical },
        { name: 'Historical Replay', href: '/mission-replay', icon: History },
        { name: 'Validation', href: '/validation', icon: Award },
        { name: 'Architecture', href: '/architecture', icon: Layers },
      ],
    },
    {
      title: 'MANAGEMENT',
      items: [
        {
          name: 'Maintenance Records',
          href: '/maintenance',
          icon: Wrench,
          badge: pendingAdvisories > 0 ? pendingAdvisories : undefined,
        },
        { name: 'Reports', href: '/reports', icon: FileText },
        { name: 'Data Management', href: '/data-management', icon: Database },
        { name: 'Settings', href: '/admin', icon: Sliders },
      ],
    },
    {
      title: 'BENCH TOOLS',
      items: [
        { name: 'Alerts Center', href: '/alerts', icon: Bell, badge: activeAlertsCount > 0 ? activeAlertsCount : undefined },
        { name: 'CAN Bus Stream', href: '/can-bus', icon: Binary },
        { name: 'Historical Trends', href: '/historical-trends', icon: LineChart },
        { name: 'Performance Curves', href: '/performance', icon: Gauge },
        { name: 'Profile Simulator', href: '/mission-simulator', icon: PlaneTakeoff },
      ],
    },
  ];

  const navContent = (
    <div className="flex flex-col h-full justify-between">
      <div className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5">
        {sections.map((sec) => (
          <div key={sec.title}>
            {!collapsed && (
              <div className="px-3 mb-1.5 text-[10px] font-mono font-bold tracking-widest text-[#536B73] uppercase">
                {sec.title}
              </div>
            )}
            <div className="space-y-0.5">
              {sec.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onCloseMobile}
                    title={collapsed ? item.name : undefined}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition ${
                      isActive
                        ? 'bg-[#DDF5EC] text-[#0F766E] border border-[#0D9488]/30 font-semibold'
                        : 'text-[#536B73] hover:text-[#142F36] hover:bg-[#F4F7F6] border border-transparent'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#0D9488]' : 'text-[#536B73]'
                      }`}
                    />
                    {!collapsed && (
                      <div className="flex items-center justify-between w-full min-w-0 gap-2">
                        <span className="truncate">{item.name}</span>
                        {item.badge !== undefined && (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#FEE2E2] text-[#B4232E] border border-[#DC525D]/30 shrink-0">
                            {item.badge}
                          </span>
                        )}
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-[#DCE5E3] bg-[#F9FBFA] space-y-2">
        {!collapsed && (
          <div className="text-[10px] font-mono text-[#536B73] leading-snug">
            <span className="text-[#0F766E] font-bold block">VITRION 3.0 RESEARCH</span>
            SYNTHETIC TEST-BENCH PLATFORM
          </div>
        )}
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex w-full items-center justify-center p-1.5 rounded-lg bg-white border border-[#DCE5E3] text-[#536B73] hover:text-[#142F36] hover:border-[#0D9488]/40 transition"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          aria-label={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-[#DCE5E3] transition-all duration-200 shrink-0 z-30 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#142F36]/30 backdrop-blur-sm" onClick={onCloseMobile} />
          <aside className="relative w-72 max-w-[85vw] bg-white border-r border-[#DCE5E3] h-full flex flex-col z-10 shadow-ceramic-lg">
            <div className="px-4 py-3 border-b border-[#DCE5E3] flex items-center justify-between">
              <span className="font-display font-bold text-sm text-[#142F36]">VITRION AI Modules</span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1 rounded-lg text-[#536B73] hover:text-[#142F36]"
                aria-label="Close navigation menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
