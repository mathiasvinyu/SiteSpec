/**
 * WordPress core post fields and ACF internal keys to avoid collisions.
 */
export const WP_RESERVED_FIELD_NAMES = new Set([
  'post_title',
  'post_content',
  'post_excerpt',
  'post_date',
  'post_date_gmt',
  'post_status',
  'post_name',
  'post_modified',
  'post_modified_gmt',
  'post_parent',
  'post_type',
  'post_mime_type',
  'comment_count',
  'comment_status',
  'ping_status',
  'to_ping',
  'pinged',
  'guid',
  'menu_order',
  'id',
  'ID',
]);

/**
 * Converts a string into sanitized snake_case.
 */
export function toSnakeCase(str: string): string {
  return str
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^a-zA-Z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .toLowerCase()
    .replace(/^_|_$/g, '');
}

/**
 * Sanitizes a field machine name and avoids reserved WordPress collisions.
 */
export function sanitizeFieldName(name: string, entitySlug?: string): string {
  const snake = toSnakeCase(name);
  if (WP_RESERVED_FIELD_NAMES.has(snake) || WP_RESERVED_FIELD_NAMES.has(name)) {
    return entitySlug ? `${toSnakeCase(entitySlug)}_${snake}` : `cf_${snake}`;
  }
  return snake;
}

/**
 * Generates a deterministic ACF field group key.
 */
export function generateGroupKey(entitySlug: string, prefix = 'group_sitespec_'): string {
  return `${prefix}${toSnakeCase(entitySlug)}`;
}

/**
 * Generates a deterministic ACF field key.
 */
export function generateFieldKey(entitySlug: string, fieldSlug: string, parentSlug?: string, prefix = 'field_'): string {
  const parts = [toSnakeCase(entitySlug)];
  if (parentSlug) {
    parts.push(toSnakeCase(parentSlug));
  }
  parts.push(toSnakeCase(fieldSlug));
  return `${prefix}${parts.join('_')}`;
}

