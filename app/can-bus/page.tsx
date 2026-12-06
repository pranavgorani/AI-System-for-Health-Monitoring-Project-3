'use client';

import React, { useState } from 'react';
import { useAppState } from '@/lib/useAppState';
import { toggleCanStream, injectManualCanFrame } from '@/lib/store';
import { Binary, Play, Pause, Send } from 'lucide-react';

export default function CanBusVisualizerPage() {
  const state = useAppState();
  const [canId, setCanId] = useState('0x18FEE400');
  const [signal, setSignal] = useState('CUSTOM_TEST_SIGNAL');
  const [value, setValue] = useState('4650');
  const [status, setStatus] = useState<'OK' | 'WARNING' | 'ERROR'>('OK');

  const handleInject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signal.trim()) return;
    const numericOrStr = Number.isNaN(Number(value)) ? value : Number(value);
    injectManualCanFrame({
      canId: canId.trim() || '0x18FFFFFF',
      signal: signal.trim().toUpperCase(),
      value: numericOrStr,
      unit: 'UNIT',
      status,
    });
  };

  return (
    <div className="space-y-6">
      <div className="vitrion-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-[#DDF5EC] border border-[#0D9488]/25 text-[#0F766E]">
            <Binary className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#142F36]">
              Virtual CAN 2.0B / J1939 Frame Monitor
            </h1>
            <p className="text-xs text-[#536B73]">
              Real-time decoded synthetic bus frames synchronized with the VITRION store.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleCanStream}
          className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold border flex items-center gap-1.5 ${
            state.isCanActive
              ? 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/30'
              : 'bg-[#FEF3C7] text-[#9A5B0B] border-[#E9A23B]/40'
          }`}
        >
          {state.isCanActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{state.isCanActive ? 'Pause CAN Updates' : 'Resume CAN Updates'}</span>
        </button>
      </div>

      {/* Inject Test Frame (Now properly wired to state.canMessages!) */}
      <form onSubmit={handleInject} className="vitrion-card p-4 grid grid-cols-2 sm:grid-cols-6 gap-2.5 items-end text-xs font-mono">
        <label className="space-y-1">
          <span className="text-[10px] text-[#536B73]">CAN ID</span>
          <input value={canId} onChange={(e) => setCanId(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]" />
        </label>
        <label className="space-y-1 sm:col-span-2">
          <span className="text-[10px] text-[#536B73]">SIGNAL</span>
          <input value={signal} onChange={(e) => setSignal(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]" />
        </label>
        <label className="space-y-1">
          <span className="text-[10px] text-[#536B73]">VALUE</span>
          <input value={value} onChange={(e) => setValue(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]" />
        </label>
        <label className="space-y-1">
          <span className="text-[10px] text-[#536B73]">STATUS</span>
          <select value={status} onChange={(e) => setStatus(e.target.value as 'OK' | 'WARNING' | 'ERROR')} className="w-full px-2.5 py-1.5 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3]">
            <option value="OK">OK</option>
            <option value="WARNING">WARNING</option>
            <option value="ERROR">ERROR</option>
          </select>
        </label>
        <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold flex items-center justify-center gap-1">
          <Send className="w-3.5 h-3.5" />
          <span>Inject</span>
        </button>
      </form>

      <div className="vitrion-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#F4F7F6] text-[#536B73] border-b border-[#DCE5E3] text-[10px] uppercase">
              <tr>
                <th className="py-2.5 px-4">Frame ID</th>
                <th className="py-2.5 px-4">Signal Name</th>
                <th className="py-2.5 px-4">Decoded Value</th>
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE5E3]/70">
              {state.canMessages.map((msg) => (
                <tr key={msg.id} className="hover:bg-[#F9FBFA]">
                  <td className="py-2.5 px-4 font-bold text-[#0F766E]">{msg.canId}</td>
                  <td className="py-2.5 px-4 text-[#142F36]">{msg.signal}</td>
                  <td className="py-2.5 px-4 font-bold">
                    {msg.value} <span className="text-[#536B73] font-normal">{msg.unit}</span>
                  </td>
                  <td className="py-2.5 px-4 text-[#536B73]">{msg.timestamp.slice(11, 19)} UTC</td>
                  <td className="py-2.5 px-4 text-right">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        msg.status === 'ERROR'
                          ? 'bg-[#FEE2E2] text-[#B4232E]'
                          : msg.status === 'WARNING'
                          ? 'bg-[#FEF3C7] text-[#9A5B0B]'
                          : 'bg-[#DDF5EC] text-[#0F766E]'
                      }`}
                    >
                      {msg.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
