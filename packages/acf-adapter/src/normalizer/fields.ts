import type {
  CanonicalField,
  CanonicalTextField,
  CanonicalTextareaField,
  CanonicalRichTextField,
  CanonicalNumberField,
  CanonicalBooleanField,
  CanonicalSelectField,
  CanonicalDateField,
  CanonicalUrlField,
  CanonicalEmailField,
  CanonicalMediaField,
} from '../types/canonical.js';
import { generateFieldKey, sanitizeFieldName, toSnakeCase } from '../compiler/naming.js';

/**
 * Normalizes choices array or record into Record<string, string>.
 */
export function normalizeChoices(options?: any[] | Record<string, string>): Record<string, string> {
  if (!options) return {};
  if (!Array.isArray(options)) {
    return options;
  }
  const result: Record<string, string> = {};
  for (const opt of options) {
    if (typeof opt === 'string') {
      const key = toSnakeCase(opt);
      result[key] = opt;
    } else if (typeof opt === 'object' && opt !== null) {
      const value = opt.value ?? opt.slug ?? opt.label;
      const label = opt.label ?? opt.name ?? String(value);
      result[toSnakeCase(String(value))] = String(label);
    }
  }
  return result;
}

/**
 * Normalizes raw SiteSpec field into CanonicalField.
 */
export function normalizeField(
  rawField: any,
  entitySlug: string,
  parentSlug?: string
): CanonicalField {
  const fieldName = sanitizeFieldName(rawField.name ?? rawField.id, entitySlug);
  const key = generateFieldKey(entitySlug, fieldName, parentSlug);
  const label = rawField.label ?? rawField.name ?? fieldName;
  const instructions = rawField.description ?? rawField.instructions ?? '';
  const required = Boolean(rawField.required);
  const defaultValue = rawField.default ?? rawField.defaultValue;

  const rawType = (rawField.type ?? 'text').toLowerCase();

  switch (rawType) {
    case 'text': {
      const f: CanonicalTextField = {
        key,
        name: fieldName,
        label,
        type: 'text',
        instructions,
        required,
        defaultValue,
        placeholder: rawField.placeholder,
        maxLength: rawField.maxLength ?? rawField.max_length,
        minLength: rawField.minLength ?? rawField.min_length,
      };
      return f;
    }

    case 'textarea': {
      const f: CanonicalTextareaField = {
        key,
        name: fieldName,
        label,
        type: 'textarea',
        instructions,
        required,
        defaultValue,
        placeholder: rawField.placeholder,
        rows: rawField.rows ?? 4,
        maxLength: rawField.maxLength ?? rawField.max_length,
      };
      return f;
    }

    case 'richtext':
    case 'wysiwyg': {
      const f: CanonicalRichTextField = {
        key,
        name: fieldName,
        label,
        type: 'wysiwyg',
        instructions,
        required,
        defaultValue,
        tabs: rawField.tabs ?? 'all',
        toolbar: rawField.toolbar ?? 'full',
        mediaUpload: rawField.mediaUpload !== false,
      };
      return f;
    }

    case 'number': {
      const f: CanonicalNumberField = {
        key,
        name: fieldName,
        label,
        type: 'number',
        instructions,
        required,
        defaultValue,
        min: rawField.min,
        max: rawField.max,
        step: rawField.step ?? 1,
      };
      return f;
    }

    case 'boolean':
    case 'true_false': {
      const f: CanonicalBooleanField = {
        key,
        name: fieldName,
        label,
        type: 'true_false',
        instructions,
        required,
        defaultValue,
        ui: true,
        message: rawField.message,
      };
      return f;
    }

    case 'select':
    case 'enum': {
      const choices = normalizeChoices(rawField.options ?? rawField.choices);
      const f: CanonicalSelectField = {
        key,
        name: fieldName,
        label,
        type: 'select',
        instructions,
        required,
        defaultValue,
        choices,
        multiple: Boolean(rawField.multiple),
        allowNull: rawField.allowNull !== false,
        ui: rawField.ui !== false,
      };
      return f;
    }

    case 'date':
    case 'date_picker': {
      const f: CanonicalDateField = {
        key,
        name: fieldName,
        label,
        type: 'date_picker',
        instructions,
        required,
        defaultValue,
        displayFormat: rawField.displayFormat ?? 'Y-m-d',
        returnFormat: rawField.returnFormat ?? 'Y-m-d',
        firstDay: rawField.firstDay ?? 1,
      };
      return f;
    }

    case 'url': {
      const f: CanonicalUrlField = {
        key,
        name: fieldName,
        label,
        type: 'url',
        instructions,
        required,
        defaultValue,
        placeholder: rawField.placeholder,
      };
      return f;
    }

    case 'email': {
      const f: CanonicalEmailField = {
        key,
        name: fieldName,
        label,
        type: 'email',
        instructions,
        required,
        defaultValue,
        placeholder: rawField.placeholder,
      };
      return f;
    }

    case 'image':
    case 'gallery':
    case 'file': {
      const f: CanonicalMediaField = {
        key,
        name: fieldName,
        label,
        type: rawType as 'image' | 'gallery' | 'file',
        instructions,
        required,
        defaultValue,
        returnFormat: rawField.returnFormat ?? 'array',
        library: rawField.library ?? 'all',
        min: rawField.min ?? rawField.minItems,
        max: rawField.max ?? rawField.maxItems,
        mimeTypes: rawField.mimeTypes,
      };
      return f;
    }

    default: {
      // Default fallback to text field
      const f: CanonicalTextField = {
        key,
        name: fieldName,
        label,
        type: 'text',
        instructions,
        required,
        defaultValue,
      };
      return f;
    }
  }
}

