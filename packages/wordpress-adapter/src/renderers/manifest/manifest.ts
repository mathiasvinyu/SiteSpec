import type { WordPressManifest, WordPressModelDefinition } from '../../types.js';

export function renderManifestJson(model: WordPressModelDefinition): string {
  return JSON.stringify(model, null, 2);
}

