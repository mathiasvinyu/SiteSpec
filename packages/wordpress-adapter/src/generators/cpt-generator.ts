export interface CPTRegistrationConfig {
  key: string;
  singularName: string;
  pluralName: string;
  graphqlSingleName: string;
  graphqlPluralName: string;
  showInGraphql: boolean;
  phpCode: string;
}

export class WordPressCPTGenerator {
  public static generate(entity: any, prefix: string = 'sitespec_'): CPTRegistrationConfig {
    const rawKey = entity.slug || entity.id || entity.name || 'custom_post';
    const key = `${prefix}${rawKey}`.toLowerCase().replace(/[^a-z0-9_]/g, '_').substring(0, 20);
    const singularName = entity.name || entity.singularName || rawKey;
    const pluralName = entity.pluralName || `${singularName}s`;

    const graphqlSingleName = singularName.replace(/[^a-zA-Z0-9]/g, '');
    const graphqlPluralName = pluralName.replace(/[^a-zA-Z0-9]/g, '');

    const phpCode = `<?php
/**
 * Register Custom Post Type: ${singularName}
 */
add_action('init', function() {
    register_post_type('${key}', [
        'labels' => [
            'name' => __('${pluralName}', 'sitespec'),
            'singular_name' => __('${singularName}', 'sitespec'),
        ],
        'public' => true,
        'has_archive' => true,
        'show_in_rest' => true,
        'show_in_graphql' => true,
        'graphql_single_name' => '${graphqlSingleName}',
        'graphql_plural_name' => '${graphqlPluralName}',
        'supports' => ['title', 'editor', 'thumbnail', 'excerpt', 'custom-fields']
    ]);
});
`;

    return {
      key,
      singularName,
      pluralName,
      graphqlSingleName,
      graphqlPluralName,
      showInGraphql: true,
      phpCode
    };
  }
}

