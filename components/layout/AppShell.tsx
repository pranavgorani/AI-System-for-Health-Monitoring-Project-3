'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { CommandPalette } from './CommandPalette';
import { HackathonTourModal } from '../demo/HackathonTourModal';
import { VitrionNeuralAssistant } from '../neural/VitrionNeuralAssistant';
import { ChevronRight, X } from 'lucide-react';

const ROUTE_TITLES: Record<string, { group: string; title: string }> = {
  '/dashboard': { group: 'Overview', title: 'Intelligence Console' },
  '/health': { group: 'Overview', title: 'Health Overview' },
  '/neural': { group: 'Intelligence', title: 'VITRION Neural' },
  '/diagnostics': { group: 'Intelligence', title: 'Explainable AI Studio' },
  '/rul': { group: 'Intelligence', title: 'Predictive Analytics' },
  '/digital-twin': { group: 'Visualization', title: '3D Digital Twin' },
  '/telemetry': { group: 'Visualization', title: 'Pulse Intelligence' },
  '/fault-analysis': { group: 'Visualization', title: 'Component Explorer' },
  '/fault-lab': { group: 'Research', title: 'Virtual Research Lab' },
  '/mission-replay': { group: 'Research', title: 'Historical Replay' },
  '/validation': { group: 'Research', title: 'Model Validation' },
  '/architecture': { group: 'Research', title: 'System Architecture' },
  '/maintenance': { group: 'Management', title: 'Maintenance Records' },
  '/reports': { group: 'Management', title: 'AI Research Reports' },
  '/data-management': { group: 'Management', title: 'Data Management' },
  '/admin': { group: 'Management', title: 'Settings & Physics' },
  '/alerts': { group: 'Bench Tools', title: 'Alerts Center' },
  '/can-bus': { group: 'Bench Tools', title: 'CAN Bus Stream' },
  '/historical-trends': { group: 'Bench Tools', title: 'Historical Trends' },
  '/performance': { group: 'Bench Tools', title: 'Performance Envelopes' },
  '/mission-simulator': { group: 'Bench Tools', title: 'Profile Simulator' },
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isNeuralDrawerOpen, setIsNeuralDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setIsPaletteOpen(false);
        setIsNeuralDrawerOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isMinimalView = pathname === '/' || pathname === '/login';

  if (isMinimalView) {
    return (
      <div className="min-h-screen bg-[#F4F7F6] text-[#142F36] flex flex-col">
        {children}
      </div>
    );
  }

  const crumb = ROUTE_TITLES[pathname] ?? { group: 'Workspace', title: pathname.replace('/', '') };

  return (
    <div className="min-h-screen bg-[#F4F7F6] text-[#142F36] flex flex-col font-sans">
      <Header
        onOpenTour={() => setIsTourOpen(true)}
        onOpenCommandPalette={() => setIsPaletteOpen(true)}
        onOpenNeuralDrawer={() => setIsNeuralDrawerOpen(true)}
        onToggleMobileMenu={() => setMobileMenuOpen(true)}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 vitrion-grid">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Breadcrumb Bar */}
            <nav aria-label="Breadcrumb" className="no-print flex items-center justify-between gap-2 text-xs font-mono text-[#536B73]">
              <div className="flex items-center gap-1.5">
                <Link href="/dashboard" className="hover:text-[#0D9488] transition">
                  VITRION AI
                </Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>{crumb.group}</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-[#142F36] font-semibold">{crumb.title}</span>
              </div>
              <span className="hidden sm:inline text-[11px] text-[#536B73]">
                Beyond Monitoring. Into Intelligence.
              </span>
            </nav>

            {children}
          </div>

          <footer className="max-w-7xl mx-auto mt-12 pt-4 border-t border-[#DCE5E3] text-[11px] font-mono text-[#536B73] flex flex-col sm:flex-row items-center justify-between gap-2">
            <div>
              <span className="text-[#0F766E] font-bold">VITRION AI · VITRION 3.0</span> · Independent Research Demonstrator
            </div>
            <div className="text-center sm:text-right">
              Uses synthetic telemetry and civilian test-bench demonstrations. Not certified avionics, flight control, or an operational safety decision system.
            </div>
          </footer>
        </main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        onOpenNeural={() => setIsNeuralDrawerOpen(true)}
      />

      {/* Guided Platform Tour */}
      <HackathonTourModal isOpen={isTourOpen} onClose={() => setIsTourOpen(false)} />

      {/* Contextual VITRION Neural Slide-Over Drawer */}
      {isNeuralDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#142F36]/25 backdrop-blur-sm">
          <div className="w-full max-w-md h-full bg-white border-l border-[#DCE5E3] shadow-ceramic-lg flex flex-col p-3 gap-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-display font-bold text-[#142F36]">
                Contextual AI Inspector
              </span>
              <button
                type="button"
                onClick={() => setIsNeuralDrawerOpen(false)}
                className="p-1 rounded-lg text-[#536B73] hover:text-[#142F36] hover:bg-[#F4F7F6]"
                aria-label="Close Neural Drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <VitrionNeuralAssistant onNavigate={() => setIsNeuralDrawerOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
