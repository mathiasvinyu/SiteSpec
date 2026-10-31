import type { ContentModelBlueprint } from '@sitespec/content-blueprint/types';
import type { ProvenanceTracker } from '../provenance/provenance-tracker.js';

export function mapContentModelBlueprint(blueprint: any, tracker?: ProvenanceTracker) {
  const siteId = blueprint.metadata?.site_id || 'content-blueprint';
  if (tracker) {
    tracker.record('contentModel', 'content', siteId);
  }

  const contentTypes = (blueprint.entities || []).map((ent: any) => {
    if (tracker) {
      tracker.record(`contentModel.contentTypes.${ent.name}`, 'content', ent.name);
    }

    const fields = (ent.fields || []).map((f: any) => {
      let type: any = 'shortText';
      if (f.field_type === 'text') type = 'longText';
      else if (f.field_type === 'number') type = 'integer';
      else if (f.field_type === 'boolean') type = 'boolean';
      else if (f.field_type === 'date') type = 'date';
      else if (f.field_type === 'media') type = 'media';
      else if (f.field_type === 'rich_text') type = 'richText';

      return {
        id: f.key,
        label: f.label || f.key,
        type,
        required: Boolean(f.is_required),
      };
    });

    if (fields.length === 0) {
      fields.push({
        id: 'title',
        label: 'Title',
        type: 'shortText',
        required: true,
      });
    }

    return {
      id: ent.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: ent.display_name || ent.name,
      pluralName: ent.plural_name || `${ent.name}s`,
      kind: 'collection' as const,
      routeable: false,
      identifierField: ent.primary_field || fields[0].id,
      publishingPolicy: {
        supportsDrafts: true,
      },
      fields,
    };
  });

  const taxonomies = (blueprint.taxonomies || []).map((tax: any) => ({
    id: tax.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: tax.display_name || tax.name,
    pluralName: `${tax.name}s`,
    hierarchical: Boolean(tax.hierarchical),
    applicableContentTypes: (tax.applies_to || []).map((a: string) => a.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
    selectionCardinality: 'multiple' as const,
  }));

  const relationships = (blueprint.relationships || []).map((rel: any) => {
    let card: any = 'oneToMany';
    if (rel.cardinality === 'one_to_one') card = 'oneToOne';
    else if (rel.cardinality === 'many_to_many') card = 'manyToMany';

    return {
      id: (rel.name || rel.relationship_id || 'rel').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      sourceContentTypeId: rel.source_entity.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      sourceFieldId: rel.source_field || 'relatedId',
      targetContentTypeId: rel.target_entity.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      cardinality: card,
      required: false,
      onDelete: 'setNull' as const,
    };
  });

  return {
    contentTypes: contentTypes.length > 0 ? contentTypes : [
      {
        id: 'article',
        name: 'Article',
        pluralName: 'Articles',
        kind: 'collection' as const,
        routeable: false,
        identifierField: 'title',
        publishingPolicy: { supportsDrafts: true },
        fields: [{ id: 'title', label: 'Title', type: 'shortText' as const, required: true }],
      },
    ],
    taxonomies: taxonomies.length > 0 ? taxonomies : undefined,
    relationships: relationships.length > 0 ? relationships : undefined,
  };
}
