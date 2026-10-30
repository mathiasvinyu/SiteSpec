import { describe, it, expect } from 'vitest';
import { ProfileSerializer } from '../../src/review/profile-serializer';
import validFixture from '../fixtures/wealth-management-profile.json';
import { BusinessProfile } from '../../src/types/business-profile';

describe('ProfileSerializer', () => {
  it('serializes and deserializes profiles deterministically', () => {
    const profile = validFixture as BusinessProfile;
    const jsonString = ProfileSerializer.serialize(profile);
    const parsed = ProfileSerializer.deserialize(jsonString);

    expect(parsed.id).toBe(profile.id);
    expect(parsed.overview.name).toBe(profile.overview.name);
  });

  it('creates an immutable snapshot copy', () => {
    const profile = validFixture as BusinessProfile;
    const snapshot = ProfileSerializer.createSnapshot(profile);

    expect(Object.isFrozen(snapshot)).toBe(true);
    expect(snapshot.id).toBe(profile.id);
  });
});

