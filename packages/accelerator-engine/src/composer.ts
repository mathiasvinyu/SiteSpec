import {
  Accelerator,
  PageTemplate,
  EntityTemplate
} from '@sitespec/accelerator-framework';
import { composeDesignTokens, CompanyBrandInput, ProjectDesignOverride } from './design-composer.js';
import { tagProvenance } from './provenance.js';

export interface CompanyPreferences extends CompanyBrandInput {
  companyName: string;
  industry?: string;
  toneOfVoice?: string;
  customOfferings?: string[];
  locations?: string[];
}

export interface ProjectRequirements {
  projectId: string;
  includedFeatures?: string[];
  additionalPages?: PageTemplate[];
  additionalEntities?: EntityTemplate[];
  designOverrides?: ProjectDesignOverride;
  excludedPageIds?: string[];
  excludedEntityIds?: string[];
}

export interface ComposedBlueprint {
  projectId: string;
  discovery: any;
  architecture: {
    pages: PageTemplate[];
    navigation: any[];
    routes: any[];
  };
  content: {
    entities: EntityTemplate[];
    taxonomies: any[];
    relationships: any[];
  };
  design: any;
  compositionMetadata: {
    baseAccelerators: string[];
    companyName: string;
    composedAt: string;
  };
}

export class AcceleratorComposer {
  public compose(
    baseAccelerators: Accelerator[],
    preferences?: CompanyPreferences,
    requirements?: ProjectRequirements
  ): ComposedBlueprint {
    if (!baseAccelerators || baseAccelerators.length === 0) {
      throw new Error('At least one accelerator required for composition');
    }

    const primary = baseAccelerators[0];

    // 1. Pages Merging (By slug collision resolution)
    const pageMap = new Map<string, PageTemplate>();
    const excludedPages = new Set(requirements?.excludedPageIds || []);

    // Load from base accelerators
    for (const acc of baseAccelerators) {
      for (const page of acc.architecture.pages) {
        if (!excludedPages.has(page.id)) {
          pageMap.set(page.slug, tagProvenance(page, acc.id, acc.version));
        }
      }
    }

    // Append / Override from Project Requirements
    if (requirements?.additionalPages) {
      for (const customPage of requirements.additionalPages) {
        pageMap.set(customPage.slug, tagProvenance(customPage, 'project:override', '1.0.0', true));
      }
    }

    // 2. Entities Merging (By ID/slug)
    const entityMap = new Map<string, EntityTemplate>();
    const excludedEntities = new Set(requirements?.excludedEntityIds || []);

    for (const acc of baseAccelerators) {
      for (const entity of acc.content.entities) {
        if (!excludedEntities.has(entity.id)) {
          entityMap.set(entity.slug, tagProvenance(entity, acc.id, acc.version));
        }
      }
    }

    if (requirements?.additionalEntities) {
      for (const customEntity of requirements.additionalEntities) {
        entityMap.set(customEntity.slug, tagProvenance(customEntity, 'project:override', '1.0.0', true));
      }
    }

    // 3. Design Composition Cascade
    const composedDesign = composeDesignTokens(
      primary.design,
      preferences,
      requirements?.designOverrides
    );

    return {
      projectId: requirements?.projectId || 'composed-project',
      discovery: {
        companyName: preferences?.companyName || 'Unnamed Business',
        toneOfVoice: preferences?.toneOfVoice,
        primaryGoals: primary.discovery.primaryGoals,
        kpis: primary.discovery.kpis,
        questions: primary.discovery.questions
      },
      architecture: {
        pages: Array.from(pageMap.values()),
        navigation: primary.architecture.navigation,
        routes: primary.architecture.routes
      },
      content: {
        entities: Array.from(entityMap.values()),
        taxonomies: primary.content.taxonomies,
        relationships: primary.content.relationships
      },
      design: composedDesign,
      compositionMetadata: {
        baseAccelerators: baseAccelerators.map(a => `${a.id}@${a.version}`),
        companyName: preferences?.companyName || 'Unnamed Business',
        composedAt: new Date().toISOString()
      }
    };
  }
}

