export interface WPGraphQLAdapterOptions {
  typePrefix?: string;
  acfFieldNamespace?: string;
  wpManifest?: {
    cpts?: Array<{ slug: string; name: string }>;
    taxonomies?: Array<{ slug: string; name: string }>;
  };
  acfManifest?: {
    fieldGroups?: any[];
  };
  format?: 'php' | 'json' | 'both';
  provenanceHeaders?: boolean;
}

export interface ValidationError {
  path: string;
  message: string;
  code: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: string[];
}

