'use client';

import React from 'react';

interface VitrionLogoProps {
  size?: number;
  spin?: boolean;
  className?: string;
}

/**
 * Original vector emblem inspired by a rotating turbine,
 * an intelligence core, and interconnected data rings.
 */
export const VitrionLogo: React.FC<VitrionLogoProps> = ({
  size = 36,
  spin = false,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer Ceramic Ring */}
      <circle
        cx="32"
        cy="32"
        r="29"
        fill="#FFFFFF"
        stroke="#DCE5E3"
        strokeWidth="1.5"
      />
      {/* Interconnected Data Rings */}
      <circle
        cx="32"
        cy="32"
        r="23"
        stroke="#0D9488"
        strokeWidth="1.75"
        strokeDasharray="12 5"
      />
      <circle
        cx="32"
        cy="32"
        r="16.5"
        stroke="#7865DB"
        strokeWidth="1.4"
        strokeDasharray="6 4"
        strokeOpacity="0.85"
      />
      {/* Data Nodes on Rings */}
      <circle cx="32" cy="9" r="2.2" fill="#0D9488" />
      <circle cx="55" cy="32" r="2.2" fill="#7865DB" />
      <circle cx="32" cy="55" r="2.2" fill="#0D9488" />
      <circle cx="9" cy="32" r="2.2" fill="#7865DB" />

      {/* Rotating Turbine Geometry */}
      <g
        style={
          spin
            ? {
                transformOrigin: '32px 32px',
                animation: 'spin 18s linear infinite',
              }
            : undefined
        }
      >
        <path d="M32 13L35.4 25.8L32 32L28.6 25.8L32 13Z" fill="#142F36" />
        <path d="M51 32L38.2 35.4L32 32L38.2 28.6L51 32Z" fill="#0D9488" />
        <path d="M32 51L28.6 38.2L32 32L35.4 38.2L32 51Z" fill="#142F36" />
        <path d="M13 32L25.8 28.6L32 32L25.8 35.4L13 32Z" fill="#7865DB" />
        <path
          d="M45.4 18.6L36.8 29.8L32 32L34.2 27.2L45.4 18.6Z"
          fill="#536B73"
          fillOpacity="0.55"
        />
        <path
          d="M18.6 45.4L27.2 34.2L32 32L29.8 36.8L18.6 45.4Z"
          fill="#536B73"
          fillOpacity="0.55"
        />
      </g>

      {/* Intelligence Core */}
      <circle
        cx="32"
        cy="32"
        r="5.5"
        fill="#DDF5EC"
        stroke="#142F36"
        strokeWidth="1.75"
      />
      <circle cx="32" cy="32" r="2.2" fill="#0D9488" />
    </svg>
  );
};
