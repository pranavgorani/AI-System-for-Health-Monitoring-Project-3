'use client';

import React, { useState, useMemo } from 'react';
import { useAppState } from '@/lib/useAppState';
import { toggleSimulation, saveChartComparison, removeChartComparison } from '@/lib/store';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Activity,
  Search,
  Pause,
  Play,
  Download,
  ShieldCheck,
  GitCompare,
  ChevronDown,
  ChevronUp,
  Bookmark,
  Trash2,
} from 'lucide-react';

interface TelemetryChannelMeta {
  key: string;
  name: string;
  subsystem: 'Combustion' | 'Thermal' | 'Lubrication' | 'Fuel' | 'Mechanical' | 'Electrical' | 'Environment';
  unit: string;
  nominal: string;
  getValue: (t: ReturnType<typeof useAppState>['currentTelemetry']) => number;
  isWarn?: (v: number) => boolean;
  isCrit?: (v: number) => boolean;
}

const CHANNELS: TelemetryChannelMeta[] = [
  { key: 'rpm', name: 'Crankshaft Speed', subsystem: 'Mechanical', unit: 'RPM', nominal: '1650 – 5650', getValue: (t) => t.rpm, isWarn: (v) => v > 5700 },
  { key: 'throttle', name: 'Throttle Command', subsystem: 'Mechanical', unit: '%', nominal: '0 – 100', getValue: (t) => t.throttle },
  { key: 'engine_load', name: 'Calculated Torque Load', subsystem: 'Mechanical', unit: '%', nominal: '20 – 95', getValue: (t) => t.engine_load },
  { key: 'manifold_pressure', name: 'Manifold Boost Pressure', subsystem: 'Combustion', unit: 'hPa', nominal: '700 – 1400', getValue: (t) => t.manifold_pressure },
  { key: 'cht_1', name: 'Cylinder 1 CHT', subsystem: 'Thermal', unit: '°C', nominal: '< 145', getValue: (t) => t.cht_1, isWarn: (v) => v > 145 },
  { key: 'cht_2', name: 'Cylinder 2 CHT', subsystem: 'Thermal', unit: '°C', nominal: '< 145', getValue: (t) => t.cht_2, isWarn: (v) => v > 145 },
  { key: 'cht_3', name: 'Cylinder 3 CHT', subsystem: 'Thermal', unit: '°C', nominal: '< 145', getValue: (t) => t.cht_3, isWarn: (v) => v > 145 },
  { key: 'cht_4', name: 'Cylinder 4 CHT', subsystem: 'Thermal', unit: '°C', nominal: '< 145', getValue: (t) => t.cht_4, isWarn: (v) => v > 145 },
  { key: 'cht_avg', name: 'Average CHT', subsystem: 'Thermal', unit: '°C', nominal: '< 140', getValue: (t) => t.cht_avg, isWarn: (v) => v > 140 },
  { key: 'egt_1', name: 'Cylinder 1 EGT', subsystem: 'Combustion', unit: '°C', nominal: '< 850', getValue: (t) => t.egt_1, isWarn: (v) => v > 850 },
  { key: 'egt_2', name: 'Cylinder 2 EGT', subsystem: 'Combustion', unit: '°C', nominal: '< 850', getValue: (t) => t.egt_2, isWarn: (v) => v > 850 },
  { key: 'egt_3', name: 'Cylinder 3 EGT', subsystem: 'Combustion', unit: '°C', nominal: '< 850', getValue: (t) => t.egt_3, isWarn: (v) => v > 850 },
  { key: 'egt_4', name: 'Cylinder 4 EGT', subsystem: 'Combustion', unit: '°C', nominal: '< 850', getValue: (t) => t.egt_4, isWarn: (v) => v > 850 },
  { key: 'egt_avg', name: 'Average EGT', subsystem: 'Combustion', unit: '°C', nominal: '< 850', getValue: (t) => t.egt_avg, isWarn: (v) => v > 850 },
  { key: 'oil_pressure', name: 'Oil Gallery Pressure', subsystem: 'Lubrication', unit: 'bar', nominal: '2.2 – 5.5', getValue: (t) => t.oil_pressure, isCrit: (v) => v < 2.0 },
  { key: 'oil_temperature', name: 'Sump Oil Temperature', subsystem: 'Lubrication', unit: '°C', nominal: '70 – 115', getValue: (t) => t.oil_temperature, isWarn: (v) => v > 118 },
  { key: 'fuel_flow', name: 'Fuel Mass Flow', subsystem: 'Fuel', unit: 'L/h', nominal: '10 – 32', getValue: (t) => t.fuel_flow },
  { key: 'fuel_level', name: 'Bench Fuel Reserve', subsystem: 'Fuel', unit: 'L', nominal: '0 – 120', getValue: (t) => t.fuel_level },
  { key: 'injection_timing', name: 'Injection Timing', subsystem: 'Fuel', unit: '°BTDC', nominal: '22 – 26', getValue: (t) => t.injection_timing },
  { key: 'vibration_rms', name: 'Crankcase Vibration RMS', subsystem: 'Mechanical', unit: 'mm/s', nominal: '< 4.5', getValue: (t) => t.vibration_rms, isWarn: (v) => v > 4.5, isCrit: (v) => v > 6.5 },
  { key: 'vibration_peak', name: 'Peak Shock Vibration', subsystem: 'Mechanical', unit: 'mm/s', nominal: '< 6.5', getValue: (t) => t.vibration_peak, isWarn: (v) => v > 6.5 },
  { key: 'battery_voltage', name: '28V DC Bus Voltage', subsystem: 'Electrical', unit: 'V', nominal: '26.0 – 29.0', getValue: (t) => t.battery_voltage, isWarn: (v) => v < 24.5 },
  { key: 'alternator_current', name: 'Alternator Current', subsystem: 'Electrical', unit: 'A', nominal: '15 – 50', getValue: (t) => t.alternator_current },
  { key: 'altitude', name: 'Simulated Pressure Alt', subsystem: 'Environment', unit: 'ft', nominal: '0 – 25,000', getValue: (t) => t.altitude },
  { key: 'ambient_temperature', name: 'Static Air Temp', subsystem: 'Environment', unit: '°C', nominal: '-40 – +50', getValue: (t) => t.ambient_temperature },
  { key: 'efficiency', name: 'Thermal Efficiency', subsystem: 'Combustion', unit: '%', nominal: '28 – 36', getValue: (t) => t.efficiency, isWarn: (v) => v < 26 },
];

