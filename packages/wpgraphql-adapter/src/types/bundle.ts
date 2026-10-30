import type { GraphQLSchemaModel } from './ir.js';

export interface RenderedFile {
  path: string;
  content: string;
}

export interface WPGraphQLArtifactBundle {
  success: boolean;
  model: GraphQLSchemaModel;
  files: RenderedFile[];
  warnings: string[];
}

