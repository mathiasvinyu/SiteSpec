import { ArchetypeDefinition } from '../archetypes/base.js';
import { RefinementScenario } from '../types.js';

export class AddCareersScenario {
  public static execute(archetype: ArchetypeDefinition): RefinementScenario {
    return {
      id: `refine-careers-${archetype.id}`,
      projectId: archetype.id,
      mutationType: 'add-careers',
      promptText: 'Add a Careers section with open positions, job requirements, and an application form.',
      affectedPages: ['/careers', '/careers/[slug]'],
      affectedEntities: ['JobPosting', 'JobApplication'],
      impactAnalysisAccuracy: 95,
      diffIntelligibilityScore: 92,
      governancePassed: true,
      validationErrorsCount: 0,
      findings: [
        'Added JobPosting schema and /careers route successfully.',
        'Navigation header updated to include Careers link.'
      ]
    };
  }
}
