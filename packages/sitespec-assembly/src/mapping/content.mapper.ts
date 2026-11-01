import type { ContentModelBlueprint } from '@sitespec/content-blueprint/types';
import type { ProvenanceTracker } from '../provenance/provenance-tracker.js';

function toCamelCase(str: string): string {
  const s = str.replace(/[-_]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''));
  return s.charAt(0).toLowerCase() + s.slice(1);
}

function toKebabCase(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
}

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

      const camelKey = toCamelCase(f.key || 'field');

      return {
        id: camelKey.match(/^[a-z][a-zA-Z0-9]{1,63}$/) ? camelKey : 'fieldItem',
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

    const cleanName = toKebabCase(ent.name || 'entity');

    return {
      id: cleanName.match(/^[a-z][a-z0-9-]{1,62}[a-z0-9]$/) ? cleanName : 'content-item',
      name: ent.display_name || ent.name,
      pluralName: ent.plural_name || `${ent.name}s`,
      kind: 'collection' as const,
      routeable: false,
      identifierField: ent.primary_field ? toCamelCase(ent.primary_field) : fields[0].id,
      publishingPolicy: {
        supportsDrafts: true,
      },
      fields,
    };
  });

  const availableTypeIds = contentTypes.length > 0 ? contentTypes.map((c: any) => c.id) : ['article'];

  const taxonomies = (blueprint.taxonomies || []).map((tax: any) => {
    const cleanTax = toKebabCase(tax.name || 'taxonomy');
    const applicable = (tax.applies_to || []).map((a: string) => toKebabCase(a)).filter((a: string) => a.length > 0);
    return {
      id: cleanTax.match(/^[a-z][a-z0-9-]{1,62}[a-z0-9]$/) ? cleanTax : 'category-tax',
      name: tax.display_name || tax.name,
      pluralName: `${tax.name}s`,
      hierarchical: Boolean(tax.hierarchical),
      applicableContentTypes: applicable.length > 0 ? applicable : availableTypeIds,
      selectionCardinality: 'multiple' as const,
    };
  });

  const relationships = (blueprint.relationships || []).map((rel: any) => {
    let card: any = 'oneToMany';
    if (rel.cardinality === 'one_to_one') card = 'oneToOne';
    else if (rel.cardinality === 'many_to_many') card = 'manyToMany';

    const cleanRel = toKebabCase(rel.name || rel.relationship_id || 'rel');
    return {
      id: cleanRel.match(/^[a-z][a-z0-9-]{1,62}[a-z0-9]$/) ? cleanRel : 'rel-link',
      sourceContentTypeId: toKebabCase(rel.source_entity || 'source'),
      sourceFieldId: toCamelCase(rel.source_field || 'relatedId'),
      targetContentTypeId: toKebabCase(rel.target_entity || 'target'),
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
