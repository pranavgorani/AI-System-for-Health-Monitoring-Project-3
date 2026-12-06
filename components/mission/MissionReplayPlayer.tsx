'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useAppState } from '@/lib/useAppState';
import { calculateNextTelemetry } from '@/lib/engine/physicsModel';
import { processTelemetryFrame } from '@/lib/store';
import { EngineTelemetry, FlightState } from '@/lib/types';
import { EngineSvgFallback } from '@/components/digital-twin/EngineSvgFallback';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import {
  Play,
  Pause,
  RotateCcw,
  Download,
  History,
  Flag,
} from 'lucide-react';

interface ReplayFrame {
  index: number;
  telemetry: EngineTelemetry;
  healthOverall: number;
  healthObj: ReturnType<typeof processTelemetryFrame>['nextHealth'];
  anomalyScore: number;
  faultName: string | null;
  eventMarker?: string;
}

function buildDeterministicBenchReplay(): ReplayFrame[] {
  const frames: ReplayFrame[] = [];
  const baseMs = Date.parse('2026-09-20T08:00:00.000Z');
  let prev: EngineTelemetry | null = null;

  for (let i = 0; i < 120; i++) {
    let phase: FlightState = 'TAKEOFF';
    if (i >= 18 && i < 42) phase = 'CLIMB';
    else if (i >= 42 && i < 102) phase = 'CRUISE';
    else if (i >= 102) phase = 'DESCENT';

    const fault =
      i >= 48
        ? {
            type: 'GRADUAL_INJECTOR_DEGRADATION' as const,
            subsystem: 'Fuel Injection',
            severity: Math.min(1, (i - 48) / 36),
            startedAt: '2026-09-20T08:00:48.000Z',
            notes: 'Replay Cyl 3 injector ramp',
            affectedCylinder: 3,
          }
        : { type: 'NONE' as const, subsystem: 'none', severity: 0, startedAt: '', notes: '' };

    const telem = calculateNextTelemetry(prev, phase, undefined, fault, i, {
      seed: 404103,
      deterministicTimestamp: new Date(baseMs + i * 1000).toISOString(),
    });
    prev = telem;

    const proc = processTelemetryFrame(telem, fault);
    let eventMarker: string | undefined;
    if (i === 18) eventMarker = 'Climb Transition';
    if (i === 48) eventMarker = 'Cyl 3 Injector Ramp Start';
    if (i === 75) eventMarker = 'Anomaly Threshold Crossed';
    if (i === 102) eventMarker = 'Descent Phase';

    frames.push({
      index: i,
      telemetry: telem,
      healthOverall: proc.nextHealth.overall,
      healthObj: proc.nextHealth,
      anomalyScore: proc.nextAnomalies.score,
      faultName: proc.nextFaults[0]?.faultName ?? null,
      eventMarker,
    });
  }
  return frames;
}

function parseCsvToTelemetry(csvText: string): EngineTelemetry[] {
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.trim());
  const out: EngineTelemetry[] = [];

  for (let i = 1; i < Math.min(lines.length, 301); i++) {
    const cols = lines[i].split(',').map((c) => c.trim());
    if (cols.length !== headers.length) continue;
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = cols[idx];
    });

    const cht = Number(row.cht_avg ?? row.cht ?? 120);
    const egt = Number(row.egt_avg ?? row.egt ?? 760);
    const vib = Number(row.vibration_rms ?? row.vibration ?? 3.1);

    out.push({
      timestamp: row.timestamp || new Date(Date.parse('2026-09-20T08:00:00Z') + i * 1000).toISOString(),
      engine_id: row.engine_id || 'VITRION-TB-01',
      mission_id: row.mission_id || 'CSV-REPLAY',
      flight_state: 'CRUISE',
      rpm: Number(row.rpm ?? 4650),
      throttle: Number(row.throttle ?? 65),
      engine_load: Number(row.engine_load ?? 68),
      engine_hours: Number(row.engine_hours ?? 142.5),
      manifold_pressure: Number(row.manifold_pressure ?? 1020),
      load_estimate: Number(row.engine_load ?? 68),
      cht_1: Number(row.cht_1 ?? cht),
      cht_2: Number(row.cht_2 ?? cht),
      cht_3: Number(row.cht_3 ?? cht),
      cht_4: Number(row.cht_4 ?? cht),
      cht_avg: cht,
      egt_1: Number(row.egt_1 ?? egt),
      egt_2: Number(row.egt_2 ?? egt),
      egt_3: Number(row.egt_3 ?? egt),
      egt_4: Number(row.egt_4 ?? egt),
      egt_avg: egt,
      oil_pressure: Number(row.oil_pressure ?? 4.2),
      oil_temperature: Number(row.oil_temperature ?? 92),
      fuel_flow: Number(row.fuel_flow ?? 22.5),
      fuel_level: Number(row.fuel_level ?? 110),
      vibration_rms: vib,
      vibration_peak: Number(row.vibration_peak ?? vib * 1.4),
      injection_timing: Number(row.injection_timing ?? 24.5),
      battery_voltage: Number(row.battery_voltage ?? 28.2),
      alternator_current: Number(row.alternator_current ?? 34),
      altitude: Number(row.altitude ?? 6500),
      ambient_temperature: Number(row.ambient_temperature ?? 15),
      ambient_pressure: Number(row.ambient_pressure ?? 850),
      efficiency: Number(row.efficiency ?? 31),
      can_frame_id: '0x18FEE400',
      signal_quality: 96,
      missing_data_flag: false,
      validation_status: 'VALID',
      source_type: 'SYNTHETIC_REPLAY',
      dataset_version: 'csv-replay',
      model_version: 'v3.0-vitrion-greybox',
    });
  }
  return out;
}

