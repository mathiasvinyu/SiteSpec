import type { TaxonomyDefinition, ProvenanceMetadata } from '../../types.js';
import { formatPhpHeader } from '../../utils/provenance.js';

export function renderTaxonomiesPhp(taxonomies: TaxonomyDefinition[], provenance: ProvenanceMetadata): string {
  const header = formatPhpHeader(provenance, 'SiteSpec Taxonomies');

  if (taxonomies.length === 0) {
    return `${header}
// No taxonomies registered in specification.
`;
  }

  const customTaxonomies = taxonomies.filter(t => !t.isBuiltIn);
  const builtInTaxonomies = taxonomies.filter(t => t.isBuiltIn);

  const customBlocks = customTaxonomies.map((tax) => {
    const objectTypesArray = tax.objectTypes.map(ot => `'${ot}'`).join(', ');
    const labelsEntries = Object.entries(tax.labels)
      .filter(([_, v]) => v !== undefined)
      .map(([k, v]) => `            '${toPhpLabelKey(k)}' => __('${escapePhp(v!)}', 'sitespec'),`)
      .join('\n');

    return `    // Register Custom Taxonomy: ${tax.labels.name} (${tax.key})
    $labels_${tax.key} = [
${labelsEntries}
    ];

    $args_${tax.key} = [
        'labels'            => $labels_${tax.key},
        'description'       => __('${escapePhp(tax.description)}', 'sitespec'),
        'hierarchical'      => ${tax.hierarchical ? 'true' : 'false'},
        'public'            => ${tax.public ? 'true' : 'false'},
        'show_ui'           => ${tax.showUi ? 'true' : 'false'},
        'show_admin_column' => ${tax.showAdminColumn ? 'true' : 'false'},
        'show_in_rest'      => ${tax.showInRest ? 'true' : 'false'},
        'rest_base'         => '${tax.restBase}',
        'rewrite'           => [
            'slug'         => '${tax.rewrite.slug}',
            'with_front'   => ${tax.rewrite.withFront ? 'true' : 'false'},
            'hierarchical' => ${tax.rewrite.hierarchical ? 'true' : 'false'},
        ],
    ];

    register_taxonomy('${tax.key}', [${objectTypesArray}], $args_${tax.key});
`;
  }).join('\n');

  const builtInBlocks = builtInTaxonomies.map((tax) => {
    return tax.objectTypes.map(ot => `    register_taxonomy_for_object_type('${tax.key}', '${ot}');`).join('\n');
  }).join('\n');

  return `${header}
add_action('init', function () {
${customBlocks}
${builtInBlocks ? `    // Built-in taxonomy bindings\n${builtInBlocks}\n` : ''}}, 10);
`;
}

function toPhpLabelKey(key: string): string {
  return key.replace(/([A-Z])/g, '_$1').toLowerCase();
}

function escapePhp(str: string): string {
  return str.replace(/'/g, "\\'");
}

