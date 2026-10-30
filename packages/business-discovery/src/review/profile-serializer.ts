import { BusinessProfile } from '../types/business-profile.js';
import { BusinessProfileSchema } from '../schemas/business-profile.schema.js';

export class ProfileSerializer {
  static serialize(profile: BusinessProfile): string {
    return JSON.stringify(profile, null, 2);
  }

  static deserialize(jsonString: string): BusinessProfile {
    const parsed = JSON.parse(jsonString);
    return BusinessProfileSchema.parse(parsed);
  }

  static createSnapshot(profile: BusinessProfile): Readonly<BusinessProfile> {
    const clone = JSON.parse(JSON.stringify(profile));
    return Object.freeze(clone);
  }
}

