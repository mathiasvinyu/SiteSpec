import { isMap, isSeq, type Document } from "yaml";
import { SpecEditor, type EditProblem } from "../blueprint/spec-editor.js";
import { buildProjectModel, collectAssetReferences } from "./project-model.js";
import { StudioEditError, unwrapEdit } from "./edit-errors.js";
import {
  buildSectionInstance,
  resolveDefaultTargetPageId,
  slugifyKebab,
  uniqueKebabId
} from "./section-catalog.js";

/** Sign-off is only ever recorded here, so it always names a person and always follows a real readiness check. */
export class NotReadyError extends Error {
  constructor(
    message: string,
    public readonly problems: EditProblem[]
  ) {
    super(message);
  }
}

export class ActionInputError extends Error {
  constructor(
    message: string,
    public readonly status = 400,
    public readonly code = "BAD_REQUEST"
  ) {
    super(message);
  }
}

export interface ApproveOptions {
  approvedBy: string;
  ifMatch?: string;
}

export interface AddPageOptions {
  title: string;
  path?: string;
  purpose?: string;
  rationale?: string;
  inPrimaryNav?: boolean;
  audienceIds?: string[];
  goalIds?: string[];
  evidenceIds?: string[];
  sectionTypes?: string[];
  ifMatch?: string;
  confirmRevokeApproval?: boolean;
}

export interface RemovePageOptions {
  pageId: string;
  ifMatch?: string;
  confirmRevokeApproval?: boolean;
}

export interface SetPagePrimaryNavOptions {
  pageId: string;
  include: boolean;
  ifMatch?: string;
  confirmRevokeApproval?: boolean;
}

export interface AddSectionOptions {
  pageId: string;
  componentType: string;
  ifMatch?: string;
  confirmRevokeApproval?: boolean;
}

/** Stages whose checks must all hold before anyone can sign the project off. Publish depends on the sign-off itself. */
const BEFORE_APPROVAL = new Set(["brief", "research", "structure", "design", "build", "review"]);

export function approveProject(specFile: string, options: ApproveOptions): { etag: string; approvedBy: string; approvedAt: string } {
  const approvedBy = String(options.approvedBy ?? "").trim();
  if (approvedBy.length < 2 || approvedBy.length > 120) {
    throw new NotReadyError("Sign-off must name the person approving it.", [{ message: "approvedBy must be 2 to 120 characters, for example a name and role." }]);
  }

  const model = buildProjectModel(specFile);
  if (model.lifecycle === "approved") {
    throw new StudioEditError({ ok: false, code: "CONFLICT", message: "This specification is already approved." });
  }

  const open = model.stages
    .filter((s) => BEFORE_APPROVAL.has(s.id))
    .flatMap((s) => s.checks.map((c) => ({ stage: s.title, ...c })))
    .filter((c) => !c.pass && c.id !== "approved");
  if (open.length > 0) {
    throw new NotReadyError(
      "The project is not ready to approve yet.",
      open.map((c) => ({ message: `${c.stage}: ${c.label}${c.detail ? ` (${c.detail})` : ""}`, path: c.action?.path }))
    );
  }

  const approvedAt = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  const result = unwrapEdit(
    new SpecEditor(specFile).mutate(
      (doc) => {
        doc.setIn(["metadata", "status"], "approved");
        doc.setIn(["metadata", "approval"], { approvedBy, approvedAt });
      },
      { ifMatch: options.ifMatch }
    )
  );
  return { etag: result.etag, approvedBy, approvedAt };
}

function normalizePagePath(rawPath: string | undefined, fallbackSlug: string): string {
  const trimmed = String(rawPath ?? "").trim().toLowerCase();
  if (!trimmed) return `/${fallbackSlug}`;
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const collapsed = withSlash.replace(/\/+/g, "/");
  return collapsed.length > 1 ? collapsed.replace(/\/+$/, "") : collapsed;
}

function buildSeoDescription(title: string, purpose: string, siteName: string): string {
  const base = purpose.trim() || `${title} on ${siteName || "this site"}.`;
  if (base.length >= 50 && base.length <= 160) return base;
  if (base.length > 160) return `${base.slice(0, 156).trimEnd()}...`;
  const padded = `${base.replace(/\.$/, "")}. Clear overview of ${title.toLowerCase()} tailored to visitor needs and next steps.`;
  return padded.length <= 160 ? padded : padded.slice(0, 157).trimEnd() + "...";
}

function collectNavItemIds(items: any[]): string[] {
  const ids: string[] = [];
  for (const item of items) {
    if (item && typeof item.id === "string") ids.push(item.id);
    if (Array.isArray(item?.children)) ids.push(...collectNavItemIds(item.children));
  }
  return ids;
}

function pruneNavItemsForPage(items: any[], pageId: string): any[] {
  const kept: any[] = [];
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    if (item.targetType === "page" && item.pageId === pageId) continue;
    if (Array.isArray(item.children)) {
      const nextChildren = pruneNavItemsForPage(item.children, pageId);
      if (item.targetType === "group" && nextChildren.length === 0) continue;
      kept.push({ ...item, children: nextChildren });
    } else {
      kept.push(item);
    }
  }
  return kept;
}

function getTemplateRegions(spec: Record<string, any>, templateId: string): Set<string> | undefined {
  const templates = Array.isArray(spec.pageTemplates) ? (spec.pageTemplates as Array<Record<string, any>>) : [];
  const tpl = templates.find((t) => t.id === templateId);
  if (!tpl || !Array.isArray(tpl.regions)) return undefined;
  return new Set(tpl.regions.map((r: any) => String(r.id)));
}

