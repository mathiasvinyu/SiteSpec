import { describe, it, expect } from 'vitest';
import { validateAccelerator } from '../src/validator.js';

describe('Accelerator Validator', () => {
  it('validates a correct accelerator package', () => {
    const valid = {
      id: 'core:sample-clinic',
      name: 'Sample Clinic',
      version: '1.0.0',
      description: 'A sample clinic accelerator',
      industry: ['healthcare'],
      scope: 'core',
      discovery: {
        questions: [
          {
            id: 'q1',
            category: 'business',
            prompt: 'What are your primary clinic services?',
            required: true
          }
        ],
        targetAudience: ['Patients'],
        primaryGoals: ['Appointments'],
        kpis: ['Monthly Bookings']
      },
      architecture: {
        pages: [
          {
            id: 'p1',
            title: 'Home',
            slug: '/',
            type: 'standard',
            sections: [{ id: 's1', name: 'Hero', type: 'hero' }]
          }
        ],
        navigation: [
          {
            id: 'nav-main',
            location: 'header',
            items: [{ label: 'Home', pageSlug: '/' }]
          }
        ],
        routes: [{ path: '/' }]
      },
      content: {
        entities: [
          {
            id: 'service',
            name: 'Service',
            singularName: 'Service',
            pluralName: 'Services',
            slug: 'services',
            fields: [{ name: 'title', label: 'Title', type: 'string', required: true }]
          }
        ],
        taxonomies: [],
        relationships: []
      },
      design: {
        traits: [{ name: 'Vibe', category: 'vibe', value: 'Clinical' }],
        palette: {
          primary: '#0284c7',
          secondary: '#0f172a',
          neutralLight: '#f8fafc',
          neutralDark: '#0f172a',
          background: '#ffffff'
        },
        typography: {
          headingFamily: 'Inter',
          bodyFamily: 'Inter',
          scaleRatio: 1.25
        },
        spacing: {
          baseUnit: 4,
          scale: { sm: '8px', md: '16px' }
        }
      },
      metadata: {
        author: 'SiteSpec Core',
        tags: ['health', 'clinic'],
        license: 'MIT',
        createdAt: '2026-11-04',
        updatedAt: '2026-11-04'
      }
    };

    const res = validateAccelerator(valid);
    expect(res.valid).toBe(true);
    expect(res.diagnostics.length).toBe(0);
  });

  it('rejects an accelerator with invalid SemVer or missing fields', () => {
    const invalid = {
      id: 'bad-pkg',
      name: 'Bad',
      version: 'invalid-version',
      // Missing required fields
    };

    const res = validateAccelerator(invalid);
    expect(res.valid).toBe(false);
    expect(res.diagnostics.length).toBeGreaterThan(0);
  });

  it('detects broken relationship entity references', () => {
    const broken = {
      id: 'core:broken-rel',
      name: 'Broken Rel',
      version: '1.0.0',
      description: 'Test',
      scope: 'core',
      discovery: { questions: [], targetAudience: [], primaryGoals: [], kpis: [] },
      architecture: { pages: [], navigation: [], routes: [] },
      content: {
        entities: [],
        taxonomies: [],
        relationships: [
          {
            fromEntityId: 'ghost-entity',
            toEntityId: 'another-ghost',
            type: 'one-to-many',
            field: 'ghosts'
          }
        ]
      },
      design: {
        traits: [],
        palette: { primary: '#000', secondary: '#111', neutralLight: '#eee', neutralDark: '#111', background: '#fff' },
        typography: { headingFamily: 'Arial', bodyFamily: 'Arial', scaleRatio: 1.2 },
        spacing: { baseUnit: 4, scale: {} }
      },
      metadata: { author: 'Test', tags: [], license: 'MIT', createdAt: '2026-11-04', updatedAt: '2026-11-04' }
    };

    const res = validateAccelerator(broken);
    expect(res.valid).toBe(false);
    expect(res.diagnostics.some(d => d.message.includes("ghost-entity"))).toBe(true);
  });
});

