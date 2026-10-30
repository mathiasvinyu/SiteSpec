import type { CanonicalContentModel } from '../types/canonical.js';
import { normalizeEntityToGroup } from './entities.js';

export function normalizeToContentModel(spec: any): CanonicalContentModel {
  const rawEntities = spec?.content?.entities ?? spec?.entities ?? [];
  const entities = rawEntities.map((e: any) => normalizeEntityToGroup(e));

  return {
    version: '1.0.0',
    generatedAt: new Date().toISOString(),
    entities,
  };
}

