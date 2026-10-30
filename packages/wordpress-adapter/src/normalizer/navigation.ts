import type {
  NavigationDefinition,
  MenuLocationDefinition,
  MenuDefinition,
  MenuItemDefinition,
  WordPressAdapterOptions
} from '../types.js';
import { toSnakeCase, toTitleCase } from '../utils/formatting.js';

export function normalizeNavigation(
  navigation: any = {},
  options?: WordPressAdapterOptions
): NavigationDefinition {
  const locations: MenuLocationDefinition[] = [];
  const menus: MenuDefinition[] = [];

  const locationMappings: Array<{ specKey: string; locKey: string; label: string }> = [
    { specKey: 'primaryHeader', locKey: 'primary-header', label: 'Primary Header Navigation' },
    { specKey: 'secondaryHeader', locKey: 'secondary-header', label: 'Secondary Header Navigation' },
    { specKey: 'utilityHeader', locKey: 'utility-header', label: 'Utility Header Navigation' },
    { specKey: 'footer', locKey: 'footer', label: 'Footer Navigation' }
  ];

  for (const mapping of locationMappings) {
    const rawMenu = navigation[mapping.specKey];
    if (rawMenu && (rawMenu.items || rawMenu.links || Array.isArray(rawMenu))) {
      locations.push({
        key: mapping.locKey,
        description: mapping.label
      });

      const items = normalizeMenuItems(rawMenu.items || rawMenu.links || (Array.isArray(rawMenu) ? rawMenu : []));
      menus.push({
        locationKey: mapping.locKey,
        title: rawMenu.title || mapping.label,
        items
      });
    }
  }

  // Handle footer columns if specified as linkColumns
  if (navigation.footer?.linkColumns && Array.isArray(navigation.footer.linkColumns)) {
    navigation.footer.linkColumns.forEach((col: any, index: number) => {
      const colLocKey = `footer-column-${index + 1}`;
      locations.push({
        key: colLocKey,
        description: `Footer Column: ${col.title || index + 1}`
      });

      menus.push({
        locationKey: colLocKey,
        title: col.title || `Footer Column ${index + 1}`,
        items: normalizeMenuItems(col.links || col.items || [])
      });
    });
  }

  return {
    locations,
    menus
  };
}

function normalizeMenuItems(rawItems: any[] = []): MenuItemDefinition[] {
  return rawItems.map((item, index) => {
    const id = item.id || `menu-item-${index + 1}`;
    const title = item.label || item.title || toTitleCase(item.pageId || id);
    const url = item.href || item.url || (item.pageId ? `/${item.pageId.replace(/^page-/, '')}` : '#');
    const target = item.target || (item.isExternal ? '_blank' : '_self');

    const children = item.children || item.items ? normalizeMenuItems(item.children || item.items) : undefined;

    return {
      id,
      title,
      url,
      target,
      order: index,
      parentId: item.parentId,
      children
    };
  });
}
