export const ACCELERATOR_SCOPES = ['core', 'organization', 'private', 'public'] as const;

export const DEFAULT_SPACING_SCALE = {
  baseUnit: 4,
  scale: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    '2xl': '48px',
    '3xl': '64px'
  }
};

export const DEFAULT_DESIGN_TRAITS = [
  { name: 'Balance', category: 'vibe' as const, value: 'Clean & Modern' },
  { name: 'Density', category: 'density' as const, value: 'Comfortable' },
  { name: 'Visual Hierarchy', category: 'visual-style' as const, value: 'Structured & Clear' }
];

