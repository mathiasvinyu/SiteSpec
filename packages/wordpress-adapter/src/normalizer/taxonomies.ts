import type { TaxonomyDefinition, TaxonomyLabels, WordPressAdapterOptions } from '../types.js';
import { toSnakeCase, toKebabCase, toTitleCase, singularize, pluralize } from '../utils/formatting.js';

export function normalizeTaxonomies(
  taxonomies: any[] = [],
  cptMap: Map<string, string>,
  options?: WordPressAdapterOptions
): TaxonomyDefinition[] {
  return taxonomies.map((tax) => {
    const rawKey = toSnakeCase(tax.name || tax.id);
    const isBuiltIn = rawKey === 'category' || rawKey === 'post_tag';
    const key = isBuiltIn ? rawKey : (options?.prefix ? `${options.prefix}_${rawKey}` : rawKey);

    const singular = singularize(tax.name || tax.id);
    const plural = pluralize(singular);
    const singularTitle = toTitleCase(singular);
    const pluralTitle = toTitleCase(plural);

    const labels: TaxonomyLabels = {
      name: pluralTitle,
      singularName: singularTitle,
      searchItems: `Search ${pluralTitle}`,
      allItems: `All ${pluralTitle}`,
      parentItem: tax.hierarchical ? `Parent ${singularTitle}` : undefined,
      parentItemColon: tax.hierarchical ? `Parent ${singularTitle}:` : undefined,
      editItem: `Edit ${singularTitle}`,
      updateItem: `Update ${singularTitle}`,
      addNewItem: `Add New ${singularTitle}`,
      newItemName: `New ${singularTitle} Name`,
      menuName: pluralTitle
    };

    const appliesTo = tax.appliesTo ?? tax.entities ?? [];
    const objectTypes = appliesTo.map((ref: string) => cptMap.get(ref) || toSnakeCase(ref));

    const isHierarchical = Boolean(tax.hierarchical ?? true);
    const slug = toKebabCase(tax.slug || rawKey);

    return {
      key,
      sourceTaxonomyId: tax.id,
      objectTypes,
      isBuiltIn,
      labels,
      description: tax.description || `${pluralTitle} taxonomy`,
      hierarchical: isHierarchical,
      public: true,
      showUi: true,
      showAdminColumn: true,
      showInRest: true,
      restBase: slug,
      rewrite: {
        slug,
        hierarchical: isHierarchical,
        withFront: false
      }
    };
  });
}

