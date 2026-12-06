'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { setRole } from '@/lib/store';
import { UserRole } from '@/lib/types';
import { VitrionLogo } from '@/components/ui/VitrionLogo';
import { Lock, User, ArrowRight, Info, ShieldAlert } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserRole>('ADMIN');
  const [username, setUsername] = useState('admin.demo@vitrion.local');
  const [password, setPassword] = useState('demo-sandbox-token');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setRole(selectedRole);
    router.push('/dashboard');
  };

  const handleDemoPreset = (role: UserRole, user: string) => {
    setSelectedRole(role);
    setUsername(user);
    setRole(role);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F4F7F6] vitrion-grid">
      <div className="w-full max-w-md vitrion-card p-8 space-y-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0D9488] via-[#7865DB] to-[#0D9488]" />

        <div className="text-center space-y-2">
          <div className="inline-flex justify-center mb-1">
            <VitrionLogo size={48} />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#142F36]">
            VITRION <span className="text-[#0D9488]">AI</span>
          </h1>
          <p className="text-xs font-mono text-[#536B73] uppercase tracking-wider">
            VITRION 3.0 · Research Bench Access
          </p>
          <div className="text-[11px] font-mono text-[#9A5B0B] px-3 py-1.5 rounded-lg bg-[#FEF3C7] border border-[#E9A23B]/40 flex items-center justify-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Demo Role Switcher Only — Not Production Authentication</span>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono text-[#536B73] uppercase mb-1">
              Demo Profile Identifier
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#536B73] absolute left-3 top-2.5" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#F4F7F6] border border-[#DCE5E3] rounded-lg text-xs text-[#142F36] font-mono focus:outline-none focus:border-[#0D9488]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#536B73] uppercase mb-1">
              Sandbox Session Token
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#536B73] absolute left-3 top-2.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#F4F7F6] border border-[#DCE5E3] rounded-lg text-xs text-[#142F36] font-mono focus:outline-none focus:border-[#0D9488]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#536B73] uppercase mb-1">
              Research Workspace Role
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as UserRole)}
              className="w-full px-3 py-2 bg-[#F4F7F6] border border-[#DCE5E3] rounded-lg text-xs text-[#142F36] font-semibold focus:outline-none focus:border-[#0D9488]"
            >
              <option value="ADMIN">ADMIN (Full Bench & Simulation Controls)</option>
              <option value="OPERATOR">OPERATOR (Live Telemetry & Monitoring)</option>
              <option value="MAINTENANCE_ENGINEER">MAINTENANCE ENGINEER (Diagnostics & Records)</option>
              <option value="ANALYST">ANALYST (Validation & Reports)</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold rounded-lg text-xs tracking-wide flex items-center justify-center gap-2 transition"
          >
            <span>Enter Research Console</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#DCE5E3] space-y-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#536B73] uppercase">
            <Info className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>Quick Select Fictional Demo Profile:</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            {[
              { role: 'ADMIN' as UserRole, label: 'ADMIN', email: 'admin.demo@vitrion.local' },
              { role: 'OPERATOR' as UserRole, label: 'OPERATOR', email: 'operator.demo@vitrion.local' },
              { role: 'MAINTENANCE_ENGINEER' as UserRole, label: 'MAINT ENG', email: 'maintenance.demo@vitrion.local' },
              { role: 'ANALYST' as UserRole, label: 'ANALYST', email: 'analyst.demo@vitrion.local' },
            ].map((p) => (
              <button
                key={p.role}
                type="button"
                onClick={() => handleDemoPreset(p.role, p.email)}
                className="p-2.5 rounded-lg bg-[#F4F7F6] hover:bg-[#DDF5EC] border border-[#DCE5E3] hover:border-[#0D9488]/40 text-left transition"
              >
                <div className="font-bold text-[#142F36]">{p.label}</div>
                <div className="text-[10px] text-[#536B73] truncate">{p.email}</div>
              </button>
            ))}
          </div>

          <div className="text-center pt-1">
            <Link href="/" className="text-xs font-mono text-[#0F766E] hover:underline">
              ← Return to VITRION AI Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
