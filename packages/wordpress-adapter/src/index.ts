import type { SiteSpecV1 as SiteSpec } from '@sitespec/core';
import type {
  WordPressAdapterOptions,
  WordPressModelDefinition,
  WordPressArtifactBundle,
  ValidationResult
} from './types.js';
import { validateWordPressMapping } from './validators/index.js';
import { compileWordPressModel } from './normalizer/index.js';
import { renderWordPressPlugin } from './renderers/index.js';

export * from './types.js';
export { validateWordPressMapping } from './validators/index.js';
export { compileWordPressModel } from './normalizer/index.js';
export { renderWordPressPlugin } from './renderers/index.js';

export function compileWordPressAdapter(
  spec: SiteSpec,
  options?: WordPressAdapterOptions
): WordPressArtifactBundle {
  const validation = validateWordPressMapping(spec, options);
  if (!validation.valid) {
    const errorDetails = validation.errors.map(e => `[${e.path}] ${e.message}`).join('\n');
    throw new Error(`WordPress Adapter validation failed before compilation:\n${errorDetails}`);
  }

  const model = compileWordPressModel(spec, options);
  return renderWordPressPlugin(model, options);
}
