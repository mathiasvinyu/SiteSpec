import type { CPTDefinition, ProvenanceMetadata } from '../../types.js';
import { formatPhpHeader } from '../../utils/provenance.js';

export function renderPostTypesPhp(cpts: CPTDefinition[], provenance: ProvenanceMetadata): string {
  const header = formatPhpHeader(provenance, 'SiteSpec Custom Post Types');

  if (cpts.length === 0) {
    return `${header}
// No custom post types registered in specification.
`;
  }

  const registrations = cpts.map((cpt) => {
    const supportsArray = cpt.supports.map(s => `'${s}'`).join(', ');
    const labelsEntries = Object.entries(cpt.labels)
      .filter(([_, v]) => v !== undefined)
      .map(([k, v]) => `            '${toPhpLabelKey(k)}' => __('${escapePhp(v!)}', 'sitespec'),`)
      .join('\n');

    return `    // Register Post Type: ${cpt.labels.name} (${cpt.key})
    $labels_${cpt.key} = [
${labelsEntries}
    ];

    $args_${cpt.key} = [
        'labels'              => $labels_${cpt.key},
        'description'         => __('${escapePhp(cpt.description)}', 'sitespec'),
        'public'              => ${cpt.public ? 'true' : 'false'},
        'hierarchical'        => ${cpt.hierarchical ? 'true' : 'false'},
        'show_ui'             => true,
        'show_in_menu'        => true,
        'show_in_rest'        => ${cpt.showInRest ? 'true' : 'false'},
        'rest_base'           => '${cpt.restBase}',
        'has_archive'         => ${typeof cpt.hasArchive === 'string' ? `'${cpt.hasArchive}'` : (cpt.hasArchive ? 'true' : 'false')},
        'rewrite'             => [
            'slug'         => '${cpt.rewrite.slug}',
            'with_front'   => ${cpt.rewrite.withFront ? 'true' : 'false'},
            'hierarchical' => ${cpt.rewrite.hierarchical ? 'true' : 'false'},
        ],
        'supports'            => [${supportsArray}],
        'menu_icon'           => '${cpt.menuIcon || 'dashicons-admin-post'}',
    ];

    register_post_type('${cpt.key}', $args_${cpt.key});
`;
  }).join('\n');

  return `${header}
add_action('init', function () {
${registrations}}, 10);
`;
}

function toPhpLabelKey(key: string): string {
  return key.replace(/([A-Z])/g, '_$1').toLowerCase();
}

function escapePhp(str: string): string {
  return str.replace(/'/g, "\\'");
}

