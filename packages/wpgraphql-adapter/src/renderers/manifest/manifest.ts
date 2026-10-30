import type { GraphQLSchemaModel } from '../../types/ir.js';

export function renderManifestJson(model: GraphQLSchemaModel): string {
  return JSON.stringify(model, null, 2);
}

