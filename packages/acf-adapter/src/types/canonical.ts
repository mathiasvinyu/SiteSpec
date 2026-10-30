export interface CanonicalContentModel {
  version: string;
  generatedAt: string;
  entities: CanonicalEntityModel[];
}

export interface CanonicalEntityModel {
  id: string;                      // e.g. "service"
  name: string;                    // e.g. "Service"
  slug: string;                    // e.g. "service"
  description?: string;
  fieldGroup: CanonicalFieldGroup;
}

export interface CanonicalFieldGroup {
  key: string;                     // e.g. "group_sitespec_service"
  title: string;                   // e.g. "Service Fields"
  locationRules: CanonicalLocationRule[][];
  fields: CanonicalField[];
  position?: 'acf_after_title' | 'normal' | 'side';
  style?: 'default' | 'seamless';
  labelPlacement?: 'top' | 'left';
  instructionPlacement?: 'label' | 'field';
  active: boolean;
  provenance: {
    generator: string;
    sourceEntity: string;
    checksum?: string;
  };
}

export interface CanonicalLocationRule {
  param: 'post_type' | 'page_template' | 'taxonomy';
  operator: '==' | '!=';
  value: string;
}

export type CanonicalFieldType =
  | 'text'
  | 'textarea'
  | 'wysiwyg'
  | 'number'
  | 'true_false'
  | 'select'
  | 'image'
  | 'gallery'
  | 'file'
  | 'date_picker'
  | 'url'
  | 'email'
  | 'relationship'
  | 'post_object'
  | 'repeater'
  | 'group';

export interface BaseCanonicalField {
  key: string;                     // e.g. "field_service_title"
  name: string;                    // e.g. "title" (machine name)
  label: string;                   // e.g. "Title" (UI display)
  type: CanonicalFieldType;
  instructions?: string;
  required: boolean;
  defaultValue?: unknown;
}

export interface CanonicalTextField extends BaseCanonicalField {
  type: 'text';
  placeholder?: string;
  maxLength?: number;
  minLength?: number;
}

export interface CanonicalTextareaField extends BaseCanonicalField {
  type: 'textarea';
  placeholder?: string;
  rows?: number;
  maxLength?: number;
}

export interface CanonicalRichTextField extends BaseCanonicalField {
  type: 'wysiwyg';
  tabs?: 'all' | 'visual' | 'text';
  toolbar?: 'full' | 'basic';
  mediaUpload?: boolean;
}

export interface CanonicalNumberField extends BaseCanonicalField {
  type: 'number';
  min?: number;
  max?: number;
  step?: number;
}

export interface CanonicalBooleanField extends BaseCanonicalField {
  type: 'true_false';
  ui: boolean;                     // Render as switch toggle
  message?: string;
}

export interface CanonicalSelectField extends BaseCanonicalField {
  type: 'select';
  choices: Record<string, string>; // Value -> Label mapping
  multiple?: boolean;
  allowNull?: boolean;
  ui?: boolean;
}

export interface CanonicalMediaField extends BaseCanonicalField {
  type: 'image' | 'gallery' | 'file';
  returnFormat: 'array' | 'id' | 'url';
  library?: 'all' | 'uploadedTo';
  min?: number;                    // for gallery (min items)
  max?: number;                    // for gallery (max items)
  mimeTypes?: string[];            // for file
}

export interface CanonicalDateField extends BaseCanonicalField {
  type: 'date_picker';
  displayFormat: string;
  returnFormat: string;
  firstDay?: number;
}

export interface CanonicalUrlField extends BaseCanonicalField {
  type: 'url';
  placeholder?: string;
}

export interface CanonicalEmailField extends BaseCanonicalField {
  type: 'email';
  placeholder?: string;
}

export interface CanonicalRelationshipField extends BaseCanonicalField {
  type: 'relationship' | 'post_object';
  targetPostTypes: string[];       // e.g. ["testimonial"]
  cardinality: 'one_to_one' | 'one_to_many' | 'many_to_many';
  min?: number;
  max?: number;
  returnFormat: 'id' | 'object';
}

export interface CanonicalCompoundField extends BaseCanonicalField {
  type: 'group' | 'repeater';
  subFields: CanonicalField[];
  min?: number;                    // for repeater
  max?: number;                    // for repeater
  layout?: 'table' | 'block' | 'row';
  buttonLabel?: string;            // for repeater ("Add Row")
}

export type CanonicalField =
  | CanonicalTextField
  | CanonicalTextareaField
  | CanonicalRichTextField
  | CanonicalNumberField
  | CanonicalBooleanField
  | CanonicalSelectField
  | CanonicalMediaField
  | CanonicalDateField
  | CanonicalUrlField
  | CanonicalEmailField
  | CanonicalRelationshipField
  | CanonicalCompoundField;

