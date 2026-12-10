import { isMap, isSeq, type Document } from "yaml";
import { SpecEditor, type EditProblem } from "../blueprint/spec-editor.js";
import { buildProjectModel } from "./project-model.js";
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

  const starterSection = buildSectionInstance("page-header", {
    pageSlug: slug,
    existingSectionIds: [],
    targetPageId: resolveDefaultTargetPageId(spec),
    allowedRegions
  });
  (starterSection.props as Record<string, unknown>).headline = title;
  (starterSection.props as Record<string, unknown>).subheadline = purpose || `Overview of ${title}.`;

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
    sections: [starterSection]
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
