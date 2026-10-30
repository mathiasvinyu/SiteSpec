import type { WordPressModelDefinition, WordPressAdapterOptions, WordPressArtifactBundle } from '../types.js';
import { renderPluginHeaderPhp } from './php/plugin-header.js';
import { renderPostTypesPhp } from './php/post-types.js';
import { renderTaxonomiesPhp } from './php/taxonomies.js';
import { renderNavigationPhp } from './php/navigation.js';
import { renderSettingsPhp } from './php/settings.js';
import { renderMetaPhp } from './php/meta.js';
import { renderManifestJson } from './manifest/manifest.js';

export function renderWordPressPlugin(
  model: WordPressModelDefinition,
  options?: WordPressAdapterOptions
): WordPressArtifactBundle {
  const provenance = model.provenance;

  const files = [
    {
      relativePath: 'plugin.php',
      content: renderPluginHeaderPhp(model, options),
      encoding: 'utf-8' as const
    },
    {
      relativePath: 'manifest.json',
      content: renderManifestJson(model),
      encoding: 'utf-8' as const
    },
    {
      relativePath: 'inc/post-types.php',
      content: renderPostTypesPhp(model.postTypes, provenance),
      encoding: 'utf-8' as const
    },
    {
      relativePath: 'inc/taxonomies.php',
      content: renderTaxonomiesPhp(model.taxonomies, provenance),
      encoding: 'utf-8' as const
    },
    {
      relativePath: 'inc/navigation.php',
      content: renderNavigationPhp(model.navigation, provenance),
      encoding: 'utf-8' as const
    },
    {
      relativePath: 'inc/settings.php',
      content: renderSettingsPhp(model.settings, provenance),
      encoding: 'utf-8' as const
    },
    {
      relativePath: 'inc/meta.php',
      content: renderMetaPhp(model.relationships, provenance),
      encoding: 'utf-8' as const
    }
  ];

  return {
    manifest: model.manifest,
    files
  };
}

