'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { z } from 'zod';
import { useAppState } from '@/lib/useAppState';
import { addUploadedDataset } from '@/lib/store';
import { EngineTelemetry } from '@/lib/types';
import { Database, Upload, Download, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

const CsvRowSchema = z.object({
  timestamp: z.string().min(1),
  rpm: z.coerce.number().min(0).max(7000),
  oil_pressure: z.coerce.number().min(0).max(12),
  oil_temperature: z.coerce.number().min(-50).max(200),
  fuel_flow: z.coerce.number().min(0).max(100),
  battery_voltage: z.coerce.number().min(0).max(40),
});

interface CatalogItem {
  name: string;
  sizeBytes: number;
  rowCount: number;
  columns: string[];
  url: string;
}

export default function DataManagementPage() {
  const state = useAppState();
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [previewRows, setPreviewRows] = useState<Record<string, string>[]>([]);

  useEffect(() => {
    fetch('/api/datasets')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((json) => {
        setCatalog(json.datasets ?? []);
        setTotalRows(json.totalRows ?? 0);
      })
      .catch(() => {
        setCatalog([]);
      });
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    setUploadSuccess(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '');
        const lines = text.trim().split(/\r?\n/);
        if (lines.length < 2) {
          setUploadError('CSV must include a header row and at least 1 data row.');
          return;
        }
        const headers = lines[0].split(',').map((h) => h.trim());
        const requiredBase = ['timestamp', 'rpm', 'oil_pressure', 'fuel_flow'];
        const missing = requiredBase.filter((req) => !headers.includes(req));
        if (missing.length > 0) {
          setUploadError(`Missing required columns: ${missing.join(', ')}`);
          return;
        }

        const parsedRows: EngineTelemetry[] = [];
        const previews: Record<string, string>[] = [];

        for (let i = 1; i < Math.min(lines.length, 601); i++) {
          const vals = lines[i].split(',').map((v) => v.trim());
          if (vals.length !== headers.length) {
            setUploadError(`Row ${i + 1} column count mismatch (${vals.length} vs ${headers.length}).`);
            return;
          }
          const rawObj: Record<string, string> = {};
          headers.forEach((h, idx) => {
            rawObj[h] = vals[idx];
          });

          const check = CsvRowSchema.safeParse(rawObj);
          if (!check.success) {
            setUploadError(`Schema validation failed on row ${i + 1}: ${check.error.issues[0]?.message}`);
            return;
          }

          if (previews.length < 5) previews.push(rawObj);

          const cht = Number(rawObj.cht_avg ?? rawObj.cht ?? 120);
          const egt = Number(rawObj.egt_avg ?? rawObj.egt ?? 760);
          const vib = Number(rawObj.vibration_rms ?? rawObj.vibration ?? 3.1);

          parsedRows.push({
            timestamp: check.data.timestamp,
            engine_id: rawObj.engine_id || 'VITRION-TB-01',
            mission_id: rawObj.mission_id || file.name.replace('.csv', ''),
            flight_state: 'CRUISE',
            rpm: check.data.rpm,
            throttle: Number(rawObj.throttle ?? 65),
            engine_load: Number(rawObj.engine_load ?? 68),
            engine_hours: Number(rawObj.engine_hours ?? 142.5),
            manifold_pressure: Number(rawObj.manifold_pressure ?? 1020),
            load_estimate: Number(rawObj.engine_load ?? 68),
            cht_1: Number(rawObj.cht_1 ?? cht),
            cht_2: Number(rawObj.cht_2 ?? cht),
            cht_3: Number(rawObj.cht_3 ?? cht),
            cht_4: Number(rawObj.cht_4 ?? cht),
            cht_avg: cht,
            egt_1: Number(rawObj.egt_1 ?? egt),
            egt_2: Number(rawObj.egt_2 ?? egt),
            egt_3: Number(rawObj.egt_3 ?? egt),
            egt_4: Number(rawObj.egt_4 ?? egt),
            egt_avg: egt,
            oil_pressure: check.data.oil_pressure,
            oil_temperature: check.data.oil_temperature,
            fuel_flow: check.data.fuel_flow,
            fuel_level: Number(rawObj.fuel_level ?? 110),
            vibration_rms: vib,
            vibration_peak: Number(rawObj.vibration_peak ?? vib * 1.4),
            injection_timing: Number(rawObj.injection_timing ?? 24.5),
            battery_voltage: check.data.battery_voltage,
            alternator_current: Number(rawObj.alternator_current ?? 35),
            altitude: Number(rawObj.altitude ?? 6500),
            ambient_temperature: Number(rawObj.ambient_temperature ?? 15),
            ambient_pressure: Number(rawObj.ambient_pressure ?? 850),
            efficiency: Number(rawObj.efficiency ?? 31),
            can_frame_id: '0x18FEE400',
            signal_quality: 96,
            missing_data_flag: false,
            validation_status: 'VALID',
            source_type: 'SYNTHETIC_REPLAY',
            dataset_version: 'imported-csv',
            model_version: 'v3.0-vitrion-greybox',
          });
        }

        addUploadedDataset(file.name, parsedRows);
        setPreviewRows(previews);
        setUploadSuccess(`Validated & imported ${parsedRows.length} rows from "${file.name}" into Historical Replay.`);
      } catch {
        setUploadError('Unable to parse CSV file.');
      }
    };
    reader.readAsText(file);
  };

  const downloadSample = () => {
    const csv = [
      'timestamp,engine_id,mission_id,rpm,cht,egt,oil_pressure,oil_temperature,fuel_flow,vibration,battery_voltage,alternator_current,injection_timing,throttle,altitude,ambient_temperature,ambient_pressure,engine_load',
      '2026-09-20T08:00:00Z,VITRION-TB-01,BENCH-SAMPLE,4650,127.0,762.0,4.15,95.5,22.5,3.20,28.2,36.2,25.0,65,6700,8.7,790,68.0',
      '2026-09-20T08:00:01Z,VITRION-TB-01,BENCH-SAMPLE,4658,127.4,764.1,4.14,95.8,22.6,3.22,28.2,36.1,25.0,65,6700,8.7,790,68.0',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vitrion-sample-telemetry.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              Data Management & Schema-Validated Import
            </h1>
            <p className="text-xs text-[#536B73]">
              Inspect bundled synthetic datasets ({catalog.length} files, {totalRows} rows) or import validated CSV logs directly into Time Machine Replay.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={downloadSample}
          className="px-3.5 py-2 rounded-lg text-xs font-mono font-semibold bg-[#142F36] hover:bg-[#0F766E] text-white flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download Sample CSV</span>
        </button>
      </div>

      {/* Upload Box */}
      <div className="vitrion-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-sm font-bold text-[#142F36]">
              Import Telemetry CSV (Zod Schema Validated)
            </h2>
            <p className="text-xs text-[#536B73]">
              Accepts standard 18-column synthetic CSVs (`public/data/*.csv`) or 26-column VITRION telemetry exports.
            </p>
          </div>
          <label className="px-4 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-2">
            <Upload className="w-4 h-4" />
            <span>Select CSV File</span>
            <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        {uploadError && (
          <div className="p-3 rounded-lg bg-[#FEE2E2] border border-[#DC525D]/40 text-xs font-mono text-[#B4232E] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {uploadSuccess && (
          <div className="p-3 rounded-lg bg-[#DDF5EC] border border-[#0D9488]/30 text-xs font-mono text-[#0F766E] flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {uploadSuccess}
            </span>
            <Link href="/mission-replay" className="underline font-bold flex items-center gap-1">
              <span>Open in Time Machine</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {previewRows.length > 0 && (
          <div className="overflow-x-auto text-[11px] font-mono">
            <table className="w-full text-left border border-[#DCE5E3]">
              <thead className="bg-[#F4F7F6] text-[#536B73]">
                <tr>
                  {Object.keys(previewRows[0]).slice(0, 8).map((k) => (
                    <th key={k} className="py-1.5 px-2.5 border-b border-[#DCE5E3]">{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, idx) => (
                  <tr key={idx} className="border-b border-[#DCE5E3]/60">
                    {Object.values(row).slice(0, 8).map((v, j) => (
                      <td key={j} className="py-1.5 px-2.5">{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bundled Datasets Catalog */}
      <div className="vitrion-card p-5 space-y-3">
        <h2 className="font-display text-sm font-bold text-[#142F36]">
          Bundled Synthetic Datasets (`public/data/`)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {catalog.map((item) => (
            <div key={item.name} className="p-3.5 rounded-xl bg-[#F4F7F6] border border-[#DCE5E3] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-[#142F36]">{item.name}</span>
                <span className="text-[10px] font-mono text-[#0F766E]">{item.rowCount} rows</span>
              </div>
              <div className="text-[10px] font-mono text-[#536B73]">
                {(item.sizeBytes / 1024).toFixed(1)} KB · {item.columns.length} columns
              </div>
              <a
                href={item.url}
                download
                className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[#0F766E] hover:underline"
              >
                <Download className="w-3 h-3" />
                <span>Download CSV</span>
              </a>
            </div>
          ))}
        </div>

        {state.uploadedDatasets.length > 0 && (
          <div className="pt-3 border-t border-[#DCE5E3] text-xs font-mono text-[#536B73]">
            Session-Imported Datasets: {state.uploadedDatasets.map((d) => `${d.name} (${d.rows.length} rows)`).join(', ')}
          </div>
        )}
      </div>
    </div>
  );
}
