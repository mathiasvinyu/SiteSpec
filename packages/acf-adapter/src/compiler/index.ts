import type { CanonicalContentModel, CanonicalField } from '../types/canonical.js';
import type { AcfJsonFieldGroup, AcfJsonField } from '../types/acf.js';
import { buildLocationRules } from './location.js';

export function compileField(field: CanonicalField): AcfJsonField {
  const base: AcfJsonField = {
    key: field.key,
    label: field.label,
    name: field.name,
    type: field.type,
    instructions: field.instructions ?? '',
    required: field.required ? 1 : 0,
    conditional_logic: 0,
    wrapper: {
      width: '',
      class: '',
      id: '',
    },
    default_value: field.defaultValue ?? '',
  };

  switch (field.type) {
    case 'text':
      return {
        ...base,
        placeholder: field.placeholder ?? '',
        maxlength: field.maxLength ?? '',
      };

    case 'textarea':
      return {
        ...base,
        placeholder: field.placeholder ?? '',
        rows: field.rows ?? 4,
        maxlength: field.maxLength ?? '',
      };

    case 'wysiwyg':
      return {
        ...base,
        tabs: field.tabs ?? 'all',
        toolbar: field.toolbar ?? 'full',
        media_upload: field.mediaUpload ? 1 : 0,
      };

    case 'number':
      return {
        ...base,
        min: field.min ?? '',
        max: field.max ?? '',
        step: field.step ?? 1,
      };

    case 'true_false':
      return {
        ...base,
        ui: field.ui ? 1 : 0,
        message: field.message ?? '',
        default_value: field.defaultValue ? 1 : 0,
      };

    case 'select':
      return {
        ...base,
        choices: field.choices,
        multiple: field.multiple ? 1 : 0,
        allow_null: field.allowNull ? 1 : 0,
        ui: field.ui ? 1 : 0,
      };

    case 'date_picker':
      return {
        ...base,
        display_format: field.displayFormat,
        return_format: field.returnFormat,
        first_day: field.firstDay ?? 1,
      };

    case 'url':
    case 'email':
      return {
        ...base,
        placeholder: field.placeholder ?? '',
      };

    case 'image':
    case 'file':
      return {
        ...base,
        return_format: field.returnFormat,
        library: field.library ?? 'all',
        mime_types: field.mimeTypes ? field.mimeTypes.join(',') : '',
      };

    case 'gallery':
      return {
        ...base,
        return_format: field.returnFormat,
        library: field.library ?? 'all',
        min: field.min ?? '',
        max: field.max ?? '',
      };

    case 'group':
    case 'repeater': {
      const subFields = (field.subFields ?? []).map((sf) => compileField(sf));
      const res: AcfJsonField = {
        ...base,
        sub_fields: subFields,
        layout: field.layout ?? (field.type === 'repeater' ? 'table' : 'block'),
      };
      if (field.type === 'repeater') {
        res.min_rows = field.min ?? 0;
        res.max_rows = field.max ?? 0;
        res.button_label = field.buttonLabel ?? 'Add Row';
      }
      return res;
    }

    case 'relationship':
    case 'post_object':
      return {
        ...base,
        post_type: field.targetPostTypes ?? [],
        multiple: field.cardinality === 'one_to_one' ? 0 : 1,
        return_format: field.returnFormat ?? 'id',
        max: field.max ?? '',
      };

    default:
      return base;
  }
}

export function compileContentModelToACF(model: CanonicalContentModel): AcfJsonFieldGroup[] {
  return model.entities.map((entity) => {
    const group = entity.fieldGroup;
    return {
      key: group.key,
      title: group.title,
      fields: group.fields.map((f) => compileField(f)),
      location: buildLocationRules(entity.slug, group.locationRules),
      menu_order: 0,
      position: group.position ?? 'normal',
      style: group.style ?? 'default',
      label_placement: group.labelPlacement ?? 'top',
      instruction_placement: group.instructionPlacement ?? 'label',
      hide_on_screen: [],
      active: true,
      description: `DO NOT EDIT DIRECTLY. Generated deterministically by @sitespec/acf-adapter from SiteSpec entity '${entity.slug}'. Any manual changes in WP Admin will be overwritten on regeneration.`,
      show_in_rest: true,
    };
  });
}

