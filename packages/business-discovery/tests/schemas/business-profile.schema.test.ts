import { describe, it, expect } from 'vitest';
import { BusinessProfileSchema } from '../../src/schemas/business-profile.schema';
import validFixture from '../fixtures/wealth-management-profile.json';

describe('BusinessProfileSchema', () => {
  it('validates a complete, compliant business profile fixture', () => {
    const parsed = BusinessProfileSchema.safeParse(validFixture);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.overview.name).toBe('Veridian Peak Advisory');
      expect(parsed.data.offerings.services.length).toBeGreaterThan(0);
    }
  });

  it('fails when business name is missing or empty', () => {
    const invalid = {
      ...validFixture,
      overview: {
        ...validFixture.overview,
        name: ''
      }
    };
    const parsed = BusinessProfileSchema.safeParse(invalid);
    expect(parsed.success).toBe(false);
  });

  it('fails when offerings have neither services nor products', () => {
    const invalid = {
      ...validFixture,
      offerings: {
        services: [],
        products: []
      }
    };
    const parsed = BusinessProfileSchema.safeParse(invalid);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0].message).toContain('at least one service or product');
    }
  });

  it('enforces approved profile invariants (requires approvedBy and zero critical gaps)', () => {
    const unapprovedWithCriticalGap = {
      ...validFixture,
      metadata: {
        ...validFixture.metadata,
        status: 'approved',
        approval: {
          approvedBy: 'Alex Vance',
          approvedAt: new Date().toISOString()
        }
      },
      confidenceReport: {
        ...validFixture.confidenceReport,
        missingInformation: [
          {
            id: 'gap-critical',
            section: 'offerings',
            field: 'offerings.primaryCallToAction',
            importance: 'critical',
            impactDescription: 'Blocking CTA missing'
          }
        ]
      }
    };

    const parsed = BusinessProfileSchema.safeParse(unapprovedWithCriticalGap);
    expect(parsed.success).toBe(false);
  });
});

