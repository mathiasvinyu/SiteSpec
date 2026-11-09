import { describe, it, expect } from 'vitest';
import { MockDataGenerator, DeterministicSeeder } from '../../src/index.js';
import type { SiteSpecV1 } from '../../src/types/sitespec.js';

describe('DeterministicSeeder', () => {
  it('generates reproducible values for identical seeds', () => {
    const s1 = new DeterministicSeeder('test-seed-123');
    const s2 = new DeterministicSeeder('test-seed-123');
    expect(s1.next()).toBe(s2.next());
    expect(s1.int(1, 100)).toBe(s2.int(1, 100));
  });
});

describe('MockDataGenerator', () => {
  const dummySpec: SiteSpecV1 = {
    schemaVersion: '1.0.0',
    metadata: {
      id: 'spec-test-advisory',
      name: 'Advisory Firm',
      version: '1.0.0',
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    site: {
      id: 'test-site',
      name: 'Apex Advisory',
      domain: 'apexadvisory.com',
      defaultLocale: 'en'
    },
    designSystem: {} as any,
    pages: [
      {
        id: 'services-detail',
        slug: 'services/[slug]',
        title: 'Service Detail',
        templateId: 'content',
        sections: []
      }
    ]
  };

  it('hydrates collections matching dynamic route parameters with rich data', () => {
    const result = MockDataGenerator.hydrate(dummySpec, { archetype: 'professional-services' });
    expect(result.collections['services']).toBeDefined();
    expect(result.collections['services'].length).toBeGreaterThan(0);
    const first = result.collections['services'][0];
    expect(first.title).toBeDefined();
    expect(first.slug).toBeDefined();
    expect(first.data.description).toBeDefined();
  });
});
