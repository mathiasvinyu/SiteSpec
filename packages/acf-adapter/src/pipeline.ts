import type { CanonicalContentModel } from './types/canonical.js';
import type { AcfJsonFieldGroup } from './types/acf.js';
import { normalizeToContentModel } from './normalizer/index.js';
import { compileContentModelToACF } from './compiler/index.js';
import { renderAcfJson, type RenderedFile } from './renderers/json.js';
import { renderAcfPhp } from './renderers/php.js';

export interface ACFAdapterOptions {
  format?: 'json' | 'php' | 'both';
  fieldPrefix?: string;
  groupPrefix?: string;
  provenanceHeaders?: boolean;
}

export interface ACFGenerationResult {
  success: boolean;
  model: CanonicalContentModel;
  fieldGroups: AcfJsonFieldGroup[];
  files: RenderedFile[];
  warnings: string[];
}

export function renderACFOutput(
  fieldGroups: AcfJsonFieldGroup[],
  options?: ACFAdapterOptions
): RenderedFile[] {
  const format = options?.format ?? 'json';
  const files: RenderedFile[] = [];

  if (format === 'json' || format === 'both') {
    files.push(...renderAcfJson(fieldGroups));
  }

  if (format === 'php' || format === 'both') {
    files.push(...renderAcfPhp(fieldGroups));
  }

  return files;
}

export async function generateACF(
  spec: any,
  options?: ACFAdapterOptions
): Promise<ACFGenerationResult> {
  const model = normalizeToContentModel(spec);
  const fieldGroups = compileContentModelToACF(model);
  const files = renderACFOutput(fieldGroups, options);

  return {
    success: true,
    model,
    fieldGroups,
    files,
    warnings: [],
  };
}
