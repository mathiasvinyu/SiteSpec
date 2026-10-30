import type { GraphQLRelationshipExposure } from '../../types/ir.js';

export function renderRelationshipHooks(relationships: GraphQLRelationshipExposure[]): string {
  if (relationships.length === 0) {
    return '';
  }

  const registrations = relationships.map((rel) => {
    const isSingle = rel.cardinality === 'one-to-one';
    const typeSignature = isSingle ? `'${rel.targetType}'` : `['list_of' => '${rel.targetType}']`;

    return `    register_graphql_field('${rel.sourceType}', '${rel.fieldName}', [
        'type' => ${typeSignature},
        'description' => 'Related ${rel.targetType} entries',
        'resolve' => function ($root) {
            $postId = is_object($root) && isset($root->ID) ? $root->ID : (is_array($root) ? ($root['ID'] ?? 0) : 0);
            $raw = function_exists('get_field') ? get_field('${rel.storageKey}', $postId) : get_post_meta($postId, '${rel.storageKey}', true);
            if (empty($raw)) {
                return ${isSingle ? 'null' : '[]'};
            }
            if (${isSingle ? 'true' : 'false'}) {
                $targetId = is_array($raw) ? ($raw[0] ?? null) : (is_object($raw) ? ($raw->ID ?? null) : $raw);
                return $targetId ? get_post($targetId) : null;
            }
            $ids = is_array($raw) ? $raw : [$raw];
            $nodes = [];
            foreach ($ids as $id) {
                $targetId = is_object($id) ? ($id->ID ?? null) : $id;
                if ($targetId) {
                    $post = get_post($targetId);
                    if ($post) $nodes[] = $post;
                }
            }
            return $nodes;
        },
    ]);`;
  });

  return `/**
 * Register Cross-Entity Relationships with WPGraphQL
 */
add_action('graphql_register_types', function () {
${registrations.join('\n\n')}
});
`;
}

