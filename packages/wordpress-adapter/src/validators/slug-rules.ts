export const WORDPRESS_RESERVED_POST_TYPES = new Set([
  'post',
  'page',
  'attachment',
  'revision',
  'nav_menu_item',
  'custom_css',
  'customize_changeset',
  'oembed_cache',
  'user_request',
  'wp_block',
  'wp_template',
  'wp_template_part',
  'wp_navigation',
  'action',
  'author',
  'order',
  'theme'
]);

export const WORDPRESS_RESERVED_TAXONOMIES = new Set([
  'type',
  'link_category',
  'post_format'
]);

export const CPT_MAX_KEY_LENGTH = 20;
export const TAXONOMY_MAX_KEY_LENGTH = 32;

export function isValidWordPressKey(key: string): boolean {
  return /^[a-z0-9_]+$/.test(key);
}

export function isReservedPostType(key: string): boolean {
  return WORDPRESS_RESERVED_POST_TYPES.has(key.toLowerCase());
}

export function isReservedTaxonomy(key: string): boolean {
  return WORDPRESS_RESERVED_TAXONOMIES.has(key.toLowerCase());
}

