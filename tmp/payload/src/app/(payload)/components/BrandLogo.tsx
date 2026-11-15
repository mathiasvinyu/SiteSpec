'use client';

import React from 'react';

export default function BrandLogo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 0' }}>
      <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="32" height="32" rx="8" fill="#0D3328" />
        <text
          x="50%"
          y="50%"
          dominantBaseline="central"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="14"
          fontWeight="bold"
          fontFamily="system-ui, sans-serif"
        >
          VP
        </text>
      </svg>
      <span style={{
        fontWeight: 700,
        fontSize: '18px',
        letterSpacing: '-0.02em',
        color: 'inherit',
        fontFamily: '-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif'
      }}>
        Veridian Peak Advisory
      </span>
    </div>
  );
}
