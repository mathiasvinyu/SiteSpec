import { describe, it, expect } from 'vitest';
import { ReviewSessionSchema } from '../src/models/session.js';

describe('ReviewSession Schema Validation', () => {
  it('validates a properly structured review session', () => {
    const validSession = {
      sessionId: 'rev-123',
      title: 'Storefront Architecture Review',
      description: 'Reviewing v2 data models',
      status: 'active',
      target: {
        targetType: 'architecture_blueprint',
        targetId: 'arch-blueprint-01',
        title: 'Storefront Arch'
      },
      hostUserId: 'user-1',
      hostDisplayName: 'Alice',
      participantIds: ['user-1', 'user-2'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const parsed = ReviewSessionSchema.parse(validSession);
    expect(parsed.sessionId).toBe('rev-123');
    expect(parsed.status).toBe('active');
  });

  it('rejects invalid statuses', () => {
    const invalidSession = {
      sessionId: 'rev-123',
      title: 'Bad Status',
      status: 'invalid_status',
      target: {
        targetType: 'sitespec',
        targetId: 'spec-1',
        title: 'Spec'
      },
      hostUserId: 'user-1',
      hostDisplayName: 'Alice',
      participantIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    expect(() => ReviewSessionSchema.parse(invalidSession)).toThrow();
  });
});

