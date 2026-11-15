/**
 * Canonical contract interfaces for Studio Visual Builder & Block Schema Synchronization
 */

export interface BlockField {
  name: string;
  type: 'text' | 'textarea' | 'richText' | 'number' | 'boolean' | 'select' | 'upload' | 'array';
  label?: string;
  required?: boolean;
  defaultValue?: any;
  options?: Array<{ label: string; value: string }>;
  fields?: BlockField[]; // Nested fields for arrays/groups
}

export interface BlockDefinition {
  slug: string;
  labels: {
    singular: string;
    plural: string;
  };
  fields: BlockField[];
  imageURL?: string;
  imageAltText?: string;
}

export interface SiteSpecBlock {
  id: string;
  blockType: string;
  blockName?: string;
  [field: string]: any;
}

export interface BlockRendererOptions {
  enableStudioOverlay?: boolean;
  componentMap?: Record<string, any>;
}
