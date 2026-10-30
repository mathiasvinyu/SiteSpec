import type { RelationshipDefinition, ProvenanceMetadata } from '../../types.js';
import { formatPhpHeader } from '../../utils/provenance.js';

export function renderMetaPhp(relationships: RelationshipDefinition[], provenance: ProvenanceMetadata): string {
  const header = formatPhpHeader(provenance, 'SiteSpec Entity Relationships & Post Meta');

  const metaRelationships = relationships.filter(r => r.kind === 'post-meta-reference' && r.metaKey);

  if (metaRelationships.length === 0) {
    return `${header}
// No cross-entity meta relationships registered in specification.
`;
  }

  const registrations = metaRelationships.map((rel) => {
    const isArray = rel.metaSchema?.type === 'array';
    const schemaArray = isArray
      ? `[
                'type'  => 'array',
                'items' => [
                    'type' => 'integer',
                ],
            ]`
      : `[
                'type' => 'integer',
            ]`;

    return `    // Relationship: ${rel.sourceEntityKey} -> ${rel.targetEntityKey} (${rel.cardinality})
    register_post_meta('${rel.sourceEntityKey}', '${rel.metaKey}', [
        'show_in_rest' => [
            'schema' => ${schemaArray},
        ],
        'single'       => ${isArray ? 'false' : 'true'},
        'type'         => '${rel.metaSchema?.type || 'integer'}',
        'description'  => __('${escapePhp(rel.metaSchema?.description || '')}', 'sitespec'),
    ]);
`;
  }).join('\n');

  return `${header}
add_action('init', function () {
${registrations}}, 20);
`;
}

function escapePhp(str: string): string {
  return str.replace(/'/g, "\\'");
}

