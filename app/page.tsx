'use client';

import React, { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion } from 'motion/react';
import { useAppState } from '@/lib/useAppState';
import { VitrionLogo } from '@/components/ui/VitrionLogo';
import { TWIN_PARTS, TwinPartId, getHealthHex, getPartLiveSummary } from '@/components/digital-twin/engineParts';
import { EngineSvgFallback } from '@/components/digital-twin/EngineSvgFallback';
import {
  ArrowRight,
  Cpu,
  Brain,
  Activity,
  Hourglass,
  Wrench,
  Layers,
  ShieldAlert,
  Sparkles,
  RotateCw,
  Thermometer,
  Maximize2,
  FileText,
  FlaskConical,
  CheckCircle2,
} from 'lucide-react';

const Engine3DCanvas = dynamic(
  () => import('@/components/digital-twin/Engine3DCanvas').then((m) => m.Engine3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center text-xs font-mono text-[#536B73]">
        Loading 3D Engine Model...
      </div>
    ),
  }
);

const subscribeEmpty = () => () => {};
const getWebGLCapability = (): boolean => {
  if (typeof window === 'undefined') return true;
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
};
const getServerWebGL = () => true;

export default function LandingPage() {
  const state = useAppState();
  const t = state.currentTelemetry;
  const h = state.health;

  const [heroRotate, setHeroRotate] = useState(true);
  const [heroExplode, setHeroExplode] = useState(0);
  const [heroOverlay, setHeroOverlay] = useState<'health' | 'thermal'>('health');
  const [selectedPart, setSelectedPart] = useState<TwinPartId>('combustion');
  const [scrollProgress, setScrollProgress] = useState(0);
  const webglReady = useSyncExternalStore(subscribeEmpty, getWebGLCapability, getServerWebGL);

  useEffect(() => {
    const onScroll = () => {
      const ratio = Math.min(1, window.scrollY / 650);
      setScrollProgress(ratio);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const activePartDef = TWIN_PARTS.find((p) => p.id === selectedPart) ?? TWIN_PARTS[0];
  const activePartMetrics = getPartLiveSummary(activePartDef.id, t, h);

  return (
    <div className="min-h-screen bg-[#F4F7F6] text-[#142F36] vitrion-grid flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-md border-b border-[#DCE5E3]">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <VitrionLogo size={34} spin={!state.reducedMotion} />
            <div>
              <div className="font-display font-bold text-base tracking-tight text-[#142F36]">
                VITRION <span className="text-[#0D9488]">AI</span>
              </div>
              <div className="text-[10px] font-mono text-[#536B73]">
                VITRION 3.0 · Beyond Monitoring. Into Intelligence.
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#536B73]">
            <a href="#anatomy" className="hover:text-[#142F36] transition">Anatomy</a>
            <a href="#capabilities" className="hover:text-[#142F36] transition">Intelligence</a>
            <a href="#telemetry-preview" className="hover:text-[#142F36] transition">Telemetry</a>
            <a href="#architecture" className="hover:text-[#142F36] transition">Architecture</a>
            <a href="#validation" className="hover:text-[#142F36] transition">Validation</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="hidden sm:inline-flex px-3.5 py-2 rounded-lg text-xs font-mono font-semibold bg-[#F4F7F6] text-[#142F36] border border-[#DCE5E3] hover:border-[#0D9488] transition"
            >
              Demo Roles
            </Link>
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-sm transition inline-flex items-center gap-1.5"
            >
              <span>Launch Console</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#DCE5E3] bg-gradient-to-b from-[#FFFFFF] via-[#F4F7F6] to-[#EAF3F0]">
        <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E] text-[11px] font-mono font-bold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>THE NEXT GENERATION OF HEALTH INTELLIGENCE</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#142F36] tracking-tight leading-[1.06]">
              Intelligence Beneath the Surface.
            </h1>

            <p className="text-base sm:text-lg text-[#536B73] max-w-xl leading-relaxed">
              Explore a new dimension of engine health monitoring through intelligent data analysis,
              interactive digital twins and transparent predictive insights.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/dashboard"
                className="px-6 py-3 rounded-xl text-sm font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-ceramic transition inline-flex items-center gap-2"
              >
                <span>Launch Intelligence Console</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/digital-twin"
                className="px-6 py-3 rounded-xl text-sm font-semibold bg-white hover:bg-[#F4F7F6] text-[#142F36] border border-[#DCE5E3] hover:border-[#0D9488]/50 shadow-sm transition inline-flex items-center gap-2"
              >
                <Cpu className="w-4 h-4 text-[#0D9488]" />
                <span>Explore Digital Twin</span>
              </Link>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-4 border-t border-[#DCE5E3] max-w-lg text-xs font-mono">
              <div>
                <div className="text-[#536B73] text-[10px] uppercase">Telemetry Schema</div>
                <div className="font-bold text-[#142F36] mt-0.5">26 Synthetic Channels</div>
              </div>
              <div>
                <div className="text-[#536B73] text-[10px] uppercase">Physics Model</div>
                <div className="font-bold text-[#0F766E] mt-0.5">Grey-Box Residuals</div>
              </div>
              <div>
                <div className="text-[#536B73] text-[10px] uppercase">Classification</div>
                <div className="font-bold text-[#5B46C4] mt-0.5">Research Bench Only</div>
              </div>
            </div>
          </motion.div>

          {/* Right Interactive 3D Hero Viewport */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="vitrion-card relative h-[430px] sm:h-[480px] overflow-hidden bg-gradient-to-br from-[#FFFFFF] via-[#F4F7F6] to-[#DDF5EC]/55">
              {/* Top status strip */}
              <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2 pointer-events-none">
                <div className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur border border-[#DCE5E3] text-[10px] font-mono text-[#142F36] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0D9488] animate-vitrion-pulse" />
                  <span>LIVE SYNTHETIC TWIN · {t.rpm} RPM</span>
                </div>
                <div className="px-2.5 py-1 rounded-full bg-[#EDE9FE]/90 border border-[#7865DB]/30 text-[10px] font-mono font-semibold text-[#5B46C4]">
                  Generic 4-Cyl Model
                </div>
              </div>

              {webglReady ? (
                <Engine3DCanvas
                  telemetry={t}
                  health={h}
                  selectedPart={selectedPart}
                  onSelectPart={(p) => setSelectedPart(p)}
                  explodeFactor={Math.min(1, heroExplode + scrollProgress * 0.45)}
                  overlayMode={heroOverlay}
                  heroMode
                  scrollProgress={scrollProgress}
                  autoRotate={heroRotate}
                  reducedMotion={state.reducedMotion}
                />
              ) : (
                <EngineSvgFallback
                  telemetry={t}
                  health={h}
                  selectedPart={selectedPart}
                  onSelectPart={(p) => setSelectedPart(p)}
                  exploded={heroExplode > 0.25}
                  thermalMode={heroOverlay === 'thermal'}
                />
              )}

              {/* Interactive Model Controls */}
              <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setHeroRotate(!heroRotate)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-semibold border transition flex items-center gap-1 ${
                      heroRotate
                        ? 'bg-[#142F36] text-white border-[#142F36]'
                        : 'bg-white/90 text-[#142F36] border-[#DCE5E3]'
                    }`}
                  >
                    <RotateCw className="w-3 h-3" />
                    <span>{heroRotate ? 'Auto-Rotate' : 'Paused'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroExplode(heroExplode > 0 ? 0 : 0.7)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-semibold border transition ${
                      heroExplode > 0
                        ? 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/30'
                        : 'bg-white/90 text-[#142F36] border-[#DCE5E3]'
                    }`}
                  >
                    {heroExplode > 0 ? 'Collapse' : 'Explode'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroOverlay(heroOverlay === 'health' ? 'thermal' : 'health')}
                    className="px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-semibold bg-white/90 text-[#5B46C4] border border-[#DCE5E3] flex items-center gap-1"
                  >
                    <Thermometer className="w-3 h-3" />
                    <span>{heroOverlay === 'thermal' ? 'Thermal' : 'Health'}</span>
                  </button>
                </div>

                <Link
                  href="/digital-twin"
                  className="px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-semibold bg-white/95 text-[#0F766E] border border-[#0D9488]/30 hover:bg-[#DDF5EC] transition inline-flex items-center gap-1"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>Full 3D Studio</span>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 1: Interactive Engine Anatomy */}
      <section id="anatomy" className="max-w-7xl mx-auto px-6 py-16 w-full space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono font-bold text-[#0F766E] uppercase tracking-widest">
              01 · INTERACTIVE ENGINE ANATOMY
            </div>
            <h2 className="font-display text-3xl font-bold text-[#142F36] mt-1">
              Click any subsystem to inspect synchronized synthetic telemetry
            </h2>
          </div>
          <Link href="/health" className="text-xs font-mono font-semibold text-[#0F766E] hover:underline">
            Open Component Health Explorer →
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TWIN_PARTS.map((part) => {
              const score = (h[part.id] as number) ?? h.overall;
              const isSelected = selectedPart === part.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setSelectedPart(part.id)}
                  className={`vitrion-card p-4 text-left transition ${
                    isSelected
                      ? 'border-[#0D9488] ring-2 ring-[#0D9488]/15 bg-[#FFFFFF]'
                      : 'hover:border-[#0D9488]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-display font-bold text-[#142F36]">
                      {part.shortLabel}
                    </span>
                    <span
                      className="text-xs font-mono font-bold"
                      style={{ color: getHealthHex(score) }}
                    >
                      {score}%
                    </span>
                  </div>
                  <div className="text-[11px] text-[#536B73] mt-1 line-clamp-2">{part.category}</div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5 vitrion-card p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-[10px] font-mono font-bold text-[#5B46C4] uppercase tracking-wider">
                Selected Component Focus
              </div>
              <h3 className="font-display text-xl font-bold text-[#142F36] mt-1">
                {activePartDef.name}
              </h3>
              <p className="text-xs text-[#536B73] mt-2 leading-relaxed">
                {activePartDef.inspectionGuide}
              </p>

              <div className="grid grid-cols-2 gap-2.5 mt-4">
                {activePartMetrics.map((m) => (
                  <div key={m.label} className="p-3 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]">
                    <div className="text-[10px] font-mono text-[#536B73] uppercase">{m.label}</div>
                    <div className="text-sm font-mono font-bold text-[#142F36] mt-0.5">{m.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#DCE5E3] text-[11px] text-[#536B73] flex items-center justify-between gap-2">
              <span>{activePartDef.educationalNote}</span>
              <Link
                href="/digital-twin"
                className="shrink-0 font-mono font-semibold text-[#0F766E] hover:underline"
              >
                Inspect in 3D →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: AI Intelligence Capabilities */}
      <section id="capabilities" className="bg-white border-y border-[#DCE5E3] py-16 px-6">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="max-w-2xl">
            <div className="text-[11px] font-mono font-bold text-[#5B46C4] uppercase tracking-widest">
              02 · AI INTELLIGENCE CAPABILITIES
            </div>
            <h2 className="font-display text-3xl font-bold text-[#142F36] mt-1">
              Transparent, physics-guided intelligence — zero black-box hype
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'VITRION Neural Assistant',
                desc: 'Explains live telemetry, residual departures, and model limitations in English or Hindi, strictly separating recorded metrics from generated text.',
                icon: Sparkles,
                href: '/neural',
                accent: 'bg-[#EDE9FE] text-[#5B46C4]',
              },
              {
                title: 'Explainable Grey-Box Residuals',
                desc: 'Compares observed synthetic telemetry against thermodynamic expectations, computing normalized sigma departures and alternative hypotheses.',
                icon: Brain,
                href: '/diagnostics',
                accent: 'bg-[#DDF5EC] text-[#0F766E]',
              },
              {
                title: 'Uncertainty-Aware Prognostics',
                desc: 'Estimates benchmark RUL trajectories with 80% prediction intervals that widen when sensor confidence drops or inputs leave calibrated envelopes.',
                icon: Hourglass,
                href: '/rul',
                accent: 'bg-[#FEF3C7] text-[#9A5B0B]',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="vitrion-card p-6 hover:border-[#0D9488]/60 transition group flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#142F36] group-hover:text-[#0F766E] transition">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#536B73] leading-relaxed">{item.desc}</p>
                  </div>
                  <div className="text-xs font-mono font-semibold text-[#0F766E] flex items-center gap-1">
                    <span>Open Module</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3 & 4: Live Synthetic Telemetry Preview + Digital Twin Demo */}
      <section id="telemetry-preview" className="max-w-7xl mx-auto px-6 py-16 w-full grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="vitrion-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-mono font-bold text-[#0F766E] uppercase tracking-widest">
                03 · LIVE SYNTHETIC TELEMETRY
              </div>
              <h3 className="font-display text-2xl font-bold text-[#142F36] mt-1">
                Synchronized 26-Channel Stream
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-[#DDF5EC] text-[#0F766E]">
              {state.isSimulating ? 'ACTIVE' : 'PAUSED'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
            {[
              { label: 'Crank Speed', val: `${t.rpm} RPM` },
              { label: 'EGT Avg', val: `${t.egt_avg} °C` },
              { label: 'Cyl 3 EGT', val: `${t.egt_3} °C` },
              { label: 'CHT Avg', val: `${t.cht_avg} °C` },
              { label: 'Oil Pressure', val: `${t.oil_pressure} bar` },
              { label: 'Vib RMS', val: `${t.vibration_rms} mm/s` },
            ].map((m) => (
              <div key={m.label} className="p-3 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]">
                <div className="text-[10px] text-[#536B73] uppercase">{m.label}</div>
                <div className="text-sm font-bold text-[#142F36] mt-0.5">{m.val}</div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] font-mono text-[#536B73]">
              Sensor Confidence: <strong className="text-[#0F766E]">{state.sensorReport.overallSensorConfidence}%</strong>
            </span>
            <Link
              href="/telemetry"
              className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#0F766E] hover:underline"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Launch Pulse Intelligence →</span>
            </Link>
          </div>
        </div>

        {/* SECTION 4: Digital Twin Demonstration */}
        <div className="vitrion-card p-6 space-y-5 flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-mono font-bold text-[#5B46C4] uppercase tracking-widest">
              04 · DIGITAL TWIN & VIRTUAL LAB
            </div>
            <h3 className="font-display text-2xl font-bold text-[#142F36] mt-1">
              Seeded Fault Experiments & Time Machine Replay
            </h3>
            <p className="text-xs text-[#536B73] mt-2 leading-relaxed">
              Test repeatable synthetic scenarios such as gradual Cylinder 3 injector restriction,
              inspect exploded 3D thermal layers, and replay recorded runs frame-by-frame without
              altering active simulation state.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/fault-lab"
              className="p-4 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3] hover:border-[#0D9488] transition space-y-1"
            >
              <div className="flex items-center gap-2 text-xs font-display font-bold text-[#142F36]">
                <FlaskConical className="w-4 h-4 text-[#0D9488]" />
                <span>Virtual Research Lab</span>
              </div>
              <p className="text-[11px] text-[#536B73]">
                Seeded fault ramps, baseline comparison & session export.
              </p>
            </Link>
            <Link
              href="/mission-replay"
              className="p-4 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3] hover:border-[#7865DB] transition space-y-1"
            >
              <div className="flex items-center gap-2 text-xs font-display font-bold text-[#142F36]">
                <Layers className="w-4 h-4 text-[#5B46C4]" />
                <span>Time Machine Replay</span>
              </div>
              <p className="text-[11px] text-[#536B73]">
                Synchronized timeline scrubbing & before/after inspection.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 5 & 6: Research Analytics + Maintenance Intelligence */}
      <section className="bg-white border-y border-[#DCE5E3] py-16 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="vitrion-card p-6 space-y-4">
            <div className="text-[11px] font-mono font-bold text-[#0F766E] uppercase tracking-widest">
              05 · RESEARCH ANALYTICS
            </div>
            <h3 className="font-display text-2xl font-bold text-[#142F36]">
              Honest ML Evaluation & Benchmark Provenance
            </h3>
            <p className="text-xs text-[#536B73] leading-relaxed">
              Every metric in the Validation Explorer is loaded directly from{' '}
              <code className="font-mono text-[#142F36]">ml/evaluation_metrics.json</code> (3,800 synthetic samples),
              highlighting both strengths (high precision, fast vibration/misfire detection) and low-recall failure
              modes on gradual drift without inflating numbers.
            </p>
            <Link href="/validation" className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#0F766E] hover:underline">
              <span>Inspect Validation Benchmarks →</span>
            </Link>
          </div>

          <div className="vitrion-card p-6 space-y-4">
            <div className="text-[11px] font-mono font-bold text-[#5B46C4] uppercase tracking-widest">
              06 · MAINTENANCE INTELLIGENCE & REPORTS
            </div>
            <h3 className="font-display text-2xl font-bold text-[#142F36]">
              Structured Inspection Records & Academic Reports
            </h3>
            <p className="text-xs text-[#536B73] leading-relaxed">
              Keep manual operator notes strictly separated from model-generated summaries, track
              inspection tasks, and export multi-format research reports (PDF, CSV, JSON, Printable HTML).
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/maintenance" className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#0F766E] hover:underline">
                <Wrench className="w-3.5 h-3.5" />
                <span>Maintenance Workspace →</span>
              </Link>
              <Link href="/reports" className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#5B46C4] hover:underline">
                <FileText className="w-3.5 h-3.5" />
                <span>Report Generator →</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: Software Architecture */}
      <section id="architecture" className="max-w-7xl mx-auto px-6 py-16 w-full space-y-6">
        <div>
          <div className="text-[11px] font-mono font-bold text-[#0F766E] uppercase tracking-widest">
            07 · SOFTWARE ARCHITECTURE PIPELINE
          </div>
          <h2 className="font-display text-3xl font-bold text-[#142F36] mt-1">
            Deterministic Five-Stage Research Pipeline
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {[
            { step: '01', title: 'Synthetic Telemetry', desc: '26 channels & seeded physics simulator' },
            { step: '02', title: 'Signal Validation', desc: 'Frozen, range, drift & rate checks' },
            { step: '03', title: 'Grey-Box Analysis', desc: 'Normalized residuals & persistence filter' },
            { step: '04', title: '3D & XAI Visuals', desc: 'WebGL Twin, Pulse charts & Neural UI' },
            { step: '05', title: 'Research Report', desc: 'PDF, CSV, JSON & HTML export' },
          ].map((stage) => (
            <div key={stage.step} className="vitrion-card p-4 space-y-1.5">
              <div className="text-[10px] font-mono font-bold text-[#0F766E]">STAGE {stage.step}</div>
              <div className="font-display font-bold text-sm text-[#142F36]">{stage.title}</div>
              <div className="text-xs text-[#536B73]">{stage.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 8: Technical Validation and Limitations */}
      <section id="validation" className="max-w-7xl mx-auto px-6 pb-16 w-full">
        <div className="vitrion-card p-6 sm:p-8 border-[#E9A23B]/50 bg-[#FFFDF8] space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#9A5B0B] uppercase">
            <ShieldAlert className="w-4 h-4" />
            <span>08 · Technical Validation & Research Limitations</span>
          </div>
          <h3 className="font-display text-2xl font-bold text-[#142F36]">
            Independent Personal Research Demonstrator — Non-Operational Scope
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#536B73] leading-relaxed">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
              <span>
                All telemetry streams, 3D geometries, and fault trajectories represent synthetic civilian
                test-bench demonstrations rather than live hardware transducers or certified CAD.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
              <span>
                VITRION AI is not certified avionics, a flight-control system, or an operational safety
                decision tool; all RUL intervals and diagnoses are strictly for algorithmic exploration.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: Final Launch CTA */}
      <section className="bg-white border-t border-[#DCE5E3] py-14 px-6 text-center">
        <div className="max-w-3xl mx-auto space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#142F36]">
            Ready to inspect VITRION 3.0?
          </h2>
          <p className="text-sm text-[#536B73]">
            Launch the Intelligence Console for live synchronized analytics, or jump straight into the
            interactive 3D Digital Twin.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="px-6 py-3 rounded-xl text-sm font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-ceramic transition inline-flex items-center gap-2"
            >
              <span>Launch Intelligence Console</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/digital-twin"
              className="px-6 py-3 rounded-xl text-sm font-semibold bg-[#F4F7F6] hover:bg-[#EAF0EE] text-[#142F36] border border-[#DCE5E3] transition"
            >
              Explore Digital Twin
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 10: Professional Footer */}
      <footer className="border-t border-[#DCE5E3] bg-[#F4F7F6] py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#536B73]">
          <div className="flex items-center gap-2.5">
            <VitrionLogo size={24} />
            <span>
              <strong className="text-[#142F36]">VITRION AI · VITRION 3.0</strong> · Beyond Monitoring. Into Intelligence.
            </span>
          </div>
          <div className="text-center sm:text-right max-w-xl text-[11px]">
            Independent personal engineering research project. Synthetic telemetry & civilian test-bench
            demonstrator only. Not certified avionics or an operational safety system.
          </div>
        </div>
      </footer>
    </div>
  );
}
