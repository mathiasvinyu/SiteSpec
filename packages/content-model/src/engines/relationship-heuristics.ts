import type { CardinalityType } from '@sitespec/content-blueprint';

export interface RelationshipRule {
  source: string;
  target: string;
  cardinality: CardinalityType;
  sourceField: string;
  inverseField: string;
  name: string;
}

export const StandardRelationshipRules: RelationshipRule[] = [
  {
    source: 'service',
    target: 'testimonial',
    cardinality: 'one_to_many',
    sourceField: 'testimonials',
    inverseField: 'related_service',
    name: 'Service Testimonials',
  },
  {
    source: 'service',
    target: 'team_member',
    cardinality: 'many_to_many',
    sourceField: 'team_members',
    inverseField: 'specialties',
    name: 'Service Team Leads',
  },
  {
    source: 'service',
    target: 'case_study',
    cardinality: 'one_to_many',
    sourceField: 'case_studies',
    inverseField: 'service',
    name: 'Service Case Studies',
  },
  {
    source: 'location',
    target: 'service',
    cardinality: 'many_to_many',
    sourceField: 'offered_services',
    inverseField: 'locations',
    name: 'Location Services',
  },
  {
    source: 'location',
    target: 'team_member',
    cardinality: 'one_to_many',
    sourceField: 'resident_staff',
    inverseField: 'office_location',
    name: 'Location Staff',
  },
  {
    source: 'service',
    target: 'practitioner',
    cardinality: 'many_to_many',
    sourceField: 'practitioners',
    inverseField: 'treatments',
    name: 'Treatment Practitioners',
  },
];

