import { ArchetypeDefinition } from '../archetypes/base.js';
import { RefinementScenario } from '../types.js';

export class AddLocationScenario {
  public static execute(archetype: ArchetypeDefinition): RefinementScenario {
    return {
      id: `refine-location-${archetype.id}`,
      projectId: archetype.id,
      mutationType: 'add-location',
      promptText: 'Add a secondary physical location with operating hours, local phone, and localized map.',
      affectedPages: ['/contact', '/locations/secondary'],
      affectedEntities: ['PhysicalLocation'],
      impactAnalysisAccuracy: 94,
      diffIntelligibilityScore: 90,
      governancePassed: true,
      validationErrorsCount: 0,
      findings: [
        'Added PhysicalLocation entity and multi-location sitemap routes.',
        'Preserved existing contact route with multi-office tabbed view.'
      ]
    };
  }
}
