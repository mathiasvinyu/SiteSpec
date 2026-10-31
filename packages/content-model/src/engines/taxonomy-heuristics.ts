import type { ContentTaxonomy } from '@sitespec/content-blueprint';

export interface TaxonomyRule {
  name: string;
  displayName: string;
  pluralName: string;
  type: 'hierarchical' | 'flat';
  associatedEntity: string;
  defaultTerms: Array<{ name: string; slug: string }>;
}

export const StandardTaxonomyRules: TaxonomyRule[] = [
  {
    name: 'service_category',
    displayName: 'Service Category',
    pluralName: 'Service Categories',
    type: 'hierarchical',
    associatedEntity: 'service',
    defaultTerms: [
      { name: 'Advisory & Consulting', slug: 'advisory-consulting' },
      { name: 'Implementation', slug: 'implementation' },
      { name: 'Support & Managed Services', slug: 'support-managed-services' },
    ],
  },
  {
    name: 'industry_vertical',
    displayName: 'Industry Vertical',
    pluralName: 'Industry Verticals',
    type: 'flat',
    associatedEntity: 'case_study',
    defaultTerms: [
      { name: 'Healthcare', slug: 'healthcare' },
      { name: 'Finance & Banking', slug: 'finance-banking' },
      { name: 'Technology', slug: 'technology' },
    ],
  },
  {
    name: 'department',
    displayName: 'Department',
    pluralName: 'Departments',
    type: 'hierarchical',
    associatedEntity: 'team_member',
    defaultTerms: [
      { name: 'Leadership', slug: 'leadership' },
      { name: 'Operations', slug: 'operations' },
      { name: 'Client Services', slug: 'client-services' },
    ],
  },
];