export const MissionReplayPlayer: React.FC = () => {
  const state = useAppState();
  const [sourceKey, setSourceKey] = useState<string>('builtin-inj3');
  const [frames, setFrames] = useState<ReplayFrame[]>(() => buildDeterministicBenchReplay());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [loadingSource, setLoadingSource] = useState(false);

  const loadSource = async (key: string) => {
    setSourceKey(key);
    setIsPlaying(false);
    setCurrentIndex(0);

    if (key === 'builtin-inj3') {
      setFrames(buildDeterministicBenchReplay());
      return;
    }

    const uploaded = state.uploadedDatasets.find((d) => `upload:${d.name}` === key);
    if (uploaded && uploaded.rows.length > 0) {
      setFrames(
        uploaded.rows.map((telem, i) => {
          const proc = processTelemetryFrame(telem);
          return {
            index: i,
            telemetry: telem,
            healthOverall: proc.nextHealth.overall,
            healthObj: proc.nextHealth,
            anomalyScore: proc.nextAnomalies.score,
            faultName: proc.nextFaults[0]?.faultName ?? null,
          };
        })
      );
      return;
    }

    const saved = state.savedSessions.find((s) => `session:${s.id}` === key);
    if (saved && saved.frames.length > 0) {
      setFrames(
        saved.frames.map((telem, i) => {
          const proc = processTelemetryFrame(telem);
          return {
            index: i,
            telemetry: telem,
            healthOverall: proc.nextHealth.overall,
            healthObj: proc.nextHealth,
            anomalyScore: proc.nextAnomalies.score,
            faultName: proc.nextFaults[0]?.faultName ?? null,
          };
        })
      );
      return;
    }

    if (key.startsWith('csv:')) {
      setLoadingSource(true);
      try {
        const fname = key.replace('csv:', '');
        const resp = await fetch(`/api/datasets?file=${encodeURIComponent(fname)}`);
        const json = await resp.json();
        if (resp.ok && json.csv) {
          const rows = parseCsvToTelemetry(json.csv);
          if (rows.length > 0) {
            setFrames(
              rows.map((telem, i) => {
                const proc = processTelemetryFrame(telem);
                return {
                  index: i,
                  telemetry: telem,
                  healthOverall: proc.nextHealth.overall,
                  healthObj: proc.nextHealth,
                  anomalyScore: proc.nextAnomalies.score,
                  faultName: proc.nextFaults[0]?.faultName ?? null,
                };
              })
            );
          }
        }
      } finally {
        setLoadingSource(false);
      }
    }
  };

  useEffect(() => {
    if (!isPlaying || frames.length === 0) return;
    const ms = Math.max(80, Math.round(1000 / speed));
    const id = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev >= frames.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, ms);
    return () => clearInterval(id);
  }, [isPlaying, speed, frames.length]);

  const current = frames[currentIndex];
  const initialFrame = frames[0];

  const chartSeries = useMemo(
    () =>
      frames.slice(0, currentIndex + 1).map((f) => ({
        idx: f.index,
        time: f.telemetry.timestamp.slice(11, 19),
        egt3: f.telemetry.egt_3,
        egtAvg: f.telemetry.egt_avg,
        health: f.healthOverall,
      })),
    [frames, currentIndex]
  );

  const eventMarkers = useMemo(() => frames.filter((f) => Boolean(f.eventMarker)), [frames]);

  const exportRangeJson = () => {
    const slice = frames.slice(0, currentIndex + 1).map((f) => f.telemetry);
    const blob = new Blob([JSON.stringify({ source: sourceKey, frames: slice }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vitrion-replay-${sourceKey}-0-${currentIndex}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!current) {
    return (
      <div className="vitrion-card p-8 text-center text-xs font-mono text-[#536B73]">
        No replay frames loaded. Select a dataset or saved session.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Session Selector & Playback Bar */}
      <div className="vitrion-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono">
            <History className="w-4 h-4 text-[#0D9488]" />
            <span className="font-bold text-[#142F36]">ISOLATED REPLAY SESSION:</span>
            <select
              aria-label="Select replay session"
              value={sourceKey}
              onChange={(e) => loadSource(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#142F36]"
            >
              <option value="builtin-inj3">Built-in 120f Cyl 3 Injector Benchmark</option>
              <option value="csv:injector_degradation.csv">Dataset CSV: injector_degradation.csv</option>
              <option value="csv:normal_engine.csv">Dataset CSV: normal_engine.csv</option>
              <option value="csv:overheating.csv">Dataset CSV: overheating.csv</option>
              <option value="csv:vibration_fault.csv">Dataset CSV: vibration_fault.csv</option>
              {state.savedSessions
                .filter((s) => s.frames.length > 0)
                .map((s) => (
                  <option key={s.id} value={`session:${s.id}`}>
                    Saved Session: {s.name} ({s.frames.length}f)
                  </option>
                ))}
              {state.uploadedDatasets.map((d) => (
                <option key={d.name} value={`upload:${d.name}`}>
                  Imported CSV: {d.name} ({d.rows.length}f)
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            {[0.5, 1, 2, 5, 10].map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeed(sp)}
                className={`px-2 py-1 rounded border ${
                  speed === sp
                    ? 'bg-[#142F36] text-white border-[#142F36]'
                    : 'bg-[#F4F7F6] text-[#536B73] border-[#DCE5E3]'
                }`}
              >
                {sp}x
              </button>
            ))}
            <button
              type="button"
              onClick={exportRangeJson}
              className="px-3 py-1.5 rounded-lg bg-[#0D9488] text-white font-semibold flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Range</span>
            </button>
          </div>
        </div>

        {/* Timeline Scrubber & Transport */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            disabled={loadingSource}
            className="px-3.5 py-2 rounded-lg bg-[#142F36] text-white text-xs font-mono font-semibold flex items-center gap-1.5"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCurrentIndex(0);
            }}
            className="p-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#142F36]"
            aria-label="Reset replay to start"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <input
            type="range"
            min={0}
            max={Math.max(0, frames.length - 1)}
            value={currentIndex}
            onChange={(e) => {
              setIsPlaying(false);
              setCurrentIndex(parseInt(e.target.value, 10));
            }}
            className="flex-1 accent-[#0D9488]"
            aria-label="Replay timeline seek bar"
          />

          <span className="text-xs font-mono text-[#142F36] tabular-nums">
            Frame {currentIndex + 1}/{frames.length} · {current.telemetry.timestamp.slice(11, 19)} UTC
          </span>
        </div>

        {eventMarkers.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {eventMarkers.map((em) => (
              <button
                key={em.index}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentIndex(em.index);
                }}
                className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-[#EDE9FE] text-[#5B46C4] border border-[#7865DB]/30 flex items-center gap-1"
              >
                <Flag className="w-3 h-3" />
                <span>#{em.index + 1}: {em.eventMarker}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Synchronized Replay Chart + Digital Twin Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 vitrion-card p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#142F36]">
            Synchronized Historical Telemetry & Health Trajectory
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFED" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#536B73' }} minTickGap={16} />
                <YAxis yAxisId="temp" domain={[500, 920]} tick={{ fontSize: 9, fill: '#536B73' }} width={36} />
                <YAxis yAxisId="h" orientation="right" domain={[0, 100]} tick={{ fontSize: 9, fill: '#0F766E' }} width={32} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                <ReferenceLine yAxisId="temp" y={880} stroke="#DC525D" strokeDasharray="3 3" />
                <Line yAxisId="temp" type="monotone" dataKey="egt3" name="Cyl 3 EGT (°C)" stroke="#DC525D" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line yAxisId="temp" type="monotone" dataKey="egtAvg" name="EGT Avg (°C)" stroke="#E9A23B" strokeWidth={1.75} dot={false} isAnimationActive={false} />
                <Line yAxisId="h" type="monotone" dataKey="health" name="Health (%)" stroke="#0D9488" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 vitrion-card p-4 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#142F36]">
            Recorded Digital Twin State (Frame #{currentIndex + 1})
          </h2>
          <div className="h-60">
            <EngineSvgFallback
              telemetry={current.telemetry}
              health={current.healthObj}
              selectedPart={null}
              onSelectPart={() => {}}
              exploded={false}
              thermalMode
            />
          </div>
        </div>
      </div>

      {/* Before-and-After Comparison */}
      {initialFrame && (
        <div className="vitrion-card p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#142F36]">
            Before-and-After Comparison (Frame #1 vs Frame #{currentIndex + 1})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            {[
              { label: 'Composite Health', start: `${initialFrame.healthOverall}%`, now: `${current.healthOverall}%` },
              { label: 'Cyl 3 EGT', start: `${initialFrame.telemetry.egt_3}°C`, now: `${current.telemetry.egt_3}°C` },
              { label: 'Fuel Flow', start: `${initialFrame.telemetry.fuel_flow} L/h`, now: `${current.telemetry.fuel_flow} L/h` },
              { label: 'Anomaly Score', start: `${initialFrame.anomalyScore}`, now: `${current.anomalyScore}` },
            ].map((item) => (
              <div key={item.label} className="p-3 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3]">
                <div className="text-[10px] text-[#536B73] uppercase">{item.label}</div>
                <div className="mt-1 font-bold text-[#142F36]">
                  {item.start} → <span className="text-[#0F766E]">{item.now}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
