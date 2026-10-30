import type { NavigationDefinition, ProvenanceMetadata } from '../../types.js';
import { formatPhpHeader } from '../../utils/provenance.js';

export function renderNavigationPhp(nav: NavigationDefinition, provenance: ProvenanceMetadata): string {
  const header = formatPhpHeader(provenance, 'SiteSpec Navigation & Menus');

  if (nav.locations.length === 0) {
    return `${header}
// No navigation menus registered in specification.
`;
  }

  const locationsPhp = nav.locations.map((loc) => {
    return `        '${loc.key}' => __('${escapePhp(loc.description)}', 'sitespec'),`;
  }).join('\n');

  const menuManifestJson = JSON.stringify(nav.menus, null, 4);

  return `${header}
add_action('after_setup_theme', function () {
    // Register Theme Navigation Locations
    register_nav_menus([
${locationsPhp}
    ]);
}, 10);

/**
 * Returns the declared hierarchical menu structure for headless consumers
 */
function sitespec_get_navigation_manifest(): array {
    static $manifest = null;
    if ($manifest === null) {
        $json = <<<'JSON'
${menuManifestJson}
JSON;
        $manifest = json_decode($json, true) ?: [];
    }
    return $manifest;
}

add_action('rest_api_init', function () {
    register_rest_route('sitespec/v1', '/navigation', [
        'methods'             => 'GET',
        'callback'            => 'sitespec_get_navigation_manifest',
        'permission_callback' => '__return_true',
    ]);
});
`;
}

function escapePhp(str: string): string {
  return str.replace(/'/g, "\\'");
}

