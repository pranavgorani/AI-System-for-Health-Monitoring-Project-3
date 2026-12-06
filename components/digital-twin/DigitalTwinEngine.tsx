'use client';

import React, { useState, useSyncExternalStore, Component } from 'react';
import dynamic from 'next/dynamic';
import { SubsystemHealth, EngineTelemetry } from '@/lib/types';
import {
  TWIN_PARTS,
  TwinPartId,
  getHealthHex,
  getPartLiveSummary,
} from './engineParts';
import { EngineSvgFallback } from './EngineSvgFallback';
import type { CameraPreset } from './Engine3DCanvas';
import {
  RotateCcw,
  Maximize2,
  Minimize2,
  Layers,
  Eye,
  Tag,
  Thermometer,
  HeartPulse,
  Radio,
  Sparkles,
  Box,
  X,
  Info,
  ShieldCheck,
} from 'lucide-react';

const Engine3DCanvas = dynamic(
  () => import('./Engine3DCanvas').then((m) => m.Engine3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#F4F7F6] text-xs font-mono text-[#536B73]">
        Initializing WebGL 3D Digital Twin...
      </div>
    ),
  }
);

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const subscribeEmpty = () => () => {};
const getServerWebGLDefault = () => true;

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

interface DigitalTwinEngineProps {
  health: SubsystemHealth;
  telemetry: EngineTelemetry;
  initialPart?: TwinPartId | null;
  compact?: boolean;
}

