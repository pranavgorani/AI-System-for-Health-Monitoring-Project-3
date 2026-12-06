'use client';

import React from 'react';
import Link from 'next/link';
import { useAppState } from '@/lib/useAppState';
import { HealthRing } from '@/components/ui/HealthRing';
import { DOCUMENTED_HEALTH_WEIGHTS } from '@/lib/engine/healthCalculator';
import { TwinPartId } from '@/components/digital-twin/engineParts';
import {
  HeartPulse,
  Flame,
  Thermometer,
  Droplets,
  Fuel,
  Zap,
  RotateCw,
  Radio,
  ArrowUpRight,
  Info,
} from 'lucide-react';

interface ExplorerCardSpec {
  id: TwinPartId;
  title: string;
  category: string;
  weightLabel: string;
  score: number;
  icon: React.ComponentType<{ className?: string }>;
  observation: string;
  stateType: 'NORMAL_SIMULATED' | 'WARNING' | 'CRITICAL' | 'RESEARCH_ONLY';
}

export default function ComponentHealthExplorerPage() {
  const state = useAppState();
  const h = state.health;
  const t = state.currentTelemetry;
  const sensor = state.sensorReport;

  const cards: ExplorerCardSpec[] = [
    {
      id: 'combustion',
      title: 'Engine Components & Combustion',
      category: 'Cylinders 1–4',
      weightLabel: `${Math.round(DOCUMENTED_HEALTH_WEIGHTS.combustion * 100)}% Composite Weight`,
      score: h.combustion,
      icon: Flame,
      observation: `EGT Avg ${t.egt_avg}°C (Cyl 3: ${t.egt_3}°C) · Efficiency ${t.efficiency}%`,
      stateType: h.combustion < 60 ? 'CRITICAL' : h.combustion < 85 ? 'WARNING' : 'NORMAL_SIMULATED',
    },
    {
      id: 'cooling',
      title: 'Thermal Management System',
      category: 'Cooling & Cylinder Heads',
      weightLabel: `${Math.round(DOCUMENTED_HEALTH_WEIGHTS.thermal * 100)}% Composite Weight`,
      score: h.cooling,
      icon: Thermometer,
      observation: `CHT Avg ${t.cht_avg}°C · Ambient ${t.ambient_temperature}°C`,
      stateType: h.cooling < 60 ? 'CRITICAL' : h.cooling < 85 ? 'WARNING' : 'NORMAL_SIMULATED',
    },
    {
      id: 'lubrication',
      title: 'Lubrication System',
      category: 'Oil Gallery & Sump',
      weightLabel: `${Math.round(DOCUMENTED_HEALTH_WEIGHTS.lubrication * 100)}% Composite Weight`,
      score: h.lubrication,
      icon: Droplets,
      observation: `Oil Pressure ${t.oil_pressure} bar · Oil Temp ${t.oil_temperature}°C`,
      stateType: h.lubrication < 60 ? 'CRITICAL' : h.lubrication < 85 ? 'WARNING' : 'NORMAL_SIMULATED',
    },
    {
      id: 'fuel_system',
      title: 'Fuel Delivery & Injection',
      category: 'Fuel Rail & Timing',
      weightLabel: `${Math.round(DOCUMENTED_HEALTH_WEIGHTS.fuel_system * 100)}% Composite Weight`,
      score: h.fuel_system,
      icon: Fuel,
      observation: `Fuel Flow ${t.fuel_flow} L/h · Timing ${t.injection_timing}°BTDC`,
      stateType: h.fuel_system < 60 ? 'CRITICAL' : h.fuel_system < 85 ? 'WARNING' : 'NORMAL_SIMULATED',
    },
    {
      id: 'crankshaft',
      title: 'Mechanical & Vibration',
      category: 'Crankshaft & Bearings',
      weightLabel: `${Math.round(DOCUMENTED_HEALTH_WEIGHTS.vibration * 100)}% Composite Weight`,
      score: h.crankshaft,
      icon: RotateCw,
      observation: `Speed ${t.rpm} RPM · Vib RMS ${t.vibration_rms} mm/s`,
      stateType: h.crankshaft < 60 ? 'CRITICAL' : h.crankshaft < 85 ? 'WARNING' : 'NORMAL_SIMULATED',
    },
    {
      id: 'electrical',
      title: 'Electrical System',
      category: 'Alternator & 28V DC Bus',
      weightLabel: `${Math.round(DOCUMENTED_HEALTH_WEIGHTS.electrical * 100)}% Composite Weight`,
      score: h.electrical,
      icon: Zap,
      observation: `Bus ${t.battery_voltage} V · Alternator ${t.alternator_current} A`,
      stateType: h.electrical < 60 ? 'CRITICAL' : h.electrical < 85 ? 'WARNING' : 'NORMAL_SIMULATED',
    },
    {
      id: 'sensors',
      title: 'Sensors & Signal Integrity',
      category: 'Transducers & CAN Bus',
      weightLabel: `${Math.round(DOCUMENTED_HEALTH_WEIGHTS.sensors * 100)}% Composite Weight`,
      score: h.sensors,
      icon: Radio,
      observation: `${sensor.validChannelCount} Healthy · ${sensor.suspectChannelCount} Suspect · ${sensor.failedChannelCount} Failed`,
      stateType: h.sensors < 60 ? 'CRITICAL' : h.sensors < 85 ? 'WARNING' : 'NORMAL_SIMULATED',
    },
    {
      id: 'exhaust',
      title: 'Exhaust & Turbo Derived Index',
      category: 'Secondary Research Metric',
      weightLabel: 'Research-Only Indicator',
      score: h.exhaust,
      icon: Flame,
      observation: `Derived from EGT Avg (${t.egt_avg}°C) & Boost (${t.manifold_pressure} hPa)`,
      stateType: 'RESEARCH_ONLY',
    },
    {
      id: 'propeller',
      title: 'Reduction Drive Derived Index',
      category: 'Secondary Research Metric',
      weightLabel: 'Research-Only Indicator',
      score: h.propeller,
      icon: RotateCw,
      observation: `Derived from Vibration Peak (${t.vibration_peak} mm/s) & Load (${t.engine_load}%)`,
      stateType: 'RESEARCH_ONLY',
    },
  ];

  const badgeStyle = (st: ExplorerCardSpec['stateType']) => {
    switch (st) {
      case 'CRITICAL':
        return { label: 'Critical Threshold', cls: 'bg-[#FEE2E2] text-[#B4232E] border-[#DC525D]/35' };
      case 'WARNING':
        return { label: 'Warning', cls: 'bg-[#FEF3C7] text-[#9A5B0B] border-[#E9A23B]/40' };
      case 'RESEARCH_ONLY':
        return { label: 'Research-Only', cls: 'bg-[#EDE9FE] text-[#5B46C4] border-[#7865DB]/30' };
      default:
        return { label: 'Normal Simulated', cls: 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/25' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <HeartPulse className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              Component Health Explorer
            </h1>
            <p className="text-xs text-[#536B73]">
              Deterministic weighted penalty breakdown across calibrated engine subsystems with direct 3D Digital Twin links.
            </p>
          </div>
        </div>

        {/* Consistent State Legend */}
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
          <span className="px-2 py-0.5 rounded-full bg-[#DDF5EC] text-[#0F766E] font-bold">Normal Simulated</span>
          <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#9A5B0B] font-bold">Warning</span>
          <span className="px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#B4232E] font-bold">Critical</span>
          <span className="px-2 py-0.5 rounded-full bg-[#EDE9FE] text-[#5B46C4] font-bold">Research-Only</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 vitrion-card p-6 flex flex-col items-center justify-between space-y-4">
          <HealthRing
            score={h.overall}
            size={170}
            label="COMPOSITE HEALTH INDEX"
            sublabel={`Status: ${h.status} · Confidence ${h.confidence}%`}
          />
          <div className="w-full p-3.5 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3] text-xs space-y-1.5">
            <div className="font-mono font-bold text-[10px] text-[#536B73] uppercase">
              Active Formula (lib/engine/healthCalculator.ts)
            </div>
            <p className="font-mono text-[11px] text-[#142F36]">
              Health = 100 − Σ(Penalty_i × Weight_i)
            </p>
            <p className="text-[11px] text-[#536B73]">
              Weights: 22% Combustion, 18% Thermal, 18% Lubrication, 16% Vibration, 12% Fuel, 8% Electrical, 6% Sensors.
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {cards.map((c) => {
            const Icon = c.icon;
            const b = badgeStyle(c.stateType);
            return (
              <div key={c.id} className="vitrion-card p-4 flex flex-col justify-between space-y-3">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="p-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#0F766E]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold border ${b.cls}`}>
                      {b.label}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display font-bold text-sm text-[#142F36]">{c.title}</h2>
                    <div className="text-[10px] font-mono text-[#536B73]">{c.weightLabel}</div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-baseline justify-between text-xs font-mono">
                      <span className="text-[#536B73]">Health Score</span>
                      <span className="font-bold text-[#142F36]">{c.score}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#EAF0EE] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${c.score}%`,
                          backgroundColor: c.score >= 85 ? '#0D9488' : c.score >= 60 ? '#E9A23B' : '#DC525D',
                        }}
                      />
                    </div>
                  </div>

                  <p className="text-[11px] font-mono text-[#536B73]">{c.observation}</p>
                </div>

                <Link
                  href={`/digital-twin?component=${c.id}`}
                  className="pt-2.5 border-t border-[#DCE5E3]/70 text-[11px] font-mono font-semibold text-[#0F766E] hover:underline flex items-center justify-between"
                >
                  <span>Inspect in 3D Model</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      <div className="vitrion-card p-4 text-xs font-mono text-[#536B73] flex items-center gap-2">
        <Info className="w-4 h-4 text-[#0D9488] shrink-0" />
        <span>{h.disclaimer}</span>
      </div>
    </div>
  );
}
