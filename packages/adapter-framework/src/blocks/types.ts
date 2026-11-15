/**
 * Canonical contract interfaces for Studio Visual Builder & Block Schema Synchronization
 */

export type BlockFieldType =
  | 'text'
  | 'textarea'
  | 'richText'
  | 'number'
  | 'boolean'
  | 'select'
  | 'upload'
  | 'array'
  | 'group';

export interface BlockFieldOption {
  label: string;
  value: string;
}

export interface BlockField {
  name: string;
  type: BlockFieldType;
  label?: string;
  required?: boolean;
  defaultValue?: any;
  options?: BlockFieldOption[];
  fields?: BlockField[];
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