function toPlainArray(node: unknown): any[] {
  if (Array.isArray(node)) return node;
  if (node && typeof (node as { toJSON?: () => unknown }).toJSON === "function") {
    const val = (node as { toJSON: () => unknown }).toJSON();
    return Array.isArray(val) ? val : [];
  }
  return [];
}

function findPrimaryNavIndex(doc: Document): number {
  const navSeq = doc.getIn(["navigation"], true);
  if (!isSeq(navSeq) || navSeq.items.length === 0) return -1;
  const idx = navSeq.items.findIndex((n) => isMap(n) && n.get("placement") === "primaryHeader");
  return idx !== -1 ? idx : 0;
}

export function addPage(
  specFile: string,
  options: AddPageOptions
): { pageId: string; path: string; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const title = String(options.title ?? "").trim();
  if (title.length < 1 || title.length > 120) {
    throw new ActionInputError("Give the new page a title (1 to 120 characters).");
  }

  const editor = new SpecEditor(specFile);
  const { spec } = editor.read();
  const existingPages = Array.isArray(spec.pages) ? (spec.pages as Array<Record<string, any>>) : [];
  const defaultSlug = slugifyKebab(title, "page");
  const normalizedPath = normalizePagePath(options.path, defaultSlug);

  if (normalizedPath === "/") {
    throw new ActionInputError('Path "/" is reserved for the homepage. Choose another path such as "/services".');
  }
  if (!/^\/[a-z0-9]+(?:[-/][a-z0-9]+)*$/.test(normalizedPath)) {
    throw new ActionInputError('Page path must start with "/" and use lowercase letters, numbers, hyphens, or slashes (for example "/services").');
  }
  if (existingPages.some((p) => String(p.path ?? "").toLowerCase() === normalizedPath)) {
    throw new ActionInputError(`A page already exists at path "${normalizedPath}". Choose a different path.`, 409, "DUPLICATE_PATH");
  }

  const slug = slugifyKebab(normalizedPath.replace(/^\//, "").replace(/\//g, "-"), "page");
  const pageId = uniqueKebabId(`page-${slug}`, existingPages.map((p) => String(p.id)));
  const templates = Array.isArray(spec.pageTemplates) ? (spec.pageTemplates as Array<Record<string, any>>) : [];
  const templateId = templates[0]?.id ? String(templates[0].id) : "tpl-standard-marketing";
  const allowedRegions = getTemplateRegions(spec, templateId);
  const purpose = String(options.purpose ?? "").trim();
  const rationale = String(options.rationale ?? "").trim();
  const siteName = String(spec.site?.name ?? "").trim();

  const defaultTargetPageId = resolveDefaultTargetPageId(spec);
  const firstFormId = Array.isArray(spec.forms) && spec.forms[0]?.id ? String(spec.forms[0].id) : undefined;
  const starterSection = buildSectionInstance("page-header", {
    pageSlug: slug,
    existingSectionIds: [],
    targetPageId: defaultTargetPageId,
    allowedRegions
  });
  (starterSection.props as Record<string, unknown>).headline = title;
  (starterSection.props as Record<string, unknown>).subheadline = purpose || `Overview of ${title}.`;

  const sections: Array<Record<string, unknown>> = [starterSection];
  const usedSectionIds: string[] = [String(starterSection.id)];
  if (Array.isArray(options.sectionTypes)) {
    for (const rawType of options.sectionTypes) {
      const componentType = String(rawType ?? "").trim();
      if (!componentType || componentType === "page-header") continue;
      try {
        const extra = buildSectionInstance(componentType, {
          pageSlug: slug,
          existingSectionIds: usedSectionIds,
          targetPageId: defaultTargetPageId,
          firstFormId,
          allowedRegions
        });
        sections.push(extra);
        usedSectionIds.push(String(extra.id));
      } catch (err) {
        throw new ActionInputError((err as Error).message, 400, "UNSUPPORTED_SECTION");
      }
    }
  }

  const newPage: Record<string, unknown> = {
    id: pageId,
    slug,
    path: normalizedPath,
    isHome: false,
    kind: "static",
    title,
    templateId,
    ...(purpose ? { purpose } : {}),
    ...(rationale ? { rationale } : {}),
    ...(Array.isArray(options.audienceIds) && options.audienceIds.length > 0 ? { audienceIds: options.audienceIds } : {}),
    ...(Array.isArray(options.goalIds) && options.goalIds.length > 0 ? { goalIds: options.goalIds } : {}),
    ...(Array.isArray(options.evidenceIds) && options.evidenceIds.length > 0 ? { evidenceIds: options.evidenceIds } : {}),
    seo: {
      title: siteName ? `${title} | ${siteName}` : title,
      description: buildSeoDescription(title, purpose, siteName),
      canonicalStrategy: "self"
    },
    sections
  };

  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        const pagesSeq = doc.getIn(["pages"], true);
        if (!isSeq(pagesSeq)) throw new ActionInputError("Specification pages list is missing.");
        pagesSeq.add(doc.createNode(newPage));

        if (options.inPrimaryNav !== false) {
          const navIdx = findPrimaryNavIndex(doc);
          if (navIdx !== -1) {
            const itemsSeq = doc.getIn(["navigation", navIdx, "items"], true);
            if (isSeq(itemsSeq)) {
              const existingNavIds = collectNavItemIds(toPlainArray(itemsSeq));
              const navItemId = uniqueKebabId(`nav-item-${slug}`, existingNavIds);
              itemsSeq.add(
                doc.createNode({
                  id: navItemId,
                  label: title,
                  targetType: "page",
                  pageId
                })
              );
            }
          }
        }
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    pageId,
    path: normalizedPath,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}

export function removePage(
  specFile: string,
  options: RemovePageOptions
): { pageId: string; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const pageId = String(options.pageId ?? "").trim();
  if (!pageId) throw new ActionInputError("Specify the pageId to remove.");

  const editor = new SpecEditor(specFile);
  const { spec } = editor.read();
  const pages = Array.isArray(spec.pages) ? (spec.pages as Array<Record<string, any>>) : [];
  const target = pages.find((p) => p.id === pageId);
  if (!target) throw new ActionInputError(`No page with id "${pageId}" exists.`, 404, "NOT_FOUND");
  if (target.isHome || target.path === "/") {
    throw new ActionInputError("The homepage cannot be removed.", 422, "CANNOT_REMOVE_HOME");
  }
  if (pages.length <= 1) {
    throw new ActionInputError("Cannot remove the last remaining page.", 422, "CANNOT_REMOVE_LAST_PAGE");
  }
  const homePage = pages.find((p) => p.isHome) ?? pages.find((p) => p.id !== pageId)!;

  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        const pagesSeq = doc.getIn(["pages"], true);
        if (!isSeq(pagesSeq)) throw new ActionInputError("Specification pages list is missing.");
        const idx = pagesSeq.items.findIndex((item) => isMap(item) && item.get("id") === pageId);
        if (idx === -1) throw new ActionInputError(`No page with id "${pageId}" exists.`, 404, "NOT_FOUND");
        pagesSeq.items.splice(idx, 1);

        // Clean up any navigation links targeting this page so navigation never retains dangling refs.
        const navs = toPlainArray(doc.getIn(["navigation"], true));
        navs.forEach((nav, nIdx) => {
          const items = Array.isArray(nav?.items) ? nav.items : [];
          const pruned = pruneNavItemsForPage(items, pageId);
          if (pruned.length === 0) {
            pruned.push({
              id: uniqueKebabId(`nav-item-${slugifyKebab(String(homePage.slug || "home"))}`, []),
              label: String(homePage.title || "Home"),
              targetType: "page",
              pageId: String(homePage.id)
            });
          }
          if (JSON.stringify(pruned) !== JSON.stringify(items)) {
            doc.setIn(["navigation", nIdx, "items"], pruned);
          }
        });
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    pageId,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}

export function reorderPages(
  specPath: string,
  input: { from: number; to: number },
  options: { ifMatch?: string; confirmRevokeApproval?: boolean } = {}
): { from: number; to: number; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const from = Number(input.from);
  const to = Number(input.to);
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0) {
    throw new ActionInputError("Specify valid integer from and to indices to reorder pages.");
  }
  const editor = new SpecEditor(specPath);
  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        const pagesSeq = doc.getIn(["pages"], true);
        if (!isSeq(pagesSeq)) throw new ActionInputError("Specification pages list is missing.");
        if (from >= pagesSeq.items.length || to >= pagesSeq.items.length) {
          throw new ActionInputError("Page reorder index is out of range.");
        }
        const [moved] = pagesSeq.items.splice(from, 1);
        pagesSeq.items.splice(to, 0, moved);

        // Sync all navigation menus (header, footer, etc.) to match the new page order
        const orderMap = new Map<string, number>();
        pagesSeq.items.forEach((item, idx) => {
          if (isMap(item)) {
            const id = item.get("id");
            if (typeof id === "string") orderMap.set(id, idx);
          }
        });

        const navs = toPlainArray(doc.getIn(["navigation"], true));
        navs.forEach((nav, nIdx) => {
          const items: Array<Record<string, any>> = Array.isArray(nav?.items) ? nav.items : [];
          if (items.length <= 1) return;
          const sorted = items
            .map((item, origIdx) => ({ item, origIdx }))
            .sort((a, b) => {
              const rankA = a.item?.pageId && orderMap.has(String(a.item.pageId)) ? orderMap.get(String(a.item.pageId))! : 10_000 + a.origIdx;
              const rankB = b.item?.pageId && orderMap.has(String(b.item.pageId)) ? orderMap.get(String(b.item.pageId))! : 10_000 + b.origIdx;
              return rankA - rankB;
            })
            .map((entry) => entry.item);
          if (JSON.stringify(sorted) !== JSON.stringify(items)) {
            doc.setIn(["navigation", nIdx, "items"], sorted);
          }
        });
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    from,
    to,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}

export function setPagePrimaryNav(
  specFile: string,
  options: SetPagePrimaryNavOptions
): { pageId: string; inPrimaryNav: boolean; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const pageId = String(options.pageId ?? "").trim();
  if (!pageId) throw new ActionInputError("Specify the pageId to update in navigation.");

  const editor = new SpecEditor(specFile);
  const { spec } = editor.read();
  const pages = Array.isArray(spec.pages) ? (spec.pages as Array<Record<string, any>>) : [];
  const page = pages.find((p) => p.id === pageId);
  if (!page) throw new ActionInputError(`No page with id "${pageId}" exists.`, 404, "NOT_FOUND");

  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        const navIdx = findPrimaryNavIndex(doc);
        if (navIdx === -1) throw new ActionInputError("No primary navigation is configured in this specification.");
        const currentItems = toPlainArray(doc.getIn(["navigation", navIdx, "items"], true));

        if (options.include) {
          const already = currentItems.some((item) => item?.targetType === "page" && item?.pageId === pageId);
          if (!already) {
            const existingNavIds = collectNavItemIds(currentItems);
            const navItemId = uniqueKebabId(`nav-item-${slugifyKebab(String(page.slug || page.title || "page"))}`, existingNavIds);
            const itemsSeq = doc.getIn(["navigation", navIdx, "items"], true);
            if (isSeq(itemsSeq)) {
              itemsSeq.add(
                doc.createNode({
                  id: navItemId,
                  label: String(page.title || page.id),
                  targetType: "page",
                  pageId
                })
              );
            }
          }
        } else {
          const pruned = pruneNavItemsForPage(currentItems, pageId);
          if (pruned.length === 0) {
            throw new ActionInputError("Primary navigation must contain at least one link. Add another page to navigation first.", 422, "NAV_MIN_ITEMS");
          }
          doc.setIn(["navigation", navIdx, "items"], pruned);
        }
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    pageId,
    inPrimaryNav: options.include,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}

export function addSectionToPage(
  specFile: string,
  options: AddSectionOptions
): { pageId: string; sectionId: string; componentType: string; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const pageId = String(options.pageId ?? "").trim();
  const componentType = String(options.componentType ?? "").trim();
  if (!pageId) throw new ActionInputError("Specify the pageId to add a section to.");
  if (!componentType) throw new ActionInputError("Choose a canonical section type to add.");

  const editor = new SpecEditor(specFile);
  const { spec } = editor.read();
  const pages = Array.isArray(spec.pages) ? (spec.pages as Array<Record<string, any>>) : [];
  const pageIndex = pages.findIndex((p) => p.id === pageId);
  if (pageIndex === -1) throw new ActionInputError(`No page with id "${pageId}" exists.`, 404, "NOT_FOUND");
  const page = pages[pageIndex];

  const existingSectionIds = Array.isArray(page.sections) ? page.sections.map((s: any) => String(s.id)) : [];
  const allowedRegions = getTemplateRegions(spec, String(page.templateId ?? ""));
  const firstFormId = Array.isArray(spec.forms) && spec.forms[0]?.id ? String(spec.forms[0].id) : undefined;
  const targetPageId = resolveDefaultTargetPageId(spec, pageId);

  let section: Record<string, unknown>;
  try {
    section = buildSectionInstance(componentType, {
      pageSlug: String(page.slug || page.id),
      existingSectionIds,
      targetPageId,
      firstFormId,
      allowedRegions
    });
  } catch (err) {
    throw new ActionInputError((err as Error).message, 400, "UNSUPPORTED_SECTION");
  }

  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        const sectionsSeq = doc.getIn(["pages", pageIndex, "sections"], true);
        if (!isSeq(sectionsSeq)) throw new ActionInputError(`Page "${pageId}" does not have a sections list.`);
        sectionsSeq.add(doc.createNode(section));
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    pageId,
    sectionId: String(section.id),
    componentType,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}

// ------------------------------------------------------------------ Content Model & Assets actions (042)

const SUPPORTED_STUDIO_FIELD_TYPES = new Set([
  "shortText",
  "longText",
  "richText",
  "slug",
  "email",
  "url",
  "phone",
  "integer",
  "decimal",
  "boolean",
  "date",
  "dateTime",
  "time",
  "media"
]);

const ASSET_KINDS = new Set(["image", "vector", "video", "document"]);

function slugifyCamel(raw: string, fallback = "field"): string {
  const words = String(raw ?? "")
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return fallback;
  let camel = words
    .map((w, idx) => {
      const lower = w.toLowerCase();
      return idx === 0 ? lower : lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join("");
  if (!/^[a-z]/.test(camel)) camel = `${fallback}${camel.charAt(0).toUpperCase()}${camel.slice(1)}`;
  return /^[a-z][a-zA-Z0-9]*$/.test(camel) ? camel : fallback;
}

function uniqueCamelId(base: string, existing: Iterable<string>): string {
  const used = new Set(existing);
  const root = slugifyCamel(base, "field");
  if (!used.has(root)) return root;
  let n = 2;
  while (used.has(`${root}${n}`)) n++;
  return `${root}${n}`;
}

function defaultPluralName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "Items";
  if (/[sxz]$|(?:ch|sh)$/i.test(trimmed)) return `${trimmed}es`;
  if (/[^aeiou]y$/i.test(trimmed)) return `${trimmed.slice(0, -1)}ies`;
  return `${trimmed}s`;
}

function defaultValueForField(field: { id: string; label: string; type: string }, typeName: string): unknown {
  switch (field.type) {
    case "integer":
      return 1;
    case "decimal":
      return 1.0;
    case "boolean":
      return true;
    case "email":
      return "hello@example.com";
    case "url":
      return "https://example.com";
    case "date":
      return "2026-01-01";
    case "dateTime":
      return "2026-01-01T09:00:00Z";
    case "time":
      return "09:00";
    case "slug":
      return slugifyKebab(`sample-${typeName}`, "sample-item");
    default:
      return `Sample ${typeName} ${field.label.toLowerCase()}`;
  }
}

function coerceFieldValue(raw: unknown, fieldType: string): unknown {
  if (raw === undefined || raw === null) return "";
  if (fieldType === "integer") {
    const n = typeof raw === "number" ? Math.trunc(raw) : Number.parseInt(String(raw).trim(), 10);
    return Number.isFinite(n) ? n : 0;
  }
  if (fieldType === "decimal") {
    const n = typeof raw === "number" ? raw : Number.parseFloat(String(raw).trim());
    return Number.isFinite(n) ? n : 0;
  }
  if (fieldType === "boolean") {
    if (typeof raw === "boolean") return raw;
    const s = String(raw).trim().toLowerCase();
    return s === "true" || s === "1" || s === "yes";
  }
  return String(raw).trim();
}

export interface AddContentTypeOptions {
  name: string;
  pluralName?: string;
  kind?: "collection" | "singleton";
  ifMatch?: string;
  confirmRevokeApproval?: boolean;
}

export function addContentType(
  specFile: string,
  options: AddContentTypeOptions
): { contentTypeId: string; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const name = String(options.name ?? "").trim();
  if (name.length < 1 || name.length > 80) {
    throw new ActionInputError("Give the content collection a name (1 to 80 characters).");
  }
  const pluralName = String(options.pluralName ?? "").trim() || defaultPluralName(name);
  const kind = options.kind === "singleton" ? "singleton" : "collection";

  const editor = new SpecEditor(specFile);
  const { spec } = editor.read();
  const existingTypes = Array.isArray(spec.contentModel?.contentTypes)
    ? (spec.contentModel.contentTypes as Array<Record<string, any>>)
    : [];
  const contentTypeId = uniqueKebabId(slugifyKebab(name, "item"), existingTypes.map((ct) => String(ct.id)));

  const starterFields = [
    { id: "title", label: "Title", type: "shortText", required: true },
    { id: "summary", label: "Summary", type: "longText", required: false }
  ];

  const newContentType: Record<string, unknown> = {
    id: contentTypeId,
    name,
    pluralName,
    kind,
    routeable: false,
    identifierField: "title",
    publishingPolicy: {
      supportsDrafts: true,
      defaultSort: { field: "title", direction: "asc" }
    },
    fields: starterFields
  };

  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        const typesSeq = doc.getIn(["contentModel", "contentTypes"], true);
        if (!isSeq(typesSeq)) throw new ActionInputError("Specification contentModel.contentTypes list is missing.");
        typesSeq.add(doc.createNode(newContentType));

        if (kind === "collection") {
          const existingSeeds = doc.getIn(["contentModel", "seedEntries"], true);
          if (!existingSeeds || !isMap(existingSeeds)) {
            doc.setIn(["contentModel", "seedEntries"], {});
          }
          doc.setIn(["contentModel", "seedEntries", contentTypeId], [
            {
              id: `${contentTypeId}-1`,
              title: `Sample ${name}`,
              summary: `Example ${name.toLowerCase()} entry ready to customize.`
            }
          ]);
        }
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    contentTypeId,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}

export interface RemoveContentTypeOptions {
  contentTypeId: string;
  ifMatch?: string;
  confirmRevokeApproval?: boolean;
}

export function removeContentType(
  specFile: string,
  options: RemoveContentTypeOptions
): { contentTypeId: string; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const contentTypeId = String(options.contentTypeId ?? "").trim();
  if (!contentTypeId) throw new ActionInputError("Specify the contentTypeId to remove.");

  const editor = new SpecEditor(specFile);
  const { spec } = editor.read();
  const types = Array.isArray(spec.contentModel?.contentTypes)
    ? (spec.contentModel.contentTypes as Array<Record<string, any>>)
    : [];
  const idx = types.findIndex((ct) => ct.id === contentTypeId);
  if (idx === -1) throw new ActionInputError(`No content collection with id "${contentTypeId}" exists.`, 404, "NOT_FOUND");
  if (types.length <= 1) {
    throw new ActionInputError("At least one content collection must remain in the specification.", 422, "CANNOT_REMOVE_LAST_TYPE");
  }

  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        const typesSeq = doc.getIn(["contentModel", "contentTypes"], true);
        if (!isSeq(typesSeq)) throw new ActionInputError("Specification contentModel.contentTypes list is missing.");
        const itemIdx = typesSeq.items.findIndex((item) => isMap(item) && item.get("id") === contentTypeId);
        if (itemIdx === -1) throw new ActionInputError(`No content collection with id "${contentTypeId}" exists.`, 404, "NOT_FOUND");
        typesSeq.items.splice(itemIdx, 1);
        doc.deleteIn(["contentModel", "seedEntries", contentTypeId]);
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    contentTypeId,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}

export interface AddContentFieldOptions {
  contentTypeId: string;
  label: string;
  id?: string;
  type: string;
  required?: boolean;
  ifMatch?: string;
  confirmRevokeApproval?: boolean;
}

export function addContentField(
  specFile: string,
  options: AddContentFieldOptions
): { contentTypeId: string; fieldId: string; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const contentTypeId = String(options.contentTypeId ?? "").trim();
  const label = String(options.label ?? "").trim();
  const type = String(options.type ?? "shortText").trim();
  if (!contentTypeId) throw new ActionInputError("Specify the contentTypeId to add a field to.");
  if (label.length < 1 || label.length > 80) throw new ActionInputError("Give the field a label (1 to 80 characters).");
  if (!SUPPORTED_STUDIO_FIELD_TYPES.has(type)) {
    throw new ActionInputError(`Unsupported field type "${type}". Choose a standard scalar field type.`);
  }

  const editor = new SpecEditor(specFile);
  const { spec } = editor.read();
  const types = Array.isArray(spec.contentModel?.contentTypes)
    ? (spec.contentModel.contentTypes as Array<Record<string, any>>)
    : [];
  const ctIdx = types.findIndex((ct) => ct.id === contentTypeId);
  if (ctIdx === -1) throw new ActionInputError(`No content collection with id "${contentTypeId}" exists.`, 404, "NOT_FOUND");

  const existingFields = Array.isArray(types[ctIdx].fields) ? (types[ctIdx].fields as Array<Record<string, any>>) : [];
  const fieldId = uniqueCamelId(options.id?.trim() || label, existingFields.map((f) => String(f.id)));

  const newField = {
    id: fieldId,
    label,
    type,
    required: options.required === true
  };

  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        const fieldsSeq = doc.getIn(["contentModel", "contentTypes", ctIdx, "fields"], true);
        if (!isSeq(fieldsSeq)) throw new ActionInputError(`Content collection "${contentTypeId}" has no fields list.`);
        fieldsSeq.add(doc.createNode(newField));
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    contentTypeId,
    fieldId,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}

export interface RemoveContentFieldOptions {
  contentTypeId: string;
  fieldId: string;
  ifMatch?: string;
  confirmRevokeApproval?: boolean;
}

export function removeContentField(
  specFile: string,
  options: RemoveContentFieldOptions
): { contentTypeId: string; fieldId: string; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const contentTypeId = String(options.contentTypeId ?? "").trim();
  const fieldId = String(options.fieldId ?? "").trim();
  if (!contentTypeId || !fieldId) throw new ActionInputError("Specify contentTypeId and fieldId to remove.");

  const editor = new SpecEditor(specFile);
  const { spec } = editor.read();
  const types = Array.isArray(spec.contentModel?.contentTypes)
    ? (spec.contentModel.contentTypes as Array<Record<string, any>>)
    : [];
  const ctIdx = types.findIndex((ct) => ct.id === contentTypeId);
  if (ctIdx === -1) throw new ActionInputError(`No content collection with id "${contentTypeId}" exists.`, 404, "NOT_FOUND");
  const ct = types[ctIdx];
  const fields = Array.isArray(ct.fields) ? (ct.fields as Array<Record<string, any>>) : [];
  const fieldIdx = fields.findIndex((f) => f.id === fieldId);
  if (fieldIdx === -1) throw new ActionInputError(`Field "${fieldId}" was not found on "${contentTypeId}".`, 404, "NOT_FOUND");
  if (fields.length <= 1) {
    throw new ActionInputError("A content collection must keep at least one field.", 422, "CANNOT_REMOVE_LAST_FIELD");
  }
  if (ct.identifierField === fieldId) {
    throw new ActionInputError(`Field "${fieldId}" is the primary identifier field for "${ct.name}" and cannot be removed.`, 422, "CANNOT_REMOVE_IDENTIFIER");
  }
  if (ct.slugField === fieldId) {
    throw new ActionInputError(`Field "${fieldId}" is the slug field for "${ct.name}" and cannot be removed.`, 422, "CANNOT_REMOVE_SLUG");
  }

  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        const fieldsSeq = doc.getIn(["contentModel", "contentTypes", ctIdx, "fields"], true);
        if (!isSeq(fieldsSeq)) throw new ActionInputError(`Content collection "${contentTypeId}" has no fields list.`);
        const idx = fieldsSeq.items.findIndex((item) => isMap(item) && item.get("id") === fieldId);
        if (idx === -1) throw new ActionInputError(`Field "${fieldId}" was not found on "${contentTypeId}".`, 404, "NOT_FOUND");
        fieldsSeq.items.splice(idx, 1);

        // Keep defaultSort valid if it pointed at the removed field.
        if (ct.publishingPolicy?.defaultSort?.field === fieldId) {
          doc.setIn(["contentModel", "contentTypes", ctIdx, "publishingPolicy", "defaultSort", "field"], String(ct.identifierField));
        }

        // Remove the deleted field key from any existing seed entries.
        const entriesSeq = doc.getIn(["contentModel", "seedEntries", contentTypeId], true);
        if (isSeq(entriesSeq)) {
          for (const item of entriesSeq.items) {
            if (isMap(item)) item.delete(fieldId);
          }
        }
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    contentTypeId,
    fieldId,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}

export interface UpsertSeedEntryOptions {
  contentTypeId: string;
  entryId?: string;
  values: Record<string, unknown>;
  ifMatch?: string;
  confirmRevokeApproval?: boolean;
}

export function upsertSeedEntry(
  specFile: string,
  options: UpsertSeedEntryOptions
): { contentTypeId: string; entryId: string; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const contentTypeId = String(options.contentTypeId ?? "").trim();
  if (!contentTypeId) throw new ActionInputError("Specify the contentTypeId for this entry.");
  if (!options.values || typeof options.values !== "object") {
    throw new ActionInputError("Provide field values for the entry.");
  }

  const editor = new SpecEditor(specFile);
  const { spec } = editor.read();
  const types = Array.isArray(spec.contentModel?.contentTypes)
    ? (spec.contentModel.contentTypes as Array<Record<string, any>>)
    : [];
  const ct = types.find((c) => c.id === contentTypeId);
  if (!ct) throw new ActionInputError(`No content collection with id "${contentTypeId}" exists.`, 404, "NOT_FOUND");
  const fields = Array.isArray(ct.fields) ? (ct.fields as Array<Record<string, any>>) : [];

  const existingEntries = Array.isArray(spec.contentModel?.seedEntries?.[contentTypeId])
    ? (spec.contentModel.seedEntries[contentTypeId] as Array<Record<string, any>>)
    : [];
  const requestedId = String(options.entryId ?? "").trim();
  const existingIdx = requestedId ? existingEntries.findIndex((e) => String(e.id) === requestedId) : -1;
  const entryId =
    existingIdx !== -1
      ? requestedId
      : uniqueKebabId(requestedId || `${contentTypeId}-entry`, existingEntries.map((e) => String(e.id ?? "")));

  const nextEntry: Record<string, unknown> = existingIdx !== -1 ? { ...existingEntries[existingIdx], id: entryId } : { id: entryId };
  for (const field of fields) {
    const fId = String(field.id);
    if (fId in options.values) {
      nextEntry[fId] = coerceFieldValue(options.values[fId], String(field.type || "shortText"));
    } else if (!(fId in nextEntry) && field.required) {
      nextEntry[fId] = defaultValueForField({ id: fId, label: String(field.label || fId), type: String(field.type || "shortText") }, String(ct.name || contentTypeId));
    }
  }

  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        const seedsNode = doc.getIn(["contentModel", "seedEntries"], true);
        if (!seedsNode || !isMap(seedsNode)) {
          doc.setIn(["contentModel", "seedEntries"], {});
        }
        const entriesSeq = doc.getIn(["contentModel", "seedEntries", contentTypeId], true);
        if (!isSeq(entriesSeq)) {
          doc.setIn(["contentModel", "seedEntries", contentTypeId], [nextEntry]);
          return;
        }
        const idx = entriesSeq.items.findIndex((item) => isMap(item) && String(item.get("id")) === entryId);
        if (idx !== -1) {
          entriesSeq.items[idx] = doc.createNode(nextEntry);
        } else {
          entriesSeq.add(doc.createNode(nextEntry));
        }
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    contentTypeId,
    entryId,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}

export interface RemoveSeedEntryOptions {
  contentTypeId: string;
  entryId: string;
  ifMatch?: string;
  confirmRevokeApproval?: boolean;
}

export function removeSeedEntry(
  specFile: string,
  options: RemoveSeedEntryOptions
): { contentTypeId: string; entryId: string; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const contentTypeId = String(options.contentTypeId ?? "").trim();
  const entryId = String(options.entryId ?? "").trim();
  if (!contentTypeId || !entryId) throw new ActionInputError("Specify contentTypeId and entryId to remove.");

  const editor = new SpecEditor(specFile);
  const { spec } = editor.read();
  const existingEntries = Array.isArray(spec.contentModel?.seedEntries?.[contentTypeId])
    ? (spec.contentModel.seedEntries[contentTypeId] as Array<Record<string, any>>)
    : [];
  const exists = existingEntries.some((e) => String(e.id) === entryId);
  if (!exists) throw new ActionInputError(`Entry "${entryId}" was not found in "${contentTypeId}".`, 404, "NOT_FOUND");

  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        const entriesSeq = doc.getIn(["contentModel", "seedEntries", contentTypeId], true);
        if (!isSeq(entriesSeq)) throw new ActionInputError(`No entries list found for "${contentTypeId}".`, 404, "NOT_FOUND");
        const idx = entriesSeq.items.findIndex((item) => isMap(item) && String(item.get("id")) === entryId);
        if (idx === -1) throw new ActionInputError(`Entry "${entryId}" was not found in "${contentTypeId}".`, 404, "NOT_FOUND");
        entriesSeq.items.splice(idx, 1);
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    contentTypeId,
    entryId,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}

export interface UpsertAssetOptions {
  id?: string;
  kind: "image" | "vector" | "video" | "document";
  logicalPath: string;
  altText: string;
  width?: number;
  height?: number;
  bindTo?: "logoPrimary" | "logoInverse" | "defaultOg";
  ifMatch?: string;
  confirmRevokeApproval?: boolean;
}

export function upsertAsset(
  specFile: string,
  options: UpsertAssetOptions
): { assetId: string; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const kind = String(options.kind ?? "image").trim();
  if (!ASSET_KINDS.has(kind)) {
    throw new ActionInputError('Asset kind must be one of "image", "vector", "video", or "document".');
  }
  const logicalPath = String(options.logicalPath ?? "").trim().replace(/^\/+/, "");
  if (!logicalPath || logicalPath.includes("..") || logicalPath.includes("\\")) {
    throw new ActionInputError('Provide a valid relative logical path (for example "media/hero.jpg" or "brand/logo.svg").');
  }
  const altText = String(options.altText ?? "").trim();
  if (altText.length < 1 || altText.length > 240) {
    throw new ActionInputError("Provide descriptive alt text for the asset (1 to 240 characters).");
  }

  let dimensions: { width: number; height: number } | undefined;
  if (options.width !== undefined || options.height !== undefined) {
    const w = Number(options.width);
    const h = Number(options.height);
    if (!Number.isInteger(w) || w <= 0 || !Number.isInteger(h) || h <= 0) {
      throw new ActionInputError("Asset width and height must both be positive whole numbers.");
    }
    dimensions = { width: w, height: h };
  }

  const editor = new SpecEditor(specFile);
  const { spec } = editor.read();
  const existingAssets = Array.isArray(spec.assets) ? (spec.assets as Array<Record<string, any>>) : [];
  const requestedId = String(options.id ?? "").trim();
  const existingIdx = requestedId ? existingAssets.findIndex((a) => String(a.id) === requestedId) : -1;
  const baseName = logicalPath.split("/").pop()?.replace(/\.[^.]+$/, "") || altText;
  const assetId =
    existingIdx !== -1
      ? requestedId
      : uniqueKebabId(requestedId || `asset-${slugifyKebab(baseName, "media")}`, existingAssets.map((a) => String(a.id)));

  const nextAsset: Record<string, unknown> = {
    id: assetId,
    kind,
    logicalPath,
    altText,
    ...(dimensions ? { dimensions } : {})
  };

  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        let assetsSeq = doc.getIn(["assets"], true);
        if (!isSeq(assetsSeq)) {
          doc.setIn(["assets"], []);
          assetsSeq = doc.getIn(["assets"], true);
        }
        if (isSeq(assetsSeq)) {
          const idx = assetsSeq.items.findIndex((item) => isMap(item) && String(item.get("id")) === assetId);
          if (idx !== -1) {
            assetsSeq.items[idx] = doc.createNode(nextAsset);
          } else {
            assetsSeq.add(doc.createNode(nextAsset));
          }
        }
        if (options.bindTo === "logoPrimary") {
          doc.setIn(["designSystem", "brand", "logos", "primaryAssetId"], assetId);
        } else if (options.bindTo === "logoInverse") {
          doc.setIn(["designSystem", "brand", "logos", "inverseAssetId"], assetId);
        } else if (options.bindTo === "defaultOg") {
          doc.setIn(["site", "seo", "defaultOpenGraphImageAssetId"], assetId);
        }
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    assetId,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}

export interface RemoveAssetOptions {
  assetId: string;
  ifMatch?: string;
  confirmRevokeApproval?: boolean;
}

export function removeAsset(
  specFile: string,
  options: RemoveAssetOptions
): { assetId: string; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const assetId = String(options.assetId ?? "").trim();
  if (!assetId) throw new ActionInputError("Specify the assetId to remove.");

  const editor = new SpecEditor(specFile);
  const { spec } = editor.read();
  const assets = Array.isArray(spec.assets) ? (spec.assets as Array<Record<string, any>>) : [];
  if (!assets.some((a) => String(a.id) === assetId)) {
    throw new ActionInputError(`No asset with id "${assetId}" exists.`, 404, "NOT_FOUND");
  }
  const refs = collectAssetReferences(spec).get(assetId) ?? [];
  if (refs.length > 0) {
    throw new ActionInputError(
      `Asset "${assetId}" is still used by ${refs.join(", ")}. Reassign those slots before removing it.`,
      422,
      "ASSET_IN_USE"
    );
  }

  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        const assetsSeq = doc.getIn(["assets"], true);
        if (!isSeq(assetsSeq)) throw new ActionInputError("Specification assets list is missing.", 404, "NOT_FOUND");
        const idx = assetsSeq.items.findIndex((item) => isMap(item) && String(item.get("id")) === assetId);
        if (idx === -1) throw new ActionInputError(`No asset with id "${assetId}" exists.`, 404, "NOT_FOUND");
        assetsSeq.items.splice(idx, 1);
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    assetId,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}

export interface SetAssetBindingOptions {
  slot: "logoPrimary" | "logoInverse" | "defaultOg";
  assetId: string;
  ifMatch?: string;
  confirmRevokeApproval?: boolean;
}

export function setAssetBinding(
  specFile: string,
  options: SetAssetBindingOptions
): { slot: string; assetId: string; etag: string; revokedApproval: boolean; introducedWarnings: EditProblem[] } {
  const slot = options.slot;
  if (slot !== "logoPrimary" && slot !== "logoInverse" && slot !== "defaultOg") {
    throw new ActionInputError('Slot must be "logoPrimary", "logoInverse", or "defaultOg".');
  }
  const assetId = String(options.assetId ?? "").trim();
  if (!assetId) throw new ActionInputError("Choose an asset to bind to this slot.");

  const editor = new SpecEditor(specFile);
  const { spec } = editor.read();
  const assets = Array.isArray(spec.assets) ? (spec.assets as Array<Record<string, any>>) : [];
  if (!assets.some((a) => String(a.id) === assetId)) {
    throw new ActionInputError(`No asset with id "${assetId}" exists.`, 404, "NOT_FOUND");
  }

  const result = unwrapEdit(
    editor.mutate(
      (doc) => {
        if (slot === "logoPrimary") {
          doc.setIn(["designSystem", "brand", "logos", "primaryAssetId"], assetId);
        } else if (slot === "logoInverse") {
          doc.setIn(["designSystem", "brand", "logos", "inverseAssetId"], assetId);
        } else {
          doc.setIn(["site", "seo", "defaultOpenGraphImageAssetId"], assetId);
        }
      },
      { ifMatch: options.ifMatch, confirmRevokeApproval: options.confirmRevokeApproval }
    )
  );

  return {
    slot,
    assetId,
    etag: result.etag,
    revokedApproval: result.revokedApproval,
    introducedWarnings: result.introducedWarnings
  };
}
