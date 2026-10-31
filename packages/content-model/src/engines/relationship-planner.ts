import type { ContentEntity, ContentRelationship } from '@sitespec/content-blueprint';
import { StandardRelationshipRules } from './relationship-heuristics.js';

export class RelationshipPlanner {
  public planRelationships(entities: ContentEntity[]): ContentRelationship[] {
    const entityNames = new Set(entities.map((e) => e.name));
    const relationships: ContentRelationship[] = [];

    let relCount = 1;
    for (const rule of StandardRelationshipRules) {
      if (entityNames.has(rule.source) && entityNames.has(rule.target)) {
        relationships.push({
          relationship_id: `rel_${rule.source}_${rule.target}_${relCount++}`,
          name: rule.name,
          source_entity: rule.source,
          source_field: rule.sourceField,
          target_entity: rule.target,
          inverse_field: rule.inverseField,
          cardinality: rule.cardinality,
          is_bidirectional: true,
          on_delete: 'set_null',
        });
      }
    }

    return relationships;
  }
}

