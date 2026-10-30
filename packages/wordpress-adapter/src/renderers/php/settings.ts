import type { SettingsDefinition, ProvenanceMetadata } from '../../types.js';
import { formatPhpHeader } from '../../utils/provenance.js';

export function renderSettingsPhp(settingsDef: SettingsDefinition, provenance: ProvenanceMetadata): string {
  const header = formatPhpHeader(provenance, 'SiteSpec Global Settings');

  const optionRegistrations = settingsDef.settings.map((setting) => {
    const schemaJson = JSON.stringify(setting.showInRest.schema, null, 8);
    const defaultJson = JSON.stringify(setting.defaultValue, null, 8);

    return `    // Register setting: ${setting.name}
    register_setting('${settingsDef.globalSettingsGroup}', '${setting.name}', [
        'type'              => '${setting.type}',
        'description'       => __('${escapePhp(setting.description)}', 'sitespec'),
        'sanitize_callback' => null,
        'show_in_rest'      => [
            'schema' => json_decode(<<<'JSON'
${schemaJson}
JSON
            , true),
        ],
        'default'           => json_decode(<<<'JSON'
${defaultJson}
JSON
        , true),
    ]);
`;
  }).join('\n');

  return `${header}
add_action('init', function () {
${optionRegistrations}
    // Update core blog options if not set or during initial provisioning
    if (!empty('${escapePhp(settingsDef.coreOptions.blogname)}')) {
        update_option('blogname', '${escapePhp(settingsDef.coreOptions.blogname)}');
    }
    if (!empty('${escapePhp(settingsDef.coreOptions.blogdescription)}')) {
        update_option('blogdescription', '${escapePhp(settingsDef.coreOptions.blogdescription)}');
    }
    if (!empty('${escapePhp(settingsDef.coreOptions.wplang)}')) {
        update_option('WPLANG', '${escapePhp(settingsDef.coreOptions.wplang)}');
    }
}, 10);
`;
}

function escapePhp(str: string): string {
  return str.replace(/'/g, "\\'");
}

