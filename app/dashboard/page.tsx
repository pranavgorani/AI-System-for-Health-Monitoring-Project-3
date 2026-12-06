'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAppState } from '@/lib/useAppState';
import {
  injectFault,
  clearFault,
  setFlightState,
  setResearchNotes,
  setWidgetVisibility,
  restoreDefaultWidgets,
  saveResearchSession,
} from '@/lib/store';
import { FlightState, ActiveFaultType } from '@/lib/types';
import { MetricCard } from '@/components/ui/MetricCard';
import { HealthRing } from '@/components/ui/HealthRing';
import { TelemetryCharts } from '@/components/charts/TelemetryCharts';
import { DigitalTwinEngine } from '@/components/digital-twin/DigitalTwinEngine';
import {
  HeartPulse,
  Hourglass,
  Brain,
  Gauge,
  Activity,
  Droplets,
  Thermometer,
  ShieldCheck,
  AlertTriangle,
  FlaskConical,
  Radio,
  Sparkles,
  SlidersHorizontal,
  RotateCcw,
  FileText,
  Bookmark,
  CheckCircle2,
} from 'lucide-react';

export default function IntelligenceDashboardPage() {
  const state = useAppState();
  const t = state.currentTelemetry;
  const h = state.health;
  const a = state.anomalies;
  const r = state.rul;
  const sensor = state.sensorReport;
  const risk = state.missionAssessment;
  const topFault = state.faults.length > 0 ? state.faults[0] : null;

  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [sessionSavedMsg, setSessionSavedMsg] = useState<string | null>(null);

  const isVisible = (id: string) =>
    state.dashboardWidgets.find((w) => w.id === id)?.visible ?? true;

  const suitabilityClass =
    risk.assessment === 'GO'
      ? 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/30'
      : risk.assessment === 'CONDITIONAL_GO'
      ? 'bg-[#FEF3C7] text-[#9A5B0B] border-[#E9A23B]/40'
      : 'bg-[#FEE2E2] text-[#B4232E] border-[#DC525D]/40';

  const handleQuickSaveSession = () => {
    const rec = saveResearchSession(
      `${state.activeFault.type === 'NONE' ? 'Nominal' : state.activeFault.type} Snapshot`,
      state.researchNotes
    );
    setSessionSavedMsg(`Saved "${rec.name}"`);
    setTimeout(() => setSessionSavedMsg(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Command Banner */}
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-xl font-bold text-[#142F36]">
                VITRION Intelligence Console
              </h1>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border uppercase ${suitabilityClass}`}>
                BENCH STATUS: {risk.assessment.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-xs font-mono text-[#536B73] mt-1">
              Unit: <strong className="text-[#142F36]">{state.engineId}</strong> · Bench:{' '}
              <strong className="text-[#142F36]">{state.uavId}</strong> · Phase:{' '}
              <strong className="text-[#0F766E]">{t.flight_state}</strong> ({t.rpm} RPM)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <div className="px-2.5 py-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#142F36] flex items-center gap-1.5">
            <Radio className={`w-3.5 h-3.5 ${state.isSimulating ? 'text-[#0D9488] animate-vitrion-pulse' : 'text-[#9A5B0B]'}`} />
            <span>{state.isSimulating ? `SYNC ${state.simulationRateHz} Hz` : 'PAUSED'}</span>
          </div>

          <button
            type="button"
            onClick={handleQuickSaveSession}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#DCE5E3] hover:border-[#0D9488] text-[#142F36] font-semibold flex items-center gap-1.5 transition"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>Save Session</span>
          </button>

          <button
            type="button"
            onClick={() => setCustomizeOpen(!customizeOpen)}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#DCE5E3] hover:border-[#7865DB] text-[#142F36] font-semibold flex items-center gap-1.5 transition"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#5B46C4]" />
            <span>Widgets</span>
          </button>

          <Link
            href="/fault-lab"
            className="px-3 py-1.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold flex items-center gap-1.5 transition"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Virtual Lab</span>
          </Link>
        </div>
      </div>

      {sessionSavedMsg && (
        <div className="p-3 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/30 text-xs font-mono text-[#0F766E] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{sessionSavedMsg} — Available in Historical Replay & Trends.</span>
        </div>
      )}

      {/* Widget Customizer Panel */}
      {customizeOpen && (
        <div className="vitrion-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-[#142F36] uppercase">
              Customize Intelligence Console Widgets
            </span>
            <button
              type="button"
              onClick={restoreDefaultWidgets}
              className="text-xs font-mono text-[#0F766E] hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Default Layout</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {state.dashboardWidgets.map((w) => (
              <label
                key={w.id}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={w.visible}
                  onChange={(e) => setWidgetVisibility(w.id, e.target.checked)}
                  className="accent-[#0D9488]"
                />
                <span className="text-[#142F36] font-medium">{w.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Active Anomaly / Nominal Banner */}
      {topFault ? (
        <div className="vitrion-card p-4 border-[#DC525D]/45 bg-[#FFF7F7] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#B4232E] shrink-0 mt-0.5" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-sm font-display text-[#142F36]">
                  Active Synthetic Diagnosis: {topFault.faultName}
                </strong>
                <span className="px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#B4232E] font-mono font-bold text-[10px]">
                  Model Score: {topFault.probability}%
                </span>
              </div>
              <p className="text-xs text-[#536B73] mt-1">{topFault.explanation}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearFault}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-white border border-[#DCE5E3] text-[#142F36] hover:border-[#0D9488]"
            >
              Clear Fault
            </button>
            <Link
              href="/diagnostics"
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#DC525D] hover:bg-[#B4232E] text-white transition"
            >
              Inspect XAI Evidence →
            </Link>
          </div>
        </div>
      ) : (
        <div className="vitrion-card p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-2 text-[#0F766E]">
            <CheckCircle2 className="w-4 h-4" />
            <span>
              Nominal synthetic profile active · Physics confidence: {state.physicsOutput.modelConfidence}% ({state.physicsOutput.validityRegion})
            </span>
          </div>
          <span className="text-[#536B73]">Buffer: {state.telemetryHistory.length}/180 frames</span>
        </div>
      )}

      {/* Widget 1: KPI Cards */}
      {isVisible('kpi-cards') && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <MetricCard
            title="Engine Health"
            value={`${h.overall}%`}
            subtext={h.status}
            icon={HeartPulse}
            status={h.overall >= 90 ? 'healthy' : h.overall >= 75 ? 'warning' : 'critical'}
          />
          <MetricCard
            title="Est. RUL"
            value={r.estimatedHours}
            unit="hrs"
            subtext={`[${r.confidenceInterval[0]}–${r.confidenceInterval[1]}h]`}
            icon={Hourglass}
            status={r.estimatedHours > 80 ? 'healthy' : r.estimatedHours > 40 ? 'warning' : 'critical'}
          />
          <MetricCard
            title="Anomaly"
            value={a.score}
            subtext={a.classification}
            icon={Brain}
            status={a.score < 0.4 ? 'healthy' : a.score < 0.65 ? 'warning' : 'critical'}
          />
          <MetricCard
            title="Sensor Qual"
            value={`${sensor.overallSensorConfidence}%`}
            subtext={`${sensor.validChannelCount}/16 healthy`}
            icon={Activity}
            status={sensor.overallSensorConfidence >= 85 ? 'healthy' : 'warning'}
          />
          <MetricCard
            title="Efficiency"
            value={`${t.efficiency}%`}
            subtext="Thermal-to-Work"
            icon={Gauge}
            status={t.efficiency > 28 ? 'healthy' : 'warning'}
          />
          <MetricCard
            title="Vibration"
            value={`${h.crankshaft}%`}
            subtext={`${t.vibration_rms} mm/s`}
            icon={Activity}
            status={h.crankshaft >= 85 ? 'healthy' : h.crankshaft >= 60 ? 'warning' : 'critical'}
          />
          <MetricCard
            title="Lubrication"
            value={`${h.lubrication}%`}
            subtext={`${t.oil_pressure} bar`}
            icon={Droplets}
            status={h.lubrication >= 85 ? 'healthy' : h.lubrication >= 60 ? 'warning' : 'critical'}
          />
          <MetricCard
            title="Thermal"
            value={`${h.cooling}%`}
            subtext={`CHT ${t.cht_avg}°C`}
            icon={Thermometer}
            status={h.cooling >= 85 ? 'healthy' : h.cooling >= 60 ? 'warning' : 'critical'}
          />
        </div>
      )}

      {/* Widget 2: Engine Health + Interactive 3D Digital Twin Preview */}
      {isVisible('health-overview') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 vitrion-card p-5 flex flex-col items-center justify-between">
            <HealthRing
              score={h.overall}
              size={156}
              label="SYNCHRONIZED HEALTH"
              sublabel={`${h.status} · ${h.confidence}% Sensor Confidence`}
            />
            <div className="mt-4 w-full grid grid-cols-2 gap-2.5 text-center text-xs font-mono border-t border-[#DCE5E3] pt-3">
              <div className="p-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]">
                <span className="text-[10px] text-[#536B73] block uppercase">Bench Hours</span>
                <strong className="text-[#142F36]">{t.engine_hours} hrs</strong>
              </div>
              <div className="p-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]">
                <span className="text-[10px] text-[#536B73] block uppercase">Fuel Reserve</span>
                <strong className="text-[#0F766E]">{t.fuel_level} L</strong>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 vitrion-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#142F36]">
                Synchronized 3D Digital Twin Preview
              </h2>
              <Link href="/digital-twin" className="text-xs font-mono font-semibold text-[#0F766E] hover:underline">
                Open Full 3D Studio →
              </Link>
            </div>
            <DigitalTwinEngine health={h} telemetry={t} compact />
          </div>
        </div>
      )}

      {/* Widget 3: Subsystem Matrix */}
      {isVisible('subsystems') && (
        <div className="vitrion-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#142F36]">
              Subsystem Health Breakdown
            </h2>
            <Link href="/health" className="text-xs font-mono font-semibold text-[#0F766E] hover:underline">
              Explore All Subsystems →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            {[
              { name: 'Combustion Chamber', score: h.combustion, val: `${t.egt_avg}°C EGT` },
              { name: 'Lubrication Line', score: h.lubrication, val: `${t.oil_pressure} bar` },
              { name: 'Thermal Cooling', score: h.cooling, val: `${t.cht_avg}°C CHT` },
              { name: 'Fuel Injection', score: h.fuel_system, val: `${t.fuel_flow} L/h` },
              { name: 'Crankshaft', score: h.crankshaft, val: `${t.vibration_rms} mm/s` },
              { name: 'Turbo & Exhaust', score: h.exhaust, val: `${t.manifold_pressure} hPa` },
              { name: 'Electrical Bus', score: h.electrical, val: `${t.battery_voltage} V` },
              { name: 'Sensors / CAN', score: h.sensors, val: `${sensor.overallSensorConfidence}% Conf` },
            ].map((sub) => {
              const badge =
                sub.score >= 90
                  ? 'bg-[#DDF5EC] text-[#0F766E]'
                  : sub.score >= 75
                  ? 'bg-[#FEF3C7] text-[#9A5B0B]'
                  : 'bg-[#FEE2E2] text-[#B4232E]';
              return (
                <div key={sub.name} className="p-3 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3] space-y-1">
                  <div className="text-[10px] text-[#536B73] truncate">{sub.name}</div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold text-[#142F36]">{sub.val}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${badge}`}>
                      {sub.score}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Widget 4: Live Telemetry Charts */}
      {isVisible('telemetry-charts') && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#142F36]">
              Live Synthetic Telemetry Channels
            </h2>
            <Link href="/telemetry" className="text-xs font-mono font-semibold text-[#0F766E] hover:underline">
              Open 26-Channel Pulse Intelligence →
            </Link>
          </div>
          <TelemetryCharts history={state.telemetryHistory} />
        </div>
      )}

      {/* Widget 5 & 6: AI Insight Summary + Research Scenario & Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {isVisible('ai-insights') && (
          <div className="vitrion-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#5B46C4]" />
                <h2 className="font-display text-sm font-bold text-[#142F36]">
                  VITRION Neural & Anomaly Summary
                </h2>
              </div>
              <Link href="/neural" className="text-xs font-mono font-semibold text-[#5B46C4] hover:underline">
                Ask VITRION Neural →
              </Link>
            </div>
            <p className="text-xs text-[#536B73] leading-relaxed bg-[#F4F7F6] p-3.5 rounded-xl border border-[#DCE5E3]">
              {a.explanation}
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-lg bg-[#EDE9FE]/50 border border-[#7865DB]/25">
                <span className="text-[10px] text-[#5B46C4] block">PERSISTENCE FILTER</span>
                <strong className="text-[#142F36]">N = 3 frames · {a.persistenceDurationSec}s</strong>
              </div>
              <div className="p-3 rounded-lg bg-[#DDF5EC]/70 border border-[#0D9488]/25">
                <span className="text-[10px] text-[#0F766E] block">MODEL VERSION</span>
                <strong className="text-[#142F36]">{t.model_version}</strong>
              </div>
            </div>
          </div>
        )}

        {isVisible('research-notes') && (
          <div className="vitrion-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#142F36]">
                Bench Scenario Selector & Research Notes
              </h2>
              <span className="text-[10px] font-mono text-[#536B73]">Auto-saved locally</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <label className="space-y-1">
                <span className="text-[10px] text-[#536B73]">FLIGHT / LOAD PROFILE</span>
                <select
                  value={state.flightState}
                  onChange={(e) => setFlightState(e.target.value as FlightState)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#142F36]"
                >
                  {['IDLE', 'TAXI', 'TAKEOFF', 'CLIMB', 'CRUISE', 'HIGH_LOAD', 'DESCENT'].map((fs) => (
                    <option key={fs} value={fs}>{fs}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[10px] text-[#536B73]">SYNTHETIC SCENARIO</span>
                <select
                  value={state.activeFault.type}
                  onChange={(e) => {
                    const val = e.target.value as ActiveFaultType;
                    if (val === 'NONE') clearFault();
                    else injectFault(val, `Console scenario: ${val}`, 0.85, 25);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-[#142F36]"
                >
                  <option value="NONE">Nominal Baseline</option>
                  <option value="GRADUAL_INJECTOR_DEGRADATION">Cyl 3 Injector Degradation</option>
                  <option value="OVERHEATING">Thermal Overheating</option>
                  <option value="LUBRICATION_ISSUE">Lubrication Pressure Drop</option>
                  <option value="ABNORMAL_VIBRATION">Abnormal Vibration</option>
                  <option value="SENSOR_DRIFT">Thermocouple Drift</option>
                </select>
              </label>
            </div>

            <textarea
              rows={3}
              value={state.researchNotes}
              onChange={(e) => setResearchNotes(e.target.value)}
              placeholder="Record research observations for exported reports..."
              className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#142F36] focus:outline-none focus:border-[#0D9488]"
            />
          </div>
        )}
      </div>

      {/* Widget 7: Recent Events, Saved Sessions & Reports */}
      {isVisible('events-reports') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="vitrion-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#142F36]">
                Recent Simulation Events
              </h2>
              <Link href="/alerts" className="text-xs font-mono font-semibold text-[#0F766E] hover:underline">
                Alerts Center →
              </Link>
            </div>
            <div className="space-y-2">
              {state.alerts.slice(0, 4).map((al) => (
                <div key={al.id} className="p-2.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-medium text-[#142F36] truncate">{al.description}</div>
                    <div className="text-[10px] font-mono text-[#536B73]">{al.subsystem} · {al.timestamp.slice(11, 19)} UTC</div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white border border-[#DCE5E3] text-[#142F36]">
                    {al.severity}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="vitrion-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#142F36]">
                Recorded Sessions & Exportable Reports
              </h2>
              <Link href="/reports" className="text-xs font-mono font-semibold text-[#0F766E] hover:underline flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                <span>Generate Report →</span>
              </Link>
            </div>
            <div className="space-y-2">
              {state.savedSessions.slice(0, 3).map((ses) => (
                <div key={ses.id} className="p-2.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-medium text-[#142F36] truncate">{ses.name}</div>
                    <div className="text-[10px] font-mono text-[#536B73]">
                      Seed {ses.seed} · Health {ses.summary.avgHealth}% · Max EGT {ses.summary.maxEgt}°C
                    </div>
                  </div>
                  <Link href="/historical-trends" className="text-[11px] font-mono text-[#0F766E] hover:underline shrink-0">
                    Compare
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
