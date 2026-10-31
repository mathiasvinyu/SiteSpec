import type { ContentEntity, ContentField, ContentRelationship } from '@sitespec/content-blueprint';

export class RelationshipInjector {
  public injectFields(entities: ContentEntity[], relationships: ContentRelationship[]): ContentEntity[] {
    const entityMap = new Map<string, ContentEntity>(entities.map((e) => [e.name, { ...e, fields: [...e.fields] }]));

    for (const rel of relationships) {
      const source = entityMap.get(rel.source_entity);
      if (source && !source.fields.some((f) => f.key === rel.source_field)) {
        source.fields.push({
          key: rel.source_field,
          label: rel.name,
          field_type: 'reference',
          target_entity: rel.target_entity,
          is_required: false,
        });
      }

      if (rel.is_bidirectional && rel.inverse_field) {
        const target = entityMap.get(rel.target_entity);
        if (target && !target.fields.some((f) => f.key === rel.inverse_field)) {
          target.fields.push({
            key: rel.inverse_field,
            label: `${source?.display_name || 'Related'} References`,
            field_type: 'reference',
            target_entity: rel.source_entity,
            is_required: false,
          });
        }
      }
    }

    return Array.from(entityMap.values());
  }
}

