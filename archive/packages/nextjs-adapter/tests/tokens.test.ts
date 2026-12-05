import { describe, it, expect } from 'vitest';
import { compileNextJsTokens } from '../src/generators/tokens.js';

describe('Next.js Token Compilation', () => {
  it('maps colors into CSS custom properties and Tailwind extensions', () => {
    const tokens = {
      colors: {
        primary: '#0055ff',
        secondary: '#ff5500'
      }
    };

    const compiled = compileNextJsTokens(tokens);
    expect(compiled.cssVariables).toContain('--color-primary: #0055ff;');
    expect(compiled.tailwindConfig.theme).toBeDefined();
  });
});

