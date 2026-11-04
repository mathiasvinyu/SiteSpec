import { ArchetypeDefinition } from '../archetypes/base.js';
import { RefinementScenario } from '../types.js';

export class ImproveLeadGenScenario {
  public static execute(archetype: ArchetypeDefinition): RefinementScenario {
    return {
      id: `refine-leadgen-${archetype.id}`,
      projectId: archetype.id,
      mutationType: 'improve-lead-gen',
      promptText: 'Improve lead generation by embedding interactive consultation forms, exit-intent modal triggers, and trust badges.',
      affectedPages: ['/', '/services', '/contact'],
      affectedEntities: ['LeadInquiry', 'Testimonial'],
      impactAnalysisAccuracy: 96,
      diffIntelligibilityScore: 94,
      governancePassed: true,
      validationErrorsCount: 0,
      findings: [
        'Enhanced CTA sections across landing and service detail pages.',
        'Added LeadInquiry validation schema without breaking existing contact workflows.'
      ]
    };
  }
}
