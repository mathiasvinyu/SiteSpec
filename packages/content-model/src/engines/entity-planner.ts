import type { ContentEntity, ContentField } from '@sitespec/content-blueprint';
import { ArchetypeRegistry } from '../archetypes/index.js';
import { FieldPlanner } from './field-planner.js';
import { sanitizeIdentifier } from '../utils/entity-normalizer.js';

export interface EntityPlanningInput {
  industry?: string;
  businessOfferings?: string[];
  pageArchetypes?: string[];
  sectionIntents?: string[];
}

export class EntityPlanner {
  private fieldPlanner = new FieldPlanner();

  public planEntities(input: EntityPlanningInput): ContentEntity[] {
    const plannedEntities = new Map<string, ContentEntity>();

    // 1. Check industry archetype defaults
    const industryKey = sanitizeIdentifier(input.industry || 'professional_services');
    const matchedArchetype = ArchetypeRegistry[industryKey] || ArchetypeRegistry['professional_services'];

    for (const def of matchedArchetype.defaultEntities) {
      plannedEntities.set(def.name, {
        ...def,
        derived_from: 'business_profile',
      });
    }

    // 2. Inspect page archetypes & section intents from architecture
    if (input.pageArchetypes) {
      for (const pageArchetype of input.pageArchetypes) {
        if (pageArchetype.includes('case-study') || pageArchetype.includes('project')) {
          if (!plannedEntities.has('case_study')) {
            const fields = this.fieldPlanner.planFieldsForEntity('case_study');
            plannedEntities.set('case_study', {
              name: 'case_study',
              display_name: 'Case Study',
              plural_name: 'Case Studies',
              description: 'Project case studies and customer stories',
              is_reusable: true,
              primary_field: fields[0].key,
              fields,
              derived_from: 'architecture_page',
            });
          }
        }
        if (pageArchetype.includes('location')) {
          if (!plannedEntities.has('location')) {
            const fields = this.fieldPlanner.planFieldsForEntity('location');
            plannedEntities.set('location', {
              name: 'location',
              display_name: 'Location',
              plural_name: 'Locations',
              description: 'Branch offices and operating locations',
              is_reusable: true,
              primary_field: fields[0].key,
              fields,
              derived_from: 'architecture_page',
            });
          }
        }
      }
    }

    if (input.sectionIntents) {
      for (const section of input.sectionIntents) {
        if (section.includes('faq') && !plannedEntities.has('faq')) {
          const fields = this.fieldPlanner.planFieldsForEntity('faq');
          plannedEntities.set('faq', {
            name: 'faq',
            display_name: 'FAQ',
            plural_name: 'FAQs',
            description: 'Frequently asked questions',
            is_reusable: true,
            primary_field: 'question',
            fields,
            derived_from: 'architecture_section',
          });
        }
        if ((section.includes('testimonial') || section.includes('review')) && !plannedEntities.has('testimonial')) {
          const fields = this.fieldPlanner.planFieldsForEntity('testimonial');
          plannedEntities.set('testimonial', {
            name: 'testimonial',
            display_name: 'Testimonial',
            plural_name: 'Testimonials',
            description: 'Customer reviews and endorsements',
            is_reusable: true,
            primary_field: 'author',
            fields,
            derived_from: 'architecture_section',
          });
        }
      }
    }

    return Array.from(plannedEntities.values());
  }
}

