import { describe, it, expect } from 'vitest';
import { normalizeRelationships } from '../src/normalizer/relationships.js';
import { renderMetaPhp } from '../src/renderers/php/meta.js';
import { createProvenanceMetadata } from '../src/utils/provenance.js';

describe('User Story 4: Native Relationship Normalization & Rendering', () => {
  const sampleEntities = [
    {
      id: 'service',
      name: 'services',
      hierarchical: true
    },
    {
      id: 'case_study',
      name: 'case-studies',
      fields: [
        {
          name: 'relatedServiceId',
          type: 'entity-reference',
          targetEntity: 'service',
          multiple: false
        },
        {
          name: 'teamMemberIds',
          type: 'array',
          referenceEntity: 'team',
          multiple: true
        }
      ]
    }
  ];

  const sampleTaxonomies = [
    {
      id: 'service_cat',
      name: 'service-category',
      appliesTo: ['service']
    }
  ];

  it('normalizes parent-child, taxonomy links, and cross-entity meta relationships', () => {
    const cptMap = new Map([
      ['service', 'services'],
      ['case_study', 'case_studies'],
      ['team', 'team']
    ]);

    const rels = normalizeRelationships(sampleEntities, sampleTaxonomies, cptMap);
    expect(rels).toHaveLength(4);

    const parentChild = rels.find(r => r.kind === 'parent-child');
    expect(parentChild?.sourceEntityKey).toBe('services');

    const metaSingle = rels.find(r => r.metaKey === 'related_service_id');
    expect(metaSingle).toBeDefined();
    expect(metaSingle?.cardinality).toBe('one-to-one');
    expect(metaSingle?.metaSchema?.type).toBe('integer');

    const metaMulti = rels.find(r => r.metaKey === 'team_member_ids');
    expect(metaMulti).toBeDefined();
    expect(metaMulti?.cardinality).toBe('one-to-many');
    expect(metaMulti?.metaSchema?.type).toBe('array');
  });

  it('renders PHP register_post_meta with REST schemas', () => {
    const cptMap = new Map([
      ['service', 'services'],
      ['case_study', 'case_studies'],
      ['team', 'team']
    ]);
    const rels = normalizeRelationships(sampleEntities, sampleTaxonomies, cptMap);
    const provenance = createProvenanceMetadata('test-spec', '1.0.0', {});
    const php = renderMetaPhp(rels, provenance);

    expect(php).toContain("register_post_meta('case_studies', 'related_service_id'");
    expect(php).toContain("register_post_meta('case_studies', 'team_member_ids'");
    expect(php).toContain("'type'  => 'array'");
  });
});

