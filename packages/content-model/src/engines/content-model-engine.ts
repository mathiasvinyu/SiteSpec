import {
  ContentBlueprintValidator,
  type ContentModelBlueprint,
} from '@sitespec/content-blueprint';
import { EntityPlanner } from './entity-planner.js';
import { RelationshipPlanner } from './relationship-planner.js';
import { RelationshipInjector } from './relationship-injector.js';
import { TaxonomyPlanner } from './taxonomy-planner.js';
import { TaxonomyInjector } from './taxonomy-injector.js';
import { GlobalSettingsPlanner } from './global-settings-planner.js';
import { ContentReusePlanner } from './reuse-planner.js';

export interface ContentModelEngineInput {
  businessProfile: {
    profile_id?: string;
    name?: string;
    industry?: string;
    description?: string;
    offerings?: string[];
    contact?: {
      email?: string;
      phone?: string;
    };
    locations?: Array<{
      name: string;
      street: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
    }>;
  };
  architectureBlueprint: {
    blueprint_id?: string;
    site_id?: string;
    pages: Array<{
      id: string;
      path: string;
      archetype: string;
      sections?: Array<{
        id: string;
        archetype: string;
      }>;
    }>;
  };
}

export class ContentModelEngine {
  private entityPlanner: EntityPlanner = new EntityPlanner();
  private relationshipPlanner: RelationshipPlanner = new RelationshipPlanner();
  private relationshipInjector: RelationshipInjector = new RelationshipInjector();
  private taxonomyPlanner: TaxonomyPlanner = new TaxonomyPlanner();
  private taxonomyInjector: TaxonomyInjector = new TaxonomyInjector();
  private globalSettingsPlanner: GlobalSettingsPlanner = new GlobalSettingsPlanner();
  private contentReusePlanner: ContentReusePlanner = new ContentReusePlanner();
  private validator: ContentBlueprintValidator = new ContentBlueprintValidator();

  public generate(input: ContentModelEngineInput): ContentModelBlueprint {
    const { businessProfile, architectureBlueprint } = input;

    // 1. Gather archetypes & intents
    const pageArchetypes = architectureBlueprint.pages.map((p) => p.archetype);
    const sectionIntents = architectureBlueprint.pages.flatMap((p) =>
      (p.sections || []).map((s) => s.archetype)
    );

    // 2. Plan entities
    let entities = this.entityPlanner.planEntities({
      industry: businessProfile.industry,
      businessOfferings: businessProfile.offerings,
      pageArchetypes,
      sectionIntents,
    });

    // 3. Plan relationships & inject fields
    const relationships = this.relationshipPlanner.planRelationships(entities);
    entities = this.relationshipInjector.injectFields(entities, relationships);

    // 4. Plan taxonomies & inject fields
    const taxonomies = this.taxonomyPlanner.planTaxonomies(entities);
    entities = this.taxonomyInjector.injectTaxonomyFields(entities, taxonomies);

    // 5. Plan global settings
    const globalSettings = this.globalSettingsPlanner.planGlobalSettings({
      companyName: businessProfile.name,
      email: businessProfile.contact?.email,
      phone: businessProfile.contact?.phone,
      locations: businessProfile.locations,
    });

    // 6. Plan content reuse
    const pageSections = architectureBlueprint.pages.map((p) => ({
      pagePath: p.path,
      sectionIntents: (p.sections || []).map((s) => s.archetype),
    }));
    const reusableContent = this.contentReusePlanner.planReusableContent(entities, pageSections);

    const blueprint: ContentModelBlueprint = {
      blueprint_version: '1.0.0',
      metadata: {
        site_id: architectureBlueprint.site_id || 'site_default',
        business_profile_id: businessProfile.profile_id || 'bp_default',
        architecture_blueprint_id: architectureBlueprint.blueprint_id || 'ab_default',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        engine_version: '1.0.0',
      },
      status: 'draft',
      entities,
      relationships,
      taxonomies,
      global_settings: globalSettings,
      reusable_content: reusableContent,
      review_history: [
        {
          record_id: `rec_${Date.now()}`,
          timestamp: new Date().toISOString(),
          actor: 'ContentModelEngine-v1',
          action: 'created',
          to_status: 'draft',
          comments: 'Generated ContentModelBlueprint from BusinessProfile and ArchitectureBlueprint',
        },
      ],
    };

    // 7. Validate
    this.validator.assertValid(blueprint);

    return blueprint;
  }
}