export const DigitalTwinEngine: React.FC<DigitalTwinEngineProps> = ({
  health,
  telemetry,
  initialPart = null,
  compact = false,
}) => {
  const webglReady = useSyncExternalStore(subscribeEmpty, detectWebGLSupport, getServerWebGLDefault);
  const [use2DFallback, setUse2DFallback] = useState(false);
  const [selectedPart, setSelectedPart] = useState<TwinPartId | null>(initialPart ?? 'combustion');
  const [explodeFactor, setExplodeFactor] = useState(0);
  const [transparentShell, setTransparentShell] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [overlayMode, setOverlayMode] = useState<'health' | 'thermal' | 'titanium'>('health');
  const [showSensors, setShowSensors] = useState(true);
  const [showDataLinks, setShowDataLinks] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(Boolean(initialPart));

  const triggerPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    setPresetTrigger((n) => n + 1);
  };

  const handleSelect = (part: TwinPartId) => {
    setSelectedPart(part);
    setDrawerOpen(true);
  };

  const selectedDef = TWIN_PARTS.find((p) => p.id === selectedPart) ?? TWIN_PARTS[0];
  const partMetrics = getPartLiveSummary(selectedDef.id, telemetry, health);
  const partScore = (health[selectedDef.id] as number) ?? health.overall;
  const partColor = getHealthHex(partScore);

  const svgFallbackNode = (
    <EngineSvgFallback
      telemetry={telemetry}
      health={health}
      selectedPart={selectedPart}
      onSelectPart={handleSelect}
      exploded={explodeFactor > 0.25}
      thermalMode={overlayMode === 'thermal'}
    />
  );

  return (
    <div
      className={`space-y-4 ${
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#F4F7F6] p-4 overflow-y-auto flex flex-col'
          : ''
      }`}
    >
      {/* Controls Bar */}
      <div className="vitrion-card p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['isometric', 'front', 'side', 'reset'] as CameraPreset[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => triggerPreset(p)}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold bg-[#F4F7F6] text-[#142F36] border border-[#DCE5E3] hover:border-[#0D9488] transition capitalize flex items-center gap-1"
            >
              {p === 'reset' && <RotateCcw className="w-3 h-3 text-[#0D9488]" />}
              <span>{p}</span>
            </button>
          ))}

          <div className="h-5 w-px bg-[#DCE5E3] mx-1 hidden sm:block" />

          <label className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[11px] font-mono text-[#142F36]">
            <Layers className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>Explode</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={explodeFactor}
              onChange={(e) => setExplodeFactor(parseFloat(e.target.value))}
              className="w-16 accent-[#0D9488]"
              aria-label="Exploded view separation"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTransparentShell(!transparentShell)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold border transition flex items-center gap-1 ${
              transparentShell
                ? 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/30'
                : 'bg-white text-[#536B73] border-[#DCE5E3]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Shell</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLabels(!showLabels)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold border transition flex items-center gap-1 ${
              showLabels
                ? 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/30'
                : 'bg-white text-[#536B73] border-[#DCE5E3]'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Labels</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setOverlayMode(
                overlayMode === 'health'
                  ? 'thermal'
                  : overlayMode === 'thermal'
                  ? 'titanium'
                  : 'health'
              )
            }
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold bg-[#EDE9FE] text-[#5B46C4] border border-[#7865DB]/30 transition flex items-center gap-1"
          >
            {overlayMode === 'thermal' ? (
              <Thermometer className="w-3.5 h-3.5" />
            ) : (
              <HeartPulse className="w-3.5 h-3.5" />
            )}
            <span>Layer: {overlayMode.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowSensors(!showSensors);
              setShowDataLinks(!showSensors);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold border transition flex items-center gap-1 ${
              showSensors
                ? 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/30'
                : 'bg-white text-[#536B73] border-[#DCE5E3]'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Sensors</span>
          </button>

          <button
            type="button"
            onClick={() => setUse2DFallback(!use2DFallback)}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold bg-white text-[#536B73] border border-[#DCE5E3] hover:text-[#142F36] transition flex items-center gap-1"
          >
            <Box className="w-3.5 h-3.5" />
            <span>{use2DFallback ? '3D WebGL' : '2D Schematic'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#142F36]"
            aria-label="Toggle 3D Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main 3D Viewport + Component Inspector */}
      <div className={`grid grid-cols-1 ${drawerOpen && !compact ? 'lg:grid-cols-12' : ''} gap-4 flex-1`}>
        <div
          className={`${
            drawerOpen && !compact ? 'lg:col-span-8' : ''
          } vitrion-card relative overflow-hidden ${
            isFullscreen ? 'min-h-[540px] flex-1' : compact ? 'h-[360px]' : 'h-[480px]'
          } bg-gradient-to-br from-[#FFFFFF] via-[#F4F7F6] to-[#E8F3F0]`}
        >
          {/* Top-Left Legend */}
          <div className="absolute top-3 left-3 z-10 px-3 py-1.5 rounded-lg bg-white/90 backdrop-blur border border-[#DCE5E3] text-[10px] font-mono text-[#536B73] flex flex-wrap items-center gap-3">
            <span className="font-bold text-[#142F36]">Educational 4-Cyl Generic Model</span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#0D9488]" /> Nominal
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#E9A23B]" /> Elevated
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#DC525D]" /> Threshold
            </span>
          </div>

          {!webglReady || use2DFallback ? (
            svgFallbackNode
          ) : (
            <WebGLErrorBoundary fallback={svgFallbackNode}>
              <Engine3DCanvas
                telemetry={telemetry}
                health={health}
                selectedPart={selectedPart}
                onSelectPart={handleSelect}
                explodeFactor={explodeFactor}
                transparentShell={transparentShell}
                showLabels={showLabels}
                overlayMode={overlayMode}
                showSensors={showSensors}
                showDataLinks={showDataLinks}
                cameraPreset={cameraPreset}
                presetTrigger={presetTrigger}
                autoRotate={false}
                onWebGLError={() => setUse2DFallback(true)}
              />
            </WebGLErrorBoundary>
          )}

          {/* Bottom-Left Quick Part Selector */}
          <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap gap-1.5 pointer-events-auto">
            {TWIN_PARTS.map((p) => {
              const active = selectedPart === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelect(p.id)}
                  className={`px-2 py-1 rounded-md text-[10px] font-mono font-semibold border transition ${
                    active
                      ? 'bg-[#142F36] text-white border-[#142F36]'
                      : 'bg-white/90 text-[#142F36] border-[#DCE5E3] hover:border-[#0D9488]'
                  }`}
                >
                  {p.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Component Information Drawer */}
        {drawerOpen && !compact && (
          <div className="lg:col-span-4 vitrion-card p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-[#DCE5E3] pb-3">
                <div>
                  <span className="text-[10px] font-mono font-bold text-[#0F766E] uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Component Telemetry Inspector</span>
                  </span>
                  <h3 className="text-base font-display font-bold text-[#142F36] mt-0.5">
                    {selectedDef.name}
                  </h3>
                  <p className="text-[11px] font-mono text-[#536B73]">{selectedDef.category}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1 rounded-lg text-[#536B73] hover:text-[#142F36] hover:bg-[#F4F7F6]"
                  aria-label="Close Component Inspector"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Health & Data Quality Pill */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3]">
                <div>
                  <div className="text-[10px] font-mono text-[#536B73] uppercase">
                    Subsystem Health
                  </div>
                  <div className="text-2xl font-mono font-bold" style={{ color: partColor }}>
                    {partScore}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-mono text-[#536B73] uppercase">Data Quality</div>
                  <div className="text-sm font-mono font-bold text-[#142F36]">
                    {health.confidence}% ({telemetry.validation_status})
                  </div>
                </div>
              </div>

              {/* Live Synthetic Metrics */}
              <div className="grid grid-cols-2 gap-2.5">
                {partMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="p-2.5 rounded-lg bg-[#F9FBFA] border border-[#DCE5E3]"
                  >
                    <div className="text-[10px] font-mono text-[#536B73] uppercase">{m.label}</div>
                    <div className="text-sm font-mono font-bold text-[#142F36] mt-0.5">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Sensor Location & Guide */}
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-lg bg-[#DDF5EC]/55 border border-[#0D9488]/20 space-y-1">
                  <div className="text-[10px] font-mono font-bold text-[#0F766E] uppercase flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Inspection Guidance</span>
                  </div>
                  <p className="text-[#142F36] leading-relaxed">{selectedDef.inspectionGuide}</p>
                </div>

                <div className="p-3 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] space-y-1">
                  <div className="text-[10px] font-mono font-bold text-[#536B73] uppercase flex items-center gap-1">
                    <Info className="w-3.5 h-3.5" />
                    <span>Sensor Placement & Educational Limitation</span>
                  </div>
                  <p className="text-[11px] text-[#536B73]">
                    <strong className="text-[#142F36]">Sensors:</strong> {selectedDef.sensorLocation}
                  </p>
                  <p className="text-[11px] text-[#536B73]">
                    <strong className="text-[#142F36]">Model Scope:</strong> {selectedDef.educationalNote}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Compact Subsystem Selector Strip (when drawer closed) */}
      {!drawerOpen && !compact && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {TWIN_PARTS.map((p) => {
            const sc = (health[p.id] as number) ?? health.overall;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelect(p.id)}
                className="vitrion-card p-3 text-left hover:border-[#0D9488]/50 transition"
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-[#142F36]">{p.shortLabel}</span>
                  <span className="font-bold" style={{ color: getHealthHex(sc) }}>
                    {sc}%
                  </span>
                </div>
                <div className="text-[10px] text-[#536B73] mt-1 truncate">{p.category}</div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
