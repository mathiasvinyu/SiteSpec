import { ArchetypeDefinition } from '../archetypes/base.js';
import { RefinementScenario, RefinementMutationType } from '../types.js';
import { AddCareersScenario } from './add-careers.js';
import { AddLocationScenario } from './add-location.js';
import { ImproveLeadGenScenario } from './improve-lead-gen.js';
import { AddResourceLibraryScenario } from './add-resource-library.js';

export class RefinementRunner {
  public static runScenario(
    archetype: ArchetypeDefinition,
    mutationType: RefinementMutationType
  ): RefinementScenario {
    switch (mutationType) {
      case 'add-careers':
        return AddCareersScenario.execute(archetype);
      case 'add-location':
        return AddLocationScenario.execute(archetype);
      case 'improve-lead-gen':
        return ImproveLeadGenScenario.execute(archetype);
      case 'add-resource-library':
        return AddResourceLibraryScenario.execute(archetype);
      default:
        return AddCareersScenario.execute(archetype);
    }
  }
}
