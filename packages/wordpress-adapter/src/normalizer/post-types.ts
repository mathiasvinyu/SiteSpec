import type { CPTDefinition, CPTLabels, WordPressAdapterOptions } from '../types.js';
import { toSnakeCase, toKebabCase, toTitleCase, singularize, pluralize } from '../utils/formatting.js';

export function normalizeCPTs(
  entities: any[] = [],
  options?: WordPressAdapterOptions
): CPTDefinition[] {
  return entities.map((entity) => {
    const rawKey = toSnakeCase(entity.name || entity.id);
    const key = options?.prefix ? `${options.prefix}_${rawKey}` : rawKey;
    const singular = singularize(entity.name || entity.id);
    const plural = pluralize(singular);
    const singularTitle = toTitleCase(singular);
    const pluralTitle = toTitleCase(plural);

    const labels: CPTLabels = {
      name: pluralTitle,
      singularName: singularTitle,
      menuName: pluralTitle,
      nameAdminBar: singularTitle,
      addNew: 'Add New',
      addNewItem: `Add New ${singularTitle}`,
      newItem: `New ${singularTitle}`,
      editItem: `Edit ${singularTitle}`,
      viewItem: `View ${singularTitle}`,
      allItems: `All ${pluralTitle}`,
      searchItems: `Search ${pluralTitle}`,
      parentItemColon: entity.hierarchical ? `Parent ${singularTitle}:` : undefined,
      notFound: `No ${plural.toLowerCase()} found`,
      notFoundInTrash: `No ${plural.toLowerCase()} found in Trash`
    };

    const isHierarchical = Boolean(entity.hierarchical);
    const supports = ['title', 'editor', 'thumbnail', 'excerpt', 'revisions'];
    if (isHierarchical) {
      supports.push('page-attributes');
    }

    const slug = toKebabCase(entity.slug || plural);

    const hasArchive = typeof entity.hasArchive === 'string'
      ? entity.hasArchive
      : (entity.hasArchive !== false ? slug : false);

    return {
      key,
      sourceEntityId: entity.id,
      labels,
      description: entity.description || `${pluralTitle} custom post type`,
      public: true,
      hierarchical: isHierarchical,
      hasArchive,
      rewrite: {
        slug,
        withFront: false,
        hierarchical: isHierarchical
      },
      supports,
      showInRest: true,
      restBase: slug,
      menuIcon: entity.icon || 'dashicons-admin-post'
    };
  });
}
