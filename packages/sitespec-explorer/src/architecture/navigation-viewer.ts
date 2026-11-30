import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Obj) : {});
const objs = (v: unknown): Obj[] => (Array.isArray(v) ? v.map(obj) : []);
const str = (v: unknown): string => (typeof v === "string" ? v : "");

interface NavEntry {
  label: string;
  target: string;
  children: NavEntry[];
}

interface NavMenu {
  name: string;
  entries: NavEntry[];
}

const PLACEMENT_NAME: Record<string, string> = {
  primaryHeader: "Primary Header",
  footerColumns: "Footer Navigation",
  footer: "Footer Navigation",
  utility: "Utility Menu",
  mobile: "Mobile Menu"
};

function readEntries(items: Obj[], pathOf: Map<string, string>): NavEntry[] {
  return items.map((item) => {
    const pageId = str(item.pageId);
    const target = pageId ? pathOf.get(pageId) ?? `Missing page: ${pageId}` : str(item.path) || str(item.url) || str(item.href) || (item.targetType === "group" ? "" : "No target");
    return {
      label: str(item.label) || str(item.title) || str(item.name) || "Untitled",
      target,
      children: readEntries(objs(item.children), pathOf)
    };
  });
}

/**
 * Reads the menus a document defines. A SiteSpec keeps an array of menus, each with a placement and nested
 * items that point at pages by id; the legacy blueprint format keeps `{ primary, footer }` lists.
 */
export function readNavigationMenus(doc: Obj): NavMenu[] {
  const pathOf = new Map<string, string>();
  for (const page of objs(doc.pages)) if (str(page.id)) pathOf.set(str(page.id), str(page.path));

  if (Array.isArray(doc.navigation)) {
    return objs(doc.navigation).map((menu) => ({
      name: str(menu.name) || PLACEMENT_NAME[str(menu.placement)] || str(menu.placement) || "Menu",
      entries: readEntries(objs(menu.items), pathOf)
    }));
  }

  const legacy = obj(doc.navigation);
  return [
    { name: "Primary Header", entries: readEntries(objs(legacy.primary), pathOf) },
    { name: "Footer Navigation", entries: readEntries(objs(legacy.footer), pathOf) }
  ];
}

const renderEntry = (entry: NavEntry, depth: number): string => `
  <div style="display: flex; justify-content: space-between; padding: 6px 10px; margin-left: ${depth * 16}px; background: var(--bg-primary); border-radius: 4px; font-size: 13px;">
    <span style="font-weight: ${depth === 0 ? 600 : 400};">${escapeHtml(entry.label)}</span>
    <span style="color: var(--text-muted);">${escapeHtml(entry.target)}</span>
  </div>
  ${entry.children.map((c) => renderEntry(c, depth + 1)).join("")}`;

const countEntries = (entries: NavEntry[]): number => entries.reduce((n, e) => n + 1 + countEntries(e.children), 0);

export function renderNavigationViewer(context: VisualizationContext): string {
  const archDoc = (context.blueprints.architecture || context.blueprints.siteSpec || {}) as Obj;
  const menus = readNavigationMenus(archDoc);

  return `
    <div class="card" data-navigation>
      <h3 class="card-title">Navigation Menus</h3>
      ${menus.length === 0 ? `<div style="font-size: 12px; color: var(--text-muted);">No navigation defined</div>` : menus.map((menu) => `
      <div style="margin-bottom: 16px;">
        <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px;">
          ${escapeHtml(menu.name)} (${countEntries(menu.entries)})
        </div>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          ${menu.entries.length > 0 ? menu.entries.map((e) => renderEntry(e, 0)).join("") : `<div style="font-size: 12px; color: var(--text-muted);">No ${escapeHtml(menu.name.toLowerCase())} items defined</div>`}
        </div>
      </div>`).join("")}
    </div>
  `;
}
