'use client';

import React, { useState, useEffect } from 'react';
import { useAppState } from '@/lib/useAppState';
import { setResearchNotes } from '@/lib/store';
import { TelemetryCharts } from '@/components/charts/TelemetryCharts';
import { VitrionLogo } from '@/components/ui/VitrionLogo';
import {
  FileText,
  Printer,
  Download,
  FileCode2,
  ShieldAlert,
  FileSpreadsheet,
} from 'lucide-react';

export default function ResearchReportGeneratorPage() {
  const state = useAppState();
  const [generatedAt, setGeneratedAt] = useState('2026-09-20 08:00:00 UTC');
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeResiduals, setIncludeResiduals] = useState(true);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setGeneratedAt(new Date().toUTCString());
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const t = state.currentTelemetry;
  const h = state.health;
  const a = state.anomalies;
  const r = state.rul;
  const sensor = state.sensorReport;

  const complianceRows = [
    { label: 'Crankshaft Speed', val: `${t.rpm} RPM`, limit: '≤ 5800 RPM', ok: t.rpm <= 5800 },
    { label: 'Average CHT', val: `${t.cht_avg} °C`, limit: '≤ 150 °C', ok: t.cht_avg <= 150 },
    { label: 'Peak Cylinder EGT', val: `${Math.max(t.egt_1, t.egt_2, t.egt_3, t.egt_4)} °C`, limit: '≤ 880 °C', ok: Math.max(t.egt_1, t.egt_2, t.egt_3, t.egt_4) <= 880 },
    { label: 'Oil Pressure', val: `${t.oil_pressure} bar`, limit: '≥ 2.0 bar (running)', ok: t.rpm < 1200 || t.oil_pressure >= 2.0 },
    { label: 'Vibration RMS', val: `${t.vibration_rms} mm/s`, limit: '≤ 4.5 mm/s', ok: t.vibration_rms <= 4.5 },
    { label: 'Fuel Flow Rate', val: `${t.fuel_flow} L/h`, limit: '≤ 34.0 L/h', ok: t.fuel_flow <= 34.0 },
  ];

  const triggerDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportCsv = () => {
    const lines = [
      'Section,Metric,Value,Notes',
      `Identity,Project,VITRION AI (VITRION 3.0),Research Demonstrator`,
      `Identity,Unit,${state.engineId},${state.uavId}`,
      `Source,Type,${t.source_type},${t.dataset_version}`,
      `Health,Composite Score,${h.overall}%,Status: ${h.status}`,
      `Sensor Quality,Overall Confidence,${sensor.overallSensorConfidence}%,Valid ${sensor.validChannelCount}/16`,
      `Anomaly,Hybrid Score,${a.score},${a.classification}`,
      `Prognostics,Estimated RUL,${r.estimatedHours} hrs,Interval [${r.confidenceInterval[0]} - ${r.confidenceInterval[1]}]`,
      ...complianceRows.map((c) => `Compliance,${c.label},${c.val},${c.ok ? 'WITHIN BENCH LIMIT' : 'EXCEEDS LIMIT'}`),
      `Disclaimer,Research Notice,Synthetic Data Only,Not certified avionics or operational clearance`,
    ];
    triggerDownload(lines.join('\n'), `vitrion-report-${state.engineId}.csv`, 'text/csv;charset=utf-8;');
  };

  const exportJson = () => {
    const payload = {
      project: 'VITRION AI — VITRION 3.0',
      tagline: 'Beyond Monitoring. Into Intelligence.',
      generatedAt,
      session: { engineId: state.engineId, benchId: state.uavId, missionId: state.missionId, flightState: state.flightState },
      dataSource: { sourceType: t.source_type, datasetVersion: t.dataset_version, modelVersion: t.model_version },
      telemetrySnapshot: t,
      health: h,
      sensorQuality: sensor,
      anomalies: a,
      faults: state.faults,
      rul: r,
      residuals: includeResiduals ? state.physicsOutput.residuals : undefined,
      userNotes: state.researchNotes,
      disclaimer:
        'MANDATORY RESEARCH DISCLAIMER: VITRION AI uses synthetic telemetry and civilian test-bench demonstrations. Not certified avionics or an operational safety decision system.',
    };
    triggerDownload(JSON.stringify(payload, null, 2), `vitrion-report-${state.engineId}.json`, 'application/json');
  };

  const exportHtml = () => {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>VITRION AI Research Report — ${state.engineId}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #142F36; background: #F4F7F6; padding: 32px; max-width: 960px; margin: 0 auto; }
  .card { background: #FFFFFF; border: 1px solid #DCE5E3; border-radius: 12px; padding: 20px; margin-bottom: 18px; }
  h1, h2 { margin-top: 0; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { border-bottom: 1px solid #DCE5E3; padding: 8px; text-align: left; }
  .warn { background: #FEF3C7; border-color: #E9A23B; color: #9A5B0B; padding: 14px; border-radius: 10px; font-size: 13px; }
</style>
</head>
<body>
  <div class="card">
    <h1>VITRION AI · VITRION 3.0 Research Report</h1>
    <p><strong>Generated:</strong> ${generatedAt} · <strong>Unit:</strong> ${state.engineId} · <strong>Data Source:</strong> ${t.source_type} (${t.dataset_version})</p>
  </div>
  <div class="warn card">
    <strong>RESEARCH DEMONSTRATOR DISCLAIMER:</strong> This report was generated from synthetic test-bench telemetry. It is not certified avionics, flight control, or an operational maintenance release.
  </div>
  <div class="card">
    <h2>Summary Metrics</h2>
    <p>Health: <strong>${h.overall}% (${h.status})</strong> · Anomaly: <strong>${a.score} (${a.classification})</strong> · Sensor Confidence: <strong>${sensor.overallSensorConfidence}%</strong> · RUL: <strong>${r.estimatedHours} hrs [${r.confidenceInterval[0]}–${r.confidenceInterval[1]} hrs]</strong></p>
  </div>
  <div class="card">
    <h2>Envelope Checks</h2>
    <table>
      <thead><tr><th>Parameter</th><th>Observed</th><th>Benchmark Limit</th><th>Status</th></tr></thead>
      <tbody>
        ${complianceRows.map((c) => `<tr><td>${c.label}</td><td>${c.val}</td><td>${c.limit}</td><td>${c.ok ? 'PASS' : 'EXCEEDED'}</td></tr>`).join('')}
      </tbody>
    </table>
  </div>
  <div class="card">
    <h2>User Research Notes</h2>
    <p>${state.researchNotes.replace(/</g, '&lt;')}</p>
  </div>
</body>
</html>`;
    triggerDownload(html, `vitrion-report-${state.engineId}.html`, 'text/html;charset=utf-8;');
  };

  return (
    <div className="space-y-6">
      {/* Actions Bar */}
      <div className="no-print vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              AI Research Report Generator
            </h1>
            <p className="text-xs text-[#536B73]">
              Academic-grade synthetic session report exportable to PDF, CSV, JSON, and Printable HTML.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>PDF / Print</span>
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="px-3 py-2 rounded-lg bg-white border border-[#DCE5E3] hover:border-[#0D9488] text-[#142F36] font-semibold flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="px-3 py-2 rounded-lg bg-white border border-[#DCE5E3] hover:border-[#7865DB] text-[#142F36] font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#5B46C4]" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={exportHtml}
            className="px-3 py-2 rounded-lg bg-[#142F36] text-white font-semibold flex items-center gap-1.5"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>HTML</span>
          </button>
        </div>
      </div>

      {/* Section Toggles */}
      <div className="no-print vitrion-card p-4 flex flex-wrap items-center gap-6 text-xs">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={includeCharts} onChange={(e) => setIncludeCharts(e.target.checked)} className="accent-[#0D9488]" />
          <span>Include Telemetry Trend Charts</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={includeResiduals} onChange={(e) => setIncludeResiduals(e.target.checked)} className="accent-[#0D9488]" />
          <span>Include Grey-Box Physics Residuals</span>
        </label>
      </div>

      {/* Printable Report Sheet */}
      <div className="vitrion-card p-6 sm:p-8 space-y-6 bg-white">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCE5E3] pb-5">
          <div className="flex items-center gap-3">
            <VitrionLogo size={42} />
            <div>
              <div className="font-display text-2xl font-bold text-[#142F36]">VITRION AI</div>
              <div className="text-xs font-mono text-[#536B73]">
                VITRION 3.0 · Beyond Monitoring. Into Intelligence.
              </div>
            </div>
          </div>
          <div className="text-right text-xs font-mono text-[#536B73] space-y-0.5">
            <div><strong className="text-[#142F36]">Unit:</strong> {state.engineId} ({state.uavId})</div>
            <div><strong className="text-[#142F36]">Source:</strong> {t.source_type} ({t.dataset_version})</div>
            <div><strong className="text-[#142F36]">Generated:</strong> {generatedAt}</div>
          </div>
        </div>

        {/* Mandatory Disclaimer */}
        <div className="p-4 rounded-xl bg-[#FEF3C7]/70 border border-[#E9A23B]/50 text-xs text-[#9A5B0B] flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>RESEARCH DEMONSTRATOR DISCLAIMER:</strong> All metrics, charts, and forecasts in this report are computed from synthetic test-bench telemetry ({t.model_version}). Not certified avionics, flight control, or an operational safety decision.
          </div>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3.5 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3]">
            <div className="text-[10px] text-[#536B73]">ENGINE HEALTH</div>
            <div className="text-xl font-bold text-[#0F766E] mt-1">{h.overall}% ({h.status})</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3]">
            <div className="text-[10px] text-[#536B73]">ANOMALY SCORE</div>
            <div className="text-xl font-bold text-[#5B46C4] mt-1">{a.score} ({a.classification})</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3]">
            <div className="text-[10px] text-[#536B73]">SENSOR QUALITY</div>
            <div className="text-xl font-bold text-[#142F36] mt-1">{sensor.overallSensorConfidence}%</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3]">
            <div className="text-[10px] text-[#536B73]">BENCHMARK RUL</div>
            <div className="text-xl font-bold text-[#142F36] mt-1">{r.estimatedHours} hrs</div>
            <div className="text-[10px] text-[#536B73]">80% CI [{r.confidenceInterval[0]}–{r.confidenceInterval[1]}h]</div>
          </div>
        </div>

        {/* Dynamic Parameter Compliance */}
        <div className="space-y-2">
          <h2 className="font-display text-sm font-bold text-[#142F36]">
            Recorded Parameter & Envelope Observations
          </h2>
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#F4F7F6] text-[#536B73] border-b border-[#DCE5E3] text-[10px] uppercase">
              <tr>
                <th className="py-2 px-3">Parameter</th>
                <th className="py-2 px-3">Recorded Value</th>
                <th className="py-2 px-3">Benchmark Threshold</th>
                <th className="py-2 px-3 text-right">Evaluation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE5E3]/70">
              {complianceRows.map((row) => (
                <tr key={row.label}>
                  <td className="py-2 px-3 font-semibold text-[#142F36]">{row.label}</td>
                  <td className="py-2 px-3">{row.val}</td>
                  <td className="py-2 px-3 text-[#536B73]">{row.limit}</td>
                  <td className={`py-2 px-3 text-right font-bold ${row.ok ? 'text-[#0F766E]' : 'text-[#B4232E]'}`}>
                    {row.ok ? 'WITHIN LIMITS' : 'EXCEEDED'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {includeCharts && state.telemetryHistory.length > 1 && (
          <div className="space-y-2">
            <h2 className="font-display text-sm font-bold text-[#142F36]">Selected Telemetry Charts</h2>
            <TelemetryCharts history={state.telemetryHistory} maxPoints={40} />
          </div>
        )}

        {includeResiduals && (
          <div className="space-y-2">
            <h2 className="font-display text-sm font-bold text-[#142F36]">
              Uncertainty & Limitations Summary
            </h2>
            <p className="text-xs text-[#536B73] leading-relaxed">
              Model validity: <strong>{state.physicsOutput.validityRegion}</strong> ({state.physicsOutput.modelConfidence}% model confidence). {r.statusDisclaimer}
            </p>
          </div>
        )}

        {/* User Notes */}
        <div className="space-y-1.5">
          <label className="font-display text-sm font-bold text-[#142F36] block">
            Researcher Notes
          </label>
          <textarea
            rows={3}
            value={state.researchNotes}
            onChange={(e) => setResearchNotes(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#142F36]"
          />
        </div>
      </div>
    </div>
  );
}
