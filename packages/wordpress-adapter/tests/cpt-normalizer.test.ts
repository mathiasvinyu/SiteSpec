import { describe, it, expect } from 'vitest';
import { normalizeCPTs } from '../src/normalizer/post-types.js';
import { normalizeTaxonomies } from '../src/normalizer/taxonomies.js';
import { renderPostTypesPhp } from '../src/renderers/php/post-types.js';
import { renderTaxonomiesPhp } from '../src/renderers/php/taxonomies.js';
import { createProvenanceMetadata } from '../src/utils/provenance.js';

describe('User Story 1: CPT and Taxonomy Normalization & Rendering', () => {
  const sampleEntities = [
    {
      id: 'service',
      name: 'services',
      description: 'Professional client advisory services',
      hierarchical: false,
      hasArchive: true,
      slug: 'services'
    },
    {
      id: 'team_member',
      name: 'team',
      description: 'Firm partners and consultants',
      hierarchical: true,
      hasArchive: 'our-team'
    }
  ];

  const sampleTaxonomies = [
    {
      id: 'service_category',
      name: 'service-category',
      hierarchical: true,
      appliesTo: ['service']
    },
    {
      id: 'general_tag',
      name: 'post_tag',
      hierarchical: false,
      appliesTo: ['service', 'team_member']
    }
  ];

  it('normalizes entities into CPT definitions with correct labels, slugs, and hierarchy', () => {
    const cpts = normalizeCPTs(sampleEntities);
    expect(cpts).toHaveLength(2);

    const serviceCpt = cpts[0];
    expect(serviceCpt.key).toBe('services');
    expect(serviceCpt.labels.singularName).toBe('Service');
    expect(serviceCpt.labels.name).toBe('Services');
    expect(serviceCpt.showInRest).toBe(true);
    expect(serviceCpt.hierarchical).toBe(false);
    expect(serviceCpt.supports).toContain('title');
    expect(serviceCpt.supports).not.toContain('page-attributes');

    const teamCpt = cpts[1];
    expect(teamCpt.key).toBe('team');
    expect(teamCpt.hierarchical).toBe(true);
    expect(teamCpt.supports).toContain('page-attributes');
    expect(teamCpt.hasArchive).toBe('our-team');
  });

  it('normalizes taxonomies including built-in and custom taxonomies', () => {
    const cptMap = new Map([['service', 'services'], ['team_member', 'team']]);
    const taxonomies = normalizeTaxonomies(sampleTaxonomies, cptMap);

    expect(taxonomies).toHaveLength(2);
    const customTax = taxonomies[0];
    expect(customTax.key).toBe('service_category');
    expect(customTax.isBuiltIn).toBe(false);
    expect(customTax.objectTypes).toEqual(['services']);
    expect(customTax.hierarchical).toBe(true);

    const builtInTax = taxonomies[1];
    expect(builtInTax.key).toBe('post_tag');
    expect(builtInTax.isBuiltIn).toBe(true);
    expect(builtInTax.objectTypes).toEqual(['services', 'team']);
  });

  it('renders valid PHP code for CPTs and taxonomies', () => {
    const provenance = createProvenanceMetadata('test-spec', '1.0.0', {});
    const cpts = normalizeCPTs(sampleEntities);
    const cptMap = new Map([['service', 'services'], ['team_member', 'team']]);
    const taxonomies = normalizeTaxonomies(sampleTaxonomies, cptMap);

    const cptPhp = renderPostTypesPhp(cpts, provenance);
    expect(cptPhp).toContain("register_post_type('services'");
    expect(cptPhp).toContain("register_post_type('team'");
    expect(cptPhp).toContain("'show_in_rest'        => true");

    const taxPhp = renderTaxonomiesPhp(taxonomies, provenance);
    expect(taxPhp).toContain("register_taxonomy('service_category'");
    expect(taxPhp).toContain("register_taxonomy_for_object_type('post_tag', 'services')");
    expect(taxPhp).toContain("register_taxonomy_for_object_type('post_tag', 'team')");
  });
});

