import { BusinessProfile } from '../types/business-profile.js';

export class ProfileMerger {
  /**
   * Merges an incremental partial profile into a target profile, preserving verified values.
   */
  static merge(target: BusinessProfile, incoming: Partial<BusinessProfile>): BusinessProfile {
    return {
      ...target,
      ...incoming,
      metadata: {
        ...target.metadata,
        updatedAt: new Date().toISOString(),
        version: target.metadata.version + 1
      },
      overview: {
        ...target.overview,
        ...(incoming.overview || {})
      },
      audience: {
        ...target.audience,
        ...(incoming.audience || {}),
        primaryPersona: {
          ...target.audience.primaryPersona,
          ...(incoming.audience?.primaryPersona || {})
        },
        secondaryPersonas:
          incoming.audience?.secondaryPersonas && incoming.audience.secondaryPersonas.length > 0
            ? incoming.audience.secondaryPersonas
            : target.audience.secondaryPersonas,
        geographicFocus:
          incoming.audience?.geographicFocus && incoming.audience.geographicFocus.length > 0
            ? incoming.audience.geographicFocus
            : target.audience.geographicFocus
      },
      offerings: {
        ...target.offerings,
        services:
          incoming.offerings?.services && incoming.offerings.services.length > 0
            ? incoming.offerings.services
            : target.offerings.services,
        products:
          incoming.offerings?.products && incoming.offerings.products.length > 0
            ? incoming.offerings.products
            : target.offerings.products,
        primaryCallToAction:
          incoming.offerings?.primaryCallToAction || target.offerings.primaryCallToAction
      },
      goals: {
        ...target.goals,
        ...(incoming.goals || {})
      },
      confidenceReport: incoming.confidenceReport || target.confidenceReport
    };
  }
}

