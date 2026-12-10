import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { parseSiteSpec } from '../../src/canonical/serializer.js';
import { REFERENCE_PROJECT_SPEC } from '../../src/cli/reference-project.js';

describe('Technology Independence Strict Verification', () => {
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

  const specsToCheck = [
    ['blank research-first starter', path.resolve(process.cwd(), 'src/templates/research-first.sitespec.yaml')],
    ['reference project fixture', REFERENCE_PROJECT_SPEC],
    ['golden veridian-peak fixture', path.resolve(process.cwd(), 'tests/fixtures/golden-veridian-peak.sitespec.yaml')]
  ] as const;

  it('guarantees no forbidden technology constructs in canonical starter or reference specs', () => {
    for (const [label, filePath] of specsToCheck) {
      const parsed = parseSiteSpec(fs.readFileSync(filePath, 'utf8'));
      const serialized = JSON.stringify(parsed).toLowerCase();

      for (const tech of forbiddenTech) {
        const match = serialized.match(new RegExp(`"${tech}"`, 'g'));
        expect(match, `${label} must not reference "${tech}"`).toBeNull();
      }
    }
  });
});
