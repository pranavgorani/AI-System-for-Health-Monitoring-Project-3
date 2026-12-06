'use client';

import React from 'react';
import { EngineTelemetry, SubsystemHealth } from '@/lib/types';
import { TwinPartId, getHealthHex, getThermalHex } from './engineParts';

interface EngineSvgFallbackProps {
  telemetry: EngineTelemetry;
  health: SubsystemHealth;
  selectedPart: TwinPartId | null;
  onSelectPart: (part: TwinPartId) => void;
  exploded: boolean;
  thermalMode: boolean;
}

export const EngineSvgFallback: React.FC<EngineSvgFallbackProps> = ({
  telemetry,
  health,
  selectedPart,
  onSelectPart,
  exploded,
  thermalMode,
}) => {
  const spread = exploded ? 22 : 0;

  const cylColor = (cht: number) =>
    thermalMode ? getThermalHex(cht, 'cht') : getHealthHex(health.combustion);

  const boxClass = (id: TwinPartId) =>
    `cursor-pointer transition-all duration-300 ${
      selectedPart === id ? 'stroke-[#142F36] stroke-[2.5]' : 'stroke-[#DCE5E3] stroke-[1.5]'
    }`;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-[#F4F7F6] rounded-xl border border-[#DCE5E3]">
      <div className="text-[10px] font-mono text-[#536B73] mb-2 uppercase tracking-wider">
        2D Technical Cutaway Schematic (Lightweight Fallback · Click Components to Inspect)
      </div>
      <svg viewBox="0 0 640 360" className="w-full max-w-2xl h-auto">
        <defs>
          <pattern id="techGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#DCE5E3" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="640" height="360" rx="14" fill="url(#techGrid)" />

        {/* Data connection lines */}
        <line x1="320" y1="180" x2="170" y2={115 - spread} stroke="#0D9488" strokeDasharray="4 4" strokeWidth="1.5" />
        <line x1="320" y1="180" x2="170" y2={245 + spread} stroke="#0D9488" strokeDasharray="4 4" strokeWidth="1.5" />
        <line x1="320" y1="180" x2="470" y2={115 - spread} stroke="#7865DB" strokeDasharray="4 4" strokeWidth="1.5" />
        <line x1="320" y1="180" x2="470" y2={245 + spread} stroke="#0D9488" strokeDasharray="4 4" strokeWidth="1.5" />

        {/* Propeller Reduction Hub (Left Front) */}
        <g onClick={() => onSelectPart('propeller')} transform={`translate(${-spread}, 0)`}>
          <rect
            x="45"
            y="148"
            width="65"
            height="64"
            rx="10"
            fill="#FFFFFF"
            className={boxClass('propeller')}
          />
          <line x1="58" y1="90" x2="58" y2="270" stroke={getHealthHex(health.propeller)} strokeWidth="6" strokeLinecap="round" />
          <text x="78" y="184" textAnchor="middle" className="text-[10px] font-mono fill-[#142F36] font-bold">
            PROP
          </text>
        </g>

        {/* Crankcase Core */}
        <g onClick={() => onSelectPart('crankshaft')}>
          <rect
            x="230"
            y="125"
            width="180"
            height="110"
            rx="16"
            fill="#FFFFFF"
            className={boxClass('crankshaft')}
          />
          <circle cx="320" cy="180" r="28" fill="#DDF5EC" stroke={getHealthHex(health.crankshaft)} strokeWidth="3" />
          <text x="320" y="176" textAnchor="middle" className="text-[11px] font-mono fill-[#142F36] font-bold">
            {telemetry.rpm}
          </text>
          <text x="320" y="191" textAnchor="middle" className="text-[9px] font-mono fill-[#536B73]">
            RPM
          </text>
        </g>

        {/* Cylinder 1 & 2 (Top Bank) */}
        <g onClick={() => onSelectPart('combustion')} transform={`translate(0, ${-spread})`}>
          <rect x="240" y="55" width="70" height="58" rx="8" fill={cylColor(telemetry.cht_1)} fillOpacity="0.16" className={boxClass('combustion')} />
          <text x="275" y="80" textAnchor="middle" className="text-[10px] font-mono fill-[#142F36] font-bold">CYL 1</text>
          <text x="275" y="96" textAnchor="middle" className="text-[9px] font-mono fill-[#536B73]">{telemetry.egt_1}°C</text>

          <rect x="330" y="55" width="70" height="58" rx="8" fill={cylColor(telemetry.cht_2)} fillOpacity="0.16" className={boxClass('combustion')} />
          <text x="365" y="80" textAnchor="middle" className="text-[10px] font-mono fill-[#142F36] font-bold">CYL 2</text>
          <text x="365" y="96" textAnchor="middle" className="text-[9px] font-mono fill-[#536B73]">{telemetry.egt_2}°C</text>
        </g>

        {/* Cylinder 3 & 4 (Bottom Bank) */}
        <g onClick={() => onSelectPart('combustion')} transform={`translate(0, ${spread})`}>
          <rect x="240" y="247" width="70" height="58" rx="8" fill={cylColor(telemetry.cht_3)} fillOpacity="0.2" className={boxClass('combustion')} />
          <text x="275" y="272" textAnchor="middle" className="text-[10px] font-mono fill-[#142F36] font-bold">CYL 3</text>
          <text x="275" y="288" textAnchor="middle" className="text-[9px] font-mono fill-[#536B73]">{telemetry.egt_3}°C</text>

          <rect x="330" y="247" width="70" height="58" rx="8" fill={cylColor(telemetry.cht_4)} fillOpacity="0.16" className={boxClass('combustion')} />
          <text x="365" y="272" textAnchor="middle" className="text-[10px] font-mono fill-[#142F36] font-bold">CYL 4</text>
          <text x="365" y="288" textAnchor="middle" className="text-[9px] font-mono fill-[#536B73]">{telemetry.egt_4}°C</text>
        </g>

        {/* Fuel System */}
        <g onClick={() => onSelectPart('fuel_system')} transform={`translate(0, ${spread})`}>
          <rect x="135" y="255" width="90" height="44" rx="8" fill="#FFFFFF" className={boxClass('fuel_system')} />
          <text x="180" y="274" textAnchor="middle" className="text-[10px] font-mono fill-[#142F36] font-bold">FUEL RAIL</text>
          <text x="180" y="289" textAnchor="middle" className="text-[9px] font-mono fill-[#0F766E]">{telemetry.fuel_flow} L/h</text>
        </g>

        {/* Lubrication */}
        <g onClick={() => onSelectPart('lubrication')}>
          <rect x="125" y="148" width="92" height="64" rx="8" fill="#FFFFFF" className={boxClass('lubrication')} />
          <text x="171" y="176" textAnchor="middle" className="text-[10px] font-mono fill-[#142F36] font-bold">OIL SUMP</text>
          <text x="171" y="193" textAnchor="middle" className="text-[9px] font-mono fill-[#0F766E]">{telemetry.oil_pressure} bar</text>
        </g>

        {/* Turbo / Exhaust */}
        <g onClick={() => onSelectPart('exhaust')} transform={`translate(${spread}, 0)`}>
          <rect x="430" y="148" width="95" height="64" rx="10" fill="#FFFFFF" className={boxClass('exhaust')} />
          <text x="477" y="176" textAnchor="middle" className="text-[10px] font-mono fill-[#142F36] font-bold">TURBO</text>
          <text x="477" y="193" textAnchor="middle" className="text-[9px] font-mono fill-[#536B73]">{telemetry.manifold_pressure} hPa</text>
        </g>

        {/* Electrical */}
        <g onClick={() => onSelectPart('electrical')} transform={`translate(${spread}, ${-spread})`}>
          <rect x="435" y="65" width="90" height="44" rx="8" fill="#FFFFFF" className={boxClass('electrical')} />
          <text x="480" y="84" textAnchor="middle" className="text-[10px] font-mono fill-[#142F36] font-bold">28V BUS</text>
          <text x="480" y="99" textAnchor="middle" className="text-[9px] font-mono fill-[#5B46C4]">{telemetry.battery_voltage} V</text>
        </g>

        {/* Sensors / CAN */}
        <g onClick={() => onSelectPart('sensors')} transform={`translate(${spread}, ${spread})`}>
          <rect x="435" y="255" width="90" height="44" rx="8" fill="#FFFFFF" className={boxClass('sensors')} />
          <text x="480" y="274" textAnchor="middle" className="text-[10px] font-mono fill-[#142F36] font-bold">CAN BRIDGE</text>
          <text x="480" y="289" textAnchor="middle" className="text-[9px] font-mono fill-[#0F766E]">{health.sensors}% Qual</text>
        </g>
      </svg>
    </div>
  );
};
