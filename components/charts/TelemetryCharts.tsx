'use client';

import React, { useMemo } from 'react';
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
import { EngineTelemetry } from '@/lib/types';

interface TelemetryChartsProps {
  history: EngineTelemetry[];
  maxPoints?: number;
}

const TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #DCE5E3',
  borderRadius: '10px',
  fontSize: '11px',
  color: '#142F36',
  boxShadow: '0 8px 24px -8px rgba(20, 47, 54, 0.12)',
};

export const TelemetryCharts: React.FC<TelemetryChartsProps> = React.memo(
  ({ history, maxPoints = 60 }) => {
    const data = useMemo(() => {
      return history.slice(-maxPoints).map((h, i) => ({
        time: h.timestamp ? h.timestamp.slice(11, 19) : `T-${i}`,
        rpm: h.rpm,
        cht_avg: h.cht_avg,
        egt_avg: h.egt_avg,
        egt_3: h.egt_3,
        oil_pressure: h.oil_pressure,
        oil_temperature: h.oil_temperature,
        vibration_rms: h.vibration_rms,
        fuel_flow: h.fuel_flow,
        battery_voltage: h.battery_voltage,
      }));
    }, [history, maxPoints]);

    const latest = data[data.length - 1] ?? {
      rpm: 0,
      cht_avg: 0,
      egt_avg: 0,
      egt_3: 0,
      oil_pressure: 0,
      oil_temperature: 0,
      vibration_rms: 0,
      fuel_flow: 0,
      battery_voltage: 0,
    };

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. Engine Speed */}
        <div className="vitrion-card p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-[#142F36]">CRANKSHAFT SPEED</span>
            <span className="text-[#0F766E] font-bold">{latest.rpm} RPM</span>
          </div>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFED" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#536B73' }} minTickGap={18} />
                <YAxis domain={[1000, 6000]} tick={{ fontSize: 9, fill: '#536B73' }} width={36} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Line type="monotone" dataKey="rpm" name="RPM" stroke="#0D9488" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Exhaust Gas Temp (Avg vs Cyl 3) */}
        <div className="vitrion-card p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-[#142F36]">EXHAUST GAS TEMP</span>
            <span className="text-[#9A5B0B] font-bold">
              {latest.egt_avg}°C <span className="text-[#536B73]">/ C3 {latest.egt_3}°C</span>
            </span>
          </div>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFED" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#536B73' }} minTickGap={18} />
                <YAxis domain={[400, 950]} tick={{ fontSize: 9, fill: '#536B73' }} width={34} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Line type="monotone" dataKey="egt_avg" name="EGT Avg" stroke="#E9A23B" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="egt_3" name="Cyl 3 EGT" stroke="#DC525D" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Cylinder Head Temp */}
        <div className="vitrion-card p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-[#142F36]">CYLINDER HEAD TEMP</span>
            <span className="text-[#B4232E] font-bold">{latest.cht_avg} °C</span>
          </div>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFED" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#536B73' }} minTickGap={18} />
                <YAxis domain={[60, 180]} tick={{ fontSize: 9, fill: '#536B73' }} width={32} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Line type="monotone" dataKey="cht_avg" name="CHT Avg (°C)" stroke="#DC525D" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Lubrication */}
        <div className="vitrion-card p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-[#142F36]">LUBRICATION CIRCUIT</span>
            <span className="text-[#0F766E] font-bold">
              {latest.oil_pressure} bar · {latest.oil_temperature}°C
            </span>
          </div>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFED" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#536B73' }} minTickGap={18} />
                <YAxis yAxisId="p" domain={[0, 6]} tick={{ fontSize: 9, fill: '#536B73' }} width={28} />
                <YAxis yAxisId="t" orientation="right" domain={[50, 150]} tick={{ fontSize: 9, fill: '#536B73' }} width={30} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Line yAxisId="p" type="monotone" dataKey="oil_pressure" name="Oil P (bar)" stroke="#0D9488" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line yAxisId="t" type="monotone" dataKey="oil_temperature" name="Oil T (°C)" stroke="#E9A23B" strokeWidth={1.75} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5. Vibration RMS */}
        <div className="vitrion-card p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-[#142F36]">VIBRATION RMS</span>
            <span className="text-[#5B46C4] font-bold">{latest.vibration_rms} mm/s</span>
          </div>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFED" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#536B73' }} minTickGap={18} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 9, fill: '#536B73' }} width={28} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Line type="monotone" dataKey="vibration_rms" name="Vib RMS (mm/s)" stroke="#7865DB" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 6. Fuel Flow & Bus Voltage */}
        <div className="vitrion-card p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-[#142F36]">FUEL FLOW & 28V BUS</span>
            <span className="text-[#142F36] font-bold">
              {latest.fuel_flow} L/h · {latest.battery_voltage} V
            </span>
          </div>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EFED" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#536B73' }} minTickGap={18} />
                <YAxis yAxisId="f" domain={[0, 40]} tick={{ fontSize: 9, fill: '#536B73' }} width={28} />
                <YAxis yAxisId="v" orientation="right" domain={[20, 32]} tick={{ fontSize: 9, fill: '#536B73' }} width={28} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Line yAxisId="f" type="monotone" dataKey="fuel_flow" name="Fuel (L/h)" stroke="#0D9488" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line yAxisId="v" type="monotone" dataKey="battery_voltage" name="Bus (V)" stroke="#7865DB" strokeWidth={1.75} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  }
);

TelemetryCharts.displayName = 'TelemetryCharts';
