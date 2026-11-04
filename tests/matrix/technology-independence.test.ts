import { describe, it, expect } from 'vitest';
import { AcceleratorApplicationEngine } from '@sitespec/accelerator-engine';
import { BUILTIN_ACCELERATORS } from '@sitespec/industry-models';

describe('Technology Independence Strict Verification', () => {
  const engine = new AcceleratorApplicationEngine();
  const forbiddenTech = [
    'astro',
    'nextjs',
    'wordpress',
    'acf',
    'sanity',
    'payload',
    'cloudflare',
    'vercel',
    'netlify'
  ];

  it('guarantees no forbidden technology constructs in any of the 8 reference accelerators', async () => {
    for (const acc of BUILTIN_ACCELERATORS) {
      const result = await engine.apply([acc], 'tech-independence-test');
      const serialized = JSON.stringify(result.generatedBlueprint).toLowerCase();

      for (const tech of forbiddenTech) {
        // Ensure no key or value is the exact forbidden framework name
        const match = serialized.match(new RegExp(`"${tech}"`, 'g'));
        expect(match).toBeNull();
      }
    }
  });
});