export default function PulseTelemetryPage() {
  const state = useAppState();
  const t = state.currentTelemetry;
  const sensor = state.sensorReport;

  const [search, setSearch] = useState('');
  const [subsystem, setSubsystem] = useState<string>('ALL');
  const [zoomFrames, setZoomFrames] = useState<number>(60);
  const [expandedKey, setExpandedKey] = useState<string | null>('egt_3');
  const [primaryCh, setPrimaryCh] = useState<string>('egt_3');
  const [secondaryCh, setSecondaryCh] = useState<string>('fuel_flow');

  const filteredChannels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CHANNELS.filter((ch) => {
      const matchSub = subsystem === 'ALL' || ch.subsystem === subsystem;
      const matchSearch =
        !q || ch.name.toLowerCase().includes(q) || ch.key.toLowerCase().includes(q);
      return matchSub && matchSearch;
    });
  }, [search, subsystem]);

  const chartData = useMemo(() => {
    return state.telemetryHistory.slice(-zoomFrames).map((frame, i) => ({
      time: frame.timestamp ? frame.timestamp.slice(11, 19) : `F-${i}`,
      ...frame,
    }));
  }, [state.telemetryHistory, zoomFrames]);

  const exportCsv = () => {
    const headers = ['timestamp', ...CHANNELS.map((c) => c.key), 'source_type', 'validation_status'];
    const rows = state.telemetryHistory.map((row) =>
      headers
        .map((hKey) => (row as unknown as Record<string, unknown>)[hKey] ?? '')
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vitrion-pulse-telemetry-${state.engineId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              Pulse Intelligence — 26-Channel Telemetry
            </h1>
            <p className="text-xs text-[#536B73]">
              Bounded {state.telemetryHistory.length}-frame buffer · Source:{' '}
              <strong className="text-[#142F36]">{t.source_type}</strong> · Validation:{' '}
              <strong className="text-[#0F766E]">{t.validation_status}</strong> · {t.timestamp.slice(11, 19)} UTC
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <button
            type="button"
            onClick={toggleSimulation}
            className={`px-3 py-1.5 rounded-lg font-semibold border flex items-center gap-1.5 transition ${
              state.isSimulating
                ? 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/30'
                : 'bg-[#FEF3C7] text-[#9A5B0B] border-[#E9A23B]/40'
            }`}
          >
            {state.isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{state.isSimulating ? 'Pause Stream' : 'Resume Stream'}</span>
          </button>

          <button
            type="button"
            onClick={exportCsv}
            className="px-3 py-1.5 rounded-lg font-semibold bg-[#142F36] hover:bg-[#0F766E] text-white flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Sensor-Quality Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="vitrion-card p-3.5">
          <div className="text-[10px] text-[#536B73] uppercase">Overall Sensor Quality</div>
          <div className="text-2xl font-bold text-[#0F766E] mt-0.5">{sensor.overallSensorConfidence}%</div>
        </div>
        <div className="vitrion-card p-3.5">
          <div className="text-[10px] text-[#536B73] uppercase">Healthy Channels</div>
          <div className="text-2xl font-bold text-[#142F36] mt-0.5">{sensor.validChannelCount}</div>
        </div>
        <div className="vitrion-card p-3.5">
          <div className="text-[10px] text-[#536B73] uppercase">Suspect / Drift</div>
          <div className={`text-2xl font-bold mt-0.5 ${sensor.suspectChannelCount > 0 ? 'text-[#9A5B0B]' : 'text-[#536B73]'}`}>
            {sensor.suspectChannelCount}
          </div>
        </div>
        <div className="vitrion-card p-3.5">
          <div className="text-[10px] text-[#536B73] uppercase">Missing / Frozen</div>
          <div className={`text-2xl font-bold mt-0.5 ${sensor.failedChannelCount > 0 ? 'text-[#B4232E]' : 'text-[#536B73]'}`}>
            {sensor.failedChannelCount}
          </div>
        </div>
      </div>

      {/* Interactive Dual-Channel Comparison + Timeline Zoom */}
      <div className="vitrion-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-[#5B46C4]" />
            <h2 className="font-display text-sm font-bold text-[#142F36]">
              Channel Comparison & Timeline Zoom
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <select
              aria-label="Primary comparison channel"
              value={primaryCh}
              onChange={(e) => setPrimaryCh(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#142F36]"
            >
              {CHANNELS.map((c) => (
                <option key={c.key} value={c.key}>{c.name} ({c.unit})</option>
              ))}
            </select>
            <span className="text-[#536B73]">vs</span>
            <select
              aria-label="Secondary comparison channel"
              value={secondaryCh}
              onChange={(e) => setSecondaryCh(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#142F36]"
            >
              {CHANNELS.map((c) => (
                <option key={c.key} value={c.key}>{c.name} ({c.unit})</option>
              ))}
            </select>

            <div className="flex items-center gap-1 bg-[#F4F7F6] border border-[#DCE5E3] rounded-lg p-0.5">
              {[20, 60, 120, 180].map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoomFrames(z)}
                  className={`px-2 py-1 rounded text-[10px] font-bold ${
                    zoomFrames === z ? 'bg-white text-[#0F766E] shadow-sm' : 'text-[#536B73]'
                  }`}
                >
                  {z}f
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => saveChartComparison(primaryCh, secondaryCh)}
              className="px-2.5 py-1.5 rounded-lg bg-[#EDE9FE] text-[#5B46C4] border border-[#7865DB]/30 font-semibold flex items-center gap-1"
            >
              <Bookmark className="w-3 h-3" />
              <span>Pin Pair</span>
            </button>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EFED" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#536B73' }} minTickGap={20} />
              <YAxis yAxisId="left" tick={{ fontSize: 10, fill: '#0F766E' }} width={42} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: '#5B46C4' }} width={42} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #DCE5E3',
                  borderRadius: '10px',
                  fontSize: '11px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey={primaryCh}
                name={`${CHANNELS.find((c) => c.key === primaryCh)?.name ?? primaryCh}`}
                stroke="#0D9488"
                strokeWidth={2.2}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey={secondaryCh}
                name={`${CHANNELS.find((c) => c.key === secondaryCh)?.name ?? secondaryCh}`}
                stroke="#7865DB"
                strokeWidth={2.2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {state.savedComparisons.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[10px] font-mono text-[#536B73] uppercase">Pinned Comparisons:</span>
            {state.savedComparisons.map((cmp) => (
              <div
                key={cmp.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F4F7F6] border border-[#DCE5E3] text-[10px] font-mono"
              >
                <button
                  type="button"
                  onClick={() => {
                    setPrimaryCh(cmp.primaryChannel);
                    setSecondaryCh(cmp.secondaryChannel);
                  }}
                  className="text-[#142F36] hover:text-[#0F766E] font-semibold"
                >
                  {cmp.name}
                </button>
                <button
                  type="button"
                  onClick={() => removeChartComparison(cmp.id)}
                  className="text-[#536B73] hover:text-[#B4232E]"
                  aria-label={`Remove ${cmp.name}`}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Search & Subsystem Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-[#536B73] absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter 26 telemetry channels by name or key..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[#DCE5E3] text-xs text-[#142F36] focus:outline-none focus:border-[#0D9488]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs font-mono">
          {['ALL', 'Combustion', 'Thermal', 'Lubrication', 'Fuel', 'Mechanical', 'Electrical', 'Environment'].map(
            (sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubsystem(sub)}
                className={`px-2.5 py-1.5 rounded-lg border transition ${
                  subsystem === sub
                    ? 'bg-[#142F36] text-white border-[#142F36]'
                    : 'bg-white text-[#536B73] border-[#DCE5E3] hover:border-[#0D9488]'
                }`}
              >
                {sub}
              </button>
            )
          )}
        </div>
      </div>

      {/* Expandable 26-Channel Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredChannels.map((ch) => {
          const val = ch.getValue(t);
          const chHealth = sensor.channels[ch.key];
          const isCrit = ch.isCrit?.(val) || chHealth?.status === 'FAILED' || chHealth?.status === 'FROZEN';
          const isWarn = ch.isWarn?.(val) || chHealth?.status === 'SUSPECT' || chHealth?.status === 'DRIFT';
          const isExpanded = expandedKey === ch.key;

          const statusPill = t.missing_data_flag
            ? { label: 'MISSING', cls: 'bg-[#FEE2E2] text-[#B4232E]' }
            : isCrit
            ? { label: 'CRITICAL', cls: 'bg-[#FEE2E2] text-[#B4232E]' }
            : isWarn
            ? { label: 'WARNING', cls: 'bg-[#FEF3C7] text-[#9A5B0B]' }
            : { label: 'SIMULATED OK', cls: 'bg-[#DDF5EC] text-[#0F766E]' };

          return (
            <div key={ch.key} className="vitrion-card p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono text-[#536B73] uppercase">{ch.subsystem}</div>
                  <div className="font-display font-bold text-sm text-[#142F36]">{ch.name}</div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold ${statusPill.cls}`}>
                  {statusPill.label}
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <div className="text-2xl font-mono font-bold text-[#142F36] tabular-nums">
                  {val} <span className="text-xs font-normal text-[#536B73]">{ch.unit}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setExpandedKey(isExpanded ? null : ch.key)}
                  className="text-[11px] font-mono text-[#0F766E] hover:underline flex items-center gap-0.5"
                >
                  <span>{isExpanded ? 'Hide' : 'Chart'}</span>
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="text-[10px] font-mono text-[#536B73] flex items-center justify-between border-t border-[#DCE5E3]/70 pt-2">
                <span>Nominal: {ch.nominal}</span>
                <span>Quality: {chHealth ? `${chHealth.confidence}%` : `${t.signal_quality}%`}</span>
              </div>

              {isExpanded && (
                <div className="pt-2 space-y-1">
                  <div className="h-28 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E8EFED" />
                        <XAxis dataKey="time" hide />
                        <YAxis domain={['auto', 'auto']} tick={{ fontSize: 9, fill: '#536B73' }} width={34} />
                        <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                        <Line type="monotone" dataKey={ch.key} stroke="#0D9488" strokeWidth={2} dot={false} isAnimationActive={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  {chHealth && (
                    <div className="text-[10px] font-mono text-[#536B73] flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-[#0D9488] shrink-0" />
                      <span className="truncate">{chHealth.reason}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
