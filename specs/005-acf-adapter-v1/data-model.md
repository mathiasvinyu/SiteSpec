# Data Model: Intermediate Content Model (`ACF-IR`)

## 1. Overview

To uphold the core doctrine **"CMS platforms are implementation adapters"** and ensure **"No generated CMS configuration may become the source of truth"**, the ACF Adapter introduces a two-stage compilation pipeline:

```
SiteSpec (Canonical AST)
       ↓
Canonical Content Model (Intermediate Representation: IR)
       ↓
ACF Renderer (ACF JSON / PHP)
```

The Intermediate Content Model isolates entity schema normalization, validation logic, and relational cardinality from ACF-specific syntax and file formats.

---

## 2. Canonical Content Model Schema (`types.ts`)

```typescript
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
```

---

## 3. ACF Native JSON Target Schema (`acf-json`)

```typescript
export interface AcfJsonFieldGroup {
  key: string;                     // "group_sitespec_service"
  title: string;                   // "Service Fields"
  fields: AcfJsonField[];
  location: Array<Array<{
    param: string;
    operator: string;
    value: string;
  }>>;
  menu_order: number;
  position: string;
  style: string;
  label_placement: string;
  instruction_placement: string;
  hide_on_screen: string[];
  active: boolean;
  description: string;
  show_in_rest: boolean;
}

export interface AcfJsonField {
  key: string;                     // "field_service_title"
  label: string;
  name: string;
  type: string;
  instructions: string;
  required: number;                // 0 or 1
  conditional_logic: number;
  wrapper: {
    width: string;
    class: string;
    id: string;
  };
  default_value?: unknown;
  placeholder?: string;
  sub_fields?: AcfJsonField[];     // for repeater/group
  min?: number;
  max?: number;
  post_type?: string[];            // for relationship/post_object
  choices?: Record<string, string>;// for select
  return_format?: string;
  [key: string]: unknown;
}
```

---

## 4. Normalization Rules & Invariants

1. **Deterministic Keys**:
   - Every `AcfJsonFieldGroup.key` is strictly `group_sitespec_${entity_slug}`.
   - Every `AcfJsonField.key` is strictly `field_${entity_slug}_${field_name}`.
   - Nested sub-fields: `field_${entity_slug}_${parent_name}_${child_name}`.
2. **Deterministic Naming**:
   - Field `name` matches sanitized `snake_case` of the SiteSpec field name.
   - Reserved name collision prevention: If `name` matches a WordPress core column (`post_title`, `post_content`, `post_excerpt`, `ID`), it is prefixed with `cf_${name}`.
3. **Compound Structure Limit**:
   - Maximum nesting depth = 2.
   - Attempting to nest a repeater inside another repeater results in a validation exception during the IR normalization step.
4. **Idempotence**:
   - Multiple compilation passes of identical SiteSpec data yield byte-for-byte identical output.

