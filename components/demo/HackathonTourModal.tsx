'use client';

import React, { useState } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Cpu,
  Activity,
  Brain,
  Sparkles,
  FileText,
  FlaskConical,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  setFlightState,
  injectFault,
  clearFault,
  toggleSimulation,
  getState,
} from '@/lib/store';

interface TourStep {
  title: string;
  subtitle: string;
  description: string;
  route: string;
  icon: React.ComponentType<{ className?: string }>;
  actionLabel?: string;
  onAction?: () => void;
  highlights: string[];
}

interface TourModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HackathonTourModal: React.FC<TourModalProps> = ({ isOpen, onClose }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const router = useRouter();

  const handleClose = () => {
    setCurrentStepIndex(0);
    onClose();
  };

  if (!isOpen) return null;

  const steps: TourStep[] = [
    {
      title: '1. VITRION 3.0 Research Overview',
      subtitle: 'Beyond Monitoring. Into Intelligence.',
      description:
        'VITRION AI transforms synthetic 26-channel 4-stroke test-bench telemetry into transparent health indices, interactive 3D visualizations, and uncertainty-aware research forecasts.',
      route: '/dashboard',
      icon: ShieldCheck,
      highlights: [
        'Independent personal engineering research demonstrator (synthetic telemetry only).',
        'Modular Intelligence Console synchronized with a bounded 180-frame telemetry buffer.',
        'Customizable widgets and persistent local research workspace.',
      ],
    },
    {
      title: '2. Interactive 3D Digital Twin',
      subtitle: 'WebGL Engine Anatomy & Live Thermal Overlay',
      description:
        'Inspect the procedural 4-cylinder horizontally opposed engine model with OrbitControls, exploded assemblies, transparent housing, sensor locations, and thermal heatmaps.',
      route: '/digital-twin',
      icon: Cpu,
      highlights: [
        'Isometric, Front, Side, and Reset camera controls plus full-screen view.',
        'Click any component to inspect live synthetic telemetry and educational limits.',
        'Automatic lightweight SVG fallback when WebGL is unavailable.',
      ],
    },
    {
      title: '3. Pulse Intelligence & Sensor Integrity',
      subtitle: '26 Channels with Pre-Diagnostic Validation',
      description:
        'Before fault classification, every frame passes frozen-sensor, physical range, rate-of-change, and EGT-vs-CHT thermal cross-checks.',
      route: '/telemetry',
      icon: Activity,
      highlights: [
        'Distinguishes simulated engine anomalies from transducer drift or dropout.',
        'Search, subsystem filter, channel comparison overlay, and CSV export.',
      ],
    },
    {
      title: '4. Virtual Research Lab (Cyl 3 Injector Scenario)',
      subtitle: 'Repeatable Seeded Synthetic Fault Injection',
      description:
        'Trigger the Cylinder 3 injector restriction benchmark with configurable severity and ramp duration, then compare against nominal baseline values.',
      route: '/fault-lab',
      icon: FlaskConical,
      actionLabel: 'Activate Cyl 3 Injector Benchmark',
      onAction: () => {
        if (!getState().isSimulating) toggleSimulation();
        setFlightState('CRUISE');
        injectFault('GRADUAL_INJECTOR_DEGRADATION', 'Guided Tour: Cyl 3 Injector Ramp', 0.85, 20);
      },
      highlights: [
        'Deterministic seeded PRNG for repeatable experiment runs.',
        'Gradual ramp progresses across EGT3, compensatory fuel flow, and vibration RMS.',
      ],
    },
    {
      title: '5. Explainable AI & VITRION Neural',
      subtitle: 'Grey-Box Residuals & Grounded Explanations',
      description:
        'Trace the 5-stage pipeline from synthetic telemetry to research report, inspect alternative hypotheses, or ask VITRION Neural in English or Hindi.',
      route: '/diagnostics',
      icon: Brain,
      highlights: [
        'Normalized physics residuals z = (actual - expected) / sigma.',
        'VITRION Neural strictly separates recorded data from generated explanations.',
      ],
    },
    {
      title: '6. Predictive Analytics, Replay & Reports',
      subtitle: 'Uncertainty Intervals, Time Machine & Multi-Format Export',
      description:
        'Review RUL trajectories with 80% prediction bands, scrub historical replay sessions without altering live simulation, and export PDF/CSV/JSON/HTML reports.',
      route: '/reports',
      icon: FileText,
      actionLabel: 'Clear Active Fault & Reset Nominal',
      onAction: () => clearFault(),
      highlights: [
        'Actual ml/evaluation_metrics.json results displayed transparently on /validation.',
        'Research demonstrator disclaimers embedded on every exported report.',
      ],
    },
  ];

  const step = steps[currentStepIndex];
  const Icon = step.icon;

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      router.push(steps[nextIdx].route);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      router.push(steps[prevIdx].route);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#142F36]/35 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-white border border-[#DCE5E3] rounded-2xl shadow-ceramic-lg overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-[#0D9488] via-[#7865DB] to-[#0D9488]" />

        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-mono font-bold text-[#5B46C4] uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>VITRION 3.0 Guided Tour · Step {currentStepIndex + 1} of {steps.length}</span>
                </div>
                <h2 className="text-lg font-display font-bold text-[#142F36]">{step.title}</h2>
                <p className="text-xs text-[#536B73]">{step.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 rounded-lg text-[#536B73] hover:text-[#142F36] hover:bg-[#F4F7F6]"
              aria-label="Close Tour"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-[#142F36] leading-relaxed">{step.description}</p>

          <div className="bg-[#F4F7F6] border border-[#DCE5E3] rounded-xl p-4 space-y-2">
            {step.highlights.map((h) => (
              <div key={h} className="flex items-start gap-2 text-xs text-[#142F36]">
                <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                <span>{h}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DCE5E3]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => router.push(step.route)}
                className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-[#F4F7F6] text-[#142F36] border border-[#DCE5E3] hover:border-[#0D9488]"
              >
                Open {step.route}
              </button>
              {step.onAction && step.actionLabel && (
                <button
                  type="button"
                  onClick={step.onAction}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-[#EDE9FE] text-[#5B46C4] border border-[#7865DB]/30 hover:bg-[#DDD6FE]"
                >
                  {step.actionLabel}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentStepIndex === 0}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-[#DCE5E3] text-[#142F36] disabled:opacity-40 flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white flex items-center gap-1"
              >
                <span>{currentStepIndex === steps.length - 1 ? 'Finish Tour' : 'Next Step'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
