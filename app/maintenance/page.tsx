'use client';

import React, { useState, useMemo } from 'react';
import { useAppState } from '@/lib/useAppState';
import {
  addMaintenanceRecord,
  updateMaintenanceRecordStatus,
  updateAdvisoryStatus,
} from '@/lib/store';
import { MaintenanceRecord } from '@/lib/types';
import {
  Wrench,
  Plus,
  Search,
  Download,
  Paperclip,
  UserCheck,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';

export default function DigitalMaintenanceWorkspacePage() {
  const state = useAppState();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [title, setTitle] = useState('');
  const [component, setComponent] = useState('');
  const [subsystem, setSubsystem] = useState('Combustion & Ignition');
  const [priority, setPriority] = useState<MaintenanceRecord['priority']>('MEDIUM');
  const [inspector, setInspector] = useState('Research Operator');
  const [notes, setNotes] = useState('');
  const [attachmentName, setAttachmentName] = useState('');

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.maintenanceRecords.filter((r) => {
      const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
      const matchSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.component.toLowerCase().includes(q) ||
        r.notes.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [state.maintenanceRecords, search, statusFilter]);

  const handleCreateRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !component.trim()) return;
    addMaintenanceRecord({
      title: title.trim(),
      component: component.trim(),
      subsystem,
      status: 'OPEN',
      priority,
      origin: 'MANUAL_ENTRY',
      inspector: inspector.trim() || 'Research Operator',
      notes: notes.trim() || 'Manual bench inspection entry.',
      attachments: attachmentName.trim()
        ? [
            {
              name: attachmentName.trim(),
              sizeLabel: 'Metadata Attached',
              addedAt: new Date().toISOString(),
            },
          ]
        : [],
    });
    setTitle('');
    setComponent('');
    setNotes('');
    setAttachmentName('');
  };

  const exportRecordsJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      disclaimer:
        'Research inspection records only. Synthetic model summaries do not constitute real-world maintenance directives.',
      manualAndRecordedTasks: state.maintenanceRecords,
      automatedModelSummaries: state.maintenanceAdvisories,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vitrion-maintenance-records-${state.engineId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              Digital Maintenance Workspace
            </h1>
            <p className="text-xs text-[#536B73]">
              Manage manual bench inspection records separately from model-generated synthetic summaries.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={exportRecordsJson}
          className="px-3.5 py-2 rounded-lg text-xs font-mono font-semibold bg-[#142F36] hover:bg-[#0F766E] text-white flex items-center gap-1.5 transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Records JSON</span>
        </button>
      </div>

      <div className="vitrion-card p-3.5 border-[#E9A23B]/45 bg-[#FFFDF8] text-xs font-mono text-[#9A5B0B] flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        <span>
          GOVERNANCE BOUNDARY: VITRION AI never issues autonomous real-world maintenance directives. Model summaries are clearly badged separately from human-entered inspection logs.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Create Manual Inspection Task */}
        <form onSubmit={handleCreateRecord} className="lg:col-span-4 vitrion-card p-5 space-y-3 h-fit">
          <div className="flex items-center gap-2 font-display font-bold text-sm text-[#142F36]">
            <Plus className="w-4 h-4 text-[#0D9488]" />
            <span>New Manual Inspection Record</span>
          </div>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title (e.g. Check Cyl 3 EGT harness)..."
            className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#142F36]"
          />

          <input
            type="text"
            required
            value={component}
            onChange={(e) => setComponent(e.target.value)}
            placeholder="Component (e.g. Fuel Injector #3)..."
            className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#142F36]"
          />

          <div className="grid grid-cols-2 gap-2">
            <select
              value={subsystem}
              onChange={(e) => setSubsystem(e.target.value)}
              className="px-2.5 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#142F36]"
            >
              <option>Combustion & Ignition</option>
              <option>Fuel Injection</option>
              <option>Lubrication</option>
              <option>Thermal Cooling</option>
              <option>Sensors & Instrumentation</option>
              <option>Crankshaft & Bearings</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as MaintenanceRecord['priority'])}
              className="px-2.5 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#142F36]"
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>

          <input
            type="text"
            value={inspector}
            onChange={(e) => setInspector(e.target.value)}
            placeholder="Inspector name..."
            className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#142F36]"
          />

          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Inspection notes and bench observations..."
            className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#142F36]"
          />

          <input
            type="text"
            value={attachmentName}
            onChange={(e) => setAttachmentName(e.target.value)}
            placeholder="Attach reference file name (e.g. borescope-03.jpg)"
            className="w-full px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#142F36]"
          />

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold transition"
          >
            Add Manual Record
          </button>
        </form>

        {/* Records List + Search/Filter */}
        <div className="lg:col-span-8 space-y-4">
          <div className="vitrion-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#536B73] absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search inspection records..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
              {['ALL', 'OPEN', 'IN_PROGRESS', 'VERIFIED', 'CLOSED'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg border ${
                    statusFilter === st
                      ? 'bg-[#142F36] text-white border-[#142F36]'
                      : 'bg-white text-[#536B73] border-[#DCE5E3]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredRecords.map((rec) => (
              <div key={rec.id} className="vitrion-card p-4 space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold inline-flex items-center gap-1 ${
                          rec.origin === 'MANUAL_ENTRY'
                            ? 'bg-[#DDF5EC] text-[#0F766E]'
                            : 'bg-[#EDE9FE] text-[#5B46C4]'
                        }`}
                      >
                        {rec.origin === 'MANUAL_ENTRY' ? (
                          <UserCheck className="w-3 h-3" />
                        ) : (
                          <Sparkles className="w-3 h-3" />
                        )}
                        <span>{rec.origin === 'MANUAL_ENTRY' ? 'MANUAL RECORD' : 'MODEL SUMMARY'}</span>
                      </span>
                      <span className="text-[10px] font-mono text-[#536B73]">{rec.id} · {rec.priority}</span>
                    </div>
                    <h3 className="font-display font-bold text-sm text-[#142F36] mt-1">{rec.title}</h3>
                    <div className="text-[11px] font-mono text-[#536B73]">
                      Component: {rec.component} · {rec.subsystem} · Inspector: {rec.inspector}
                    </div>
                  </div>

                  <select
                    aria-label={`Status for ${rec.title}`}
                    value={rec.status}
                    onChange={(e) =>
                      updateMaintenanceRecordStatus(rec.id, e.target.value as MaintenanceRecord['status'])
                    }
                    className="px-2.5 py-1 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs font-mono font-semibold text-[#142F36]"
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="VERIFIED">VERIFIED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>

                <p className="text-xs text-[#536B73]">{rec.notes}</p>

                {rec.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {rec.attachments.map((att) => (
                      <span
                        key={att.name}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F4F7F6] border border-[#DCE5E3] text-[10px] font-mono text-[#142F36]"
                      >
                        <Paperclip className="w-3 h-3 text-[#0D9488]" />
                        <span>{att.name}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Automated Synthetic Advisories Queue (Distinct Section) */}
      <div className="vitrion-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[#142F36] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#5B46C4]" />
            <span>Model-Generated Research Advisories (Synthetic Telemetry Derived)</span>
          </h2>
          <span className="text-[11px] font-mono text-[#536B73]">
            {state.maintenanceAdvisories.length} items
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {state.maintenanceAdvisories.slice(0, 6).map((adv) => (
            <div key={adv.id} className="p-3.5 rounded-xl bg-[#F9FBFA] border border-[#DCE5E3] space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-[#142F36]">{adv.issue}</strong>
                <select
                  aria-label={`Advisory status ${adv.id}`}
                  value={adv.status}
                  onChange={(e) =>
                    updateAdvisoryStatus(adv.id, e.target.value as typeof adv.status)
                  }
                  className="px-2 py-0.5 rounded bg-white border border-[#DCE5E3] text-[10px] font-mono"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="SCHEDULED">SCHEDULED</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>
              <p className="text-[#536B73]">{adv.suggestedInspection}</p>
              <div className="text-[10px] font-mono text-[#5B46C4]">
                Priority: {adv.priority} · Subsystem: {adv.subsystem}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
