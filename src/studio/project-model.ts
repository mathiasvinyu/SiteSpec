import fs from "node:fs";
import YAML from "yaml";
import { deriveTraceability, type TraceabilityReport } from "../blueprint/traceability.js";
import { findPlaceholders } from "../blueprint/placeholders.js";
import { etagOf } from "../blueprint/spec-editor.js";
import { computeContentHash } from "../canonical/hash.js";
import { validateSiteSpec } from "../validator/index.js";
import { getContrastRatio } from "../validator/wcag-contrast.js";
import {
  evaluateClientContentReadiness,
  loadClientContent,
  type ClientContentReadinessReport
} from "./client-content.js";
import {
  getAvailableSectionCatalog,
  getRepeatableListSpecs,
  resolveDefaultTargetPageId,
  type RepeatableListSpec
} from "./section-catalog.js";

/**
 * What the Studio shows, worked out once from the specification.
 *
 * The seven stages follow the order a site is built in: brief, research, structure, design, build, review and
 * approve, publish. Each has a list of checks and, when it is not finished, a concrete next action. Everything is
 * derived from the same validation, traceability and placeholder logic the CLI gate uses, so the Studio cannot show
 * a stage as finished that the gate would refuse.
 */

export type StageId = "brief" | "research" | "structure" | "design" | "build" | "review" | "publish";

export interface NextAction {
  stage: StageId;
  kind: "add" | "edit" | "link" | "fix" | "approve" | "generate";
  message: string;
  /** JSON-path style location of what to change, when there is one. */
  path?: string;
  /** The same location as segments the editor accepts, when it points at one exact place. */
  editPath?: Array<string | number>;
  /** For an edit, the text that is there now (usually the placeholder), so an editor can start from it. */
  currentValue?: string;
}

/** Turns "$.site.audiences[0].name" into ["site", "audiences", 0, "name"]. */
export function parseJsonPath(jsonPath: string): Array<string | number> {
  const out: Array<string | number> = [];
  for (const m of jsonPath.replace(/^\$\.?/, "").matchAll(/([^.[\]]+)|\[(\d+)\]/g)) {
    out.push(m[2] !== undefined ? Number(m[2]) : m[1]);
  }
  return out;
}

export interface StageCheck {
  id: string;
  label: string;
  pass: boolean;
  detail?: string;
  action?: NextAction;
}

export interface Stage {
  id: StageId;
  title: string;
  status: "done" | "in-progress" | "todo";
  summary: string;
  checks: StageCheck[];
  /** The first unfinished action scoped specifically to this stage, if any. */
  next?: NextAction;
}

export interface BriefView {
  siteName: string;
  tagline: string;
  primaryDomain: string;
  legalName: string;
  brandName: string;
  industry: string;
  summary: string;
  valueProposition: string;
  primaryEmail: string;
  authorName: string;
  projectDescription: string;
  defaultSeoDescription: string;
  brandVoiceTone: string[];
  brandVoiceGuidelines: string[];
}

export interface DesignView {
  personality: string[];
  visualDensity: string;
  surfaceStyle: string;
  cornerStyle: string;
  actionPrimary: string;
  actionSecondary: string;
  backgroundPrimary: string;
  textPrimary: string;
  textOnBrand: string;
  headingFont: string;
  bodyFont: string;
  radiusLg: string;
  contrastRatio: number;
}

export interface ReviewSummary {
  audiencesTotal: number;
  audiencesServed: number;
  goalsTotal: number;
  goalsSupported: number;
  findingsTotal: number;
  findingsCited: number;
  errorCount: number;
  warningCount: number;
  placeholderCount: number;
  readyToApprove: boolean;
  diagnostics: Array<{ severity: "error" | "warning"; code: string; path?: string; message: string }>;
}

export interface ContentFieldView {
  id: string;
  label: string;
  type: string;
  required: boolean;
  isIdentifier: boolean;
  isSlug: boolean;
}

export interface SeedEntryView {
  id: string;
  values: Record<string, unknown>;
  unfinished: boolean;
}

export interface ContentTypeView {
  id: string;
  name: string;
  pluralName: string;
  kind: "collection" | "singleton";
  routeable: boolean;
  identifierField: string;
  fields: ContentFieldView[];
  seedEntries: SeedEntryView[];
  referencedByPages: string[];
  unfinished: boolean;
}

export interface ContentModelView {
  contentTypes: ContentTypeView[];
}

export interface AssetView {
  id: string;
  kind: "image" | "vector" | "video" | "document";
  logicalPath: string;
  altText: string;
  width?: number;
  height?: number;
  referencedBy: string[];
  unfinished: boolean;
}

export interface AssetBindingsView {
  logoPrimary?: string;
  logoInverse?: string;
  defaultOg?: string;
}

export interface ProjectModel {
  specFile: string;
  etag: string;
  siteName: string;
  lifecycle: string;
  approvedBy?: string;
  stages: Stage[];
  /** The first stage that is not finished, or "publish" when everything is. */
  current: StageId;
  next?: NextAction;
  placeholderCount: number;
  brief: BriefView;
  research: ResearchView;
  design: DesignView;
  contentModel: ContentModelView;
  assets: AssetView[];
  assetBindings: AssetBindingsView;
  sectionCatalog: Array<{ type: string; label: string; description: string }>;
  reviewSummary: ReviewSummary;
  clientContent: ClientContentReadinessReport;
}

export interface ResearchView {
  iaRationale?: string;
  audiences: Array<{ id: string; name: string; needs: string[]; pageIds: string[]; unfinished: boolean }>;
  goals: Array<{ id: string; name: string; priority: string; targetPageId?: string; supportingPageIds: string[]; unfinished: boolean }>;
  sources: Array<{ id: string; type: string; title: string; date?: string; participants?: string; notes?: string; unfinished: boolean }>;
  findings: Array<{ id: string; statement: string; confidence: string; sourceIds: string[]; audienceIds: string[]; implication?: string; citedByPageIds: string[]; unfinished: boolean }>;
  pages: Array<{
    id: string;
    title: string;
    path: string;
    isHome: boolean;
    inPrimaryNav: boolean;
    purpose?: string;
    rationale?: string;
    seoTitle?: string;
    seoDescription?: string;
    audienceIds: string[];
    goalIds: string[];
    evidenceIds: string[];
    sectionCount: number;
    sections: Array<{ id: string; componentType: string; headline?: string }>;
  }>;
  gaps: TraceabilityReport["gaps"];
  traceabilityInUse: boolean;
}

type Obj = Record<string, any>;
const arr = (v: unknown): Obj[] => (Array.isArray(v) ? (v as Obj[]) : []);
const str = (v: unknown): string => (typeof v === "string" ? v : "");

/** Maps each asset id to human-readable labels of where it is referenced in the spec. */
export function collectAssetReferences(spec: Obj): Map<string, string[]> {
  const refs = new Map<string, string[]>();
  const add = (id: unknown, label: string): void => {
    if (typeof id !== "string" || !id.trim()) return;
    const list = refs.get(id) ?? [];
    if (!list.includes(label)) list.push(label);
    refs.set(id, list);
  };

  add(spec.site?.seo?.defaultOpenGraphImageAssetId, "Default OG image");
  const logos = spec.designSystem?.brand?.logos;
  if (logos && typeof logos === "object") {
    add(logos.primaryAssetId, "Primary logo");
    add(logos.inverseAssetId, "Inverse logo");
    add(logos.monochromeAssetId, "Monochrome logo");
  }
  for (const page of arr(spec.pages)) {
    const pageLabel = str(page.title) || str(page.id) || "Page";
    add(page.seo?.openGraph?.imageAssetId, `Page OG (${pageLabel})`);
    for (const sec of arr(page.sections)) {
      const props = (sec.props ?? {}) as Obj;
      add(props.mediaAssetId, `Section (${pageLabel} / ${str(sec.id)})`);
      if (Array.isArray(props.assetIds)) {
        for (const aid of props.assetIds) add(aid, `Section (${pageLabel} / ${str(sec.id)})`);
      }
    }
  }
  return refs;
}

/**
 * A check that passes when none of the given parts of the spec hold a TODO placeholder. Each part is given with the
 * exact path it lives at, so the next action always points at a real field.
 */
function placeholderCheck(stage: StageId, id: string, label: string, node: unknown, base: string, more: Array<[unknown, string]> = []): StageCheck {
  const paths = [node, ...more.map(([n]) => n)].flatMap((n, i) => findPlaceholders(n, i === 0 ? base : more[i - 1][1]));
  return {
    id,
    label,
    pass: paths.length === 0,
    detail: paths.length === 0 ? undefined : `${paths.length} placeholder${paths.length === 1 ? "" : "s"} to replace`,
    action: paths.length === 0 ? undefined : { stage, kind: "edit", message: `Replace the placeholder text in ${label.toLowerCase()}`, path: paths[0] }
  };
}

const need = (stage: StageId, id: string, label: string, ok: boolean, message: string, path?: string): StageCheck => ({
  id,
  label,
  pass: ok,
  action: ok ? undefined : { stage, kind: "add", message, path }
});

export function buildProjectModel(specFile: string): ProjectModel {
  const raw = fs.readFileSync(specFile, "utf8");
  const spec = YAML.parse(raw) as Obj;
  const report = deriveTraceability(spec);
  const validation = validateSiteSpec(raw);

  const site = (spec.site ?? {}) as Obj;
  const audiences = arr(site.audiences);
  const goals = arr(site.goals);
  const research = (spec.research ?? {}) as Obj;
  const sources = arr(research.sources);
  const findings = arr(research.findings);
  const pages = arr(spec.pages);

  const unfinished = (node: unknown): boolean => findPlaceholders(node).length > 0;
  const allPlaceholders = findPlaceholders(spec);

  // ---- 1. brief
  const brief: StageCheck[] = [
    need("brief", "audience-exists", "At least one audience", audiences.length > 0, "Add the audience this site is for", "$.site.audiences"),
    placeholderCheck("brief", "audience-text", "Audiences", audiences, "$.site.audiences"),
    need("brief", "goal-exists", "A primary goal", goals.some((g) => g.priority === "primary"), "Add the one outcome that makes the site worth building", "$.site.goals"),
    placeholderCheck("brief", "goal-text", "Goals", goals, "$.site.goals"),
    placeholderCheck("brief", "business-text", "Business summary", { summary: spec.business?.summary }, "$.business", [[site.tagline, "$.site.tagline"]])
  ];

  // ---- 2. research
  const researchChecks: StageCheck[] = [
    need("research", "source-exists", "At least one research source", sources.length > 0, "Record where your evidence came from", "$.research.sources"),
    need("research", "finding-exists", "At least one finding", findings.length > 0, "Write down one thing the research showed", "$.research.findings"),
    placeholderCheck("research", "research-text", "Research", { sources: research.sources, findings: research.findings }, "$.research"),
    {
      id: "findings-cite-sources",
      label: "Every finding cites a source",
      pass: findings.every((f) => Array.isArray(f.sourceIds) && f.sourceIds.length > 0),
      action: { stage: "research", kind: "link", message: "Link each finding to the source it came from", path: "$.research.findings" }
    }
  ];

  // ---- 3. structure
  const gaps = report.gaps;
  const structure: StageCheck[] = [
    need("structure", "pages-exist", "Pages", pages.length > 0, "Add the pages this site needs", "$.pages"),
    {
      id: "pages-name-audience",
      label: "Every page names the audience it serves",
      pass: gaps.pagesWithoutAudience.length === 0,
      detail: gaps.pagesWithoutAudience.length ? `Missing on: ${gaps.pagesWithoutAudience.join(", ")}` : undefined,
      action: gaps.pagesWithoutAudience.length ? { stage: "structure", kind: "link", message: "Say which audience each page serves", path: `$.pages[${pages.findIndex((p) => p.id === gaps.pagesWithoutAudience[0])}].audienceIds` } : undefined
    },
    {
      id: "audiences-served",
      label: "Every audience is served by a page",
      pass: gaps.unservedAudiences.length === 0,
      detail: gaps.unservedAudiences.length ? `Unserved: ${gaps.unservedAudiences.join(", ")}` : undefined,
      action: gaps.unservedAudiences.length ? { stage: "structure", kind: "link", message: `Give "${gaps.unservedAudiences[0]}" a page that serves it`, path: "$.pages" } : undefined
    },
    {
      id: "goals-supported",
      label: "Every goal is supported by a page",
      pass: gaps.goalsWithoutSupport.length === 0,
      detail: gaps.goalsWithoutSupport.length ? `Unsupported: ${gaps.goalsWithoutSupport.join(", ")}` : undefined,
      action: gaps.goalsWithoutSupport.length ? { stage: "structure", kind: "link", message: `Make a page support the goal "${gaps.goalsWithoutSupport[0]}"`, path: "$.pages" } : undefined
    },
    {
      id: "findings-cited",
      label: "Every finding justifies a page",
      pass: gaps.uncitedFindings.length === 0,
      detail: gaps.uncitedFindings.length ? `Uncited: ${gaps.uncitedFindings.join(", ")}` : undefined,
      action: gaps.uncitedFindings.length ? { stage: "structure", kind: "link", message: `Cite "${gaps.uncitedFindings[0]}" on the page it justifies`, path: "$.pages" } : undefined
    },
    placeholderCheck("structure", "page-rationale", "Sitemap & page purposes", research.iaRationale, "$.research.iaRationale", [[pages.map((p) => ({ purpose: p.purpose })), "$.pages"]])
  ];

  // ---- 4. design
  const design: StageCheck[] = [
    need("design", "personality", "A brand personality", Array.isArray(spec.designSystem?.brand?.personality) && spec.designSystem.brand.personality.length > 0, "Describe the brand in a few words", "$.designSystem.brand.personality"),
    need("design", "palette", "A colour palette", Object.keys(spec.designSystem?.colors?.palette ?? {}).length > 0, "Choose the brand colours", "$.designSystem.colors.palette"),
    need("design", "typography", "Typography", Object.keys(spec.designSystem?.typography?.fontFamilies ?? {}).length > 0, "Choose the fonts", "$.designSystem.typography.fontFamilies"),
    placeholderCheck("design", "design-text", "Design system", spec.designSystem, "$.designSystem")
  ];

  // ---- 5. build
  const build: StageCheck[] = [
    {
      id: "pages-have-sections",
      label: "Every page has content",
      pass: pages.length > 0 && pages.every((p) => arr(p.sections).length > 0),
      action: { stage: "build", kind: "add", message: "Add at least one section to each page", path: "$.pages" }
    },
    placeholderCheck("build", "page-content", "Page content", pages.map((p) => ({ title: p.title, seo: p.seo, sections: p.sections })), "$.pages"),
    placeholderCheck("build", "content-model", "Content model", spec.contentModel, "$.contentModel"),
    placeholderCheck("build", "assets", "Brand & media assets", spec.assets, "$.assets"),
    placeholderCheck("build", "business-details", "Business details", spec.business, "$.business")
  ];

  // ---- 6. review and approve
  const hashOk = (() => {
    try {
      return str(spec.metadata?.contentHash) === computeContentHash(spec);
    } catch {
      return false;
    }
  })();
  const approved = spec.metadata?.status === "approved" && Boolean(spec.metadata?.approval?.approvedBy && spec.metadata?.approval?.approvedAt);
  const review: StageCheck[] = [
    {
      id: "validates",
      label: "The specification validates with no errors",
      pass: validation.errors.length === 0,
      detail: validation.errors.length ? `${validation.errors.length} error${validation.errors.length === 1 ? "" : "s"}` : undefined,
      action: validation.errors.length ? { stage: "review", kind: "fix", message: validation.errors[0].message, path: validation.errors[0].path } : undefined
    },
    {
      id: "no-warnings",
      label: "No open warnings",
      pass: validation.warnings.length === 0,
      detail: validation.warnings.length ? `${validation.warnings.length} warning${validation.warnings.length === 1 ? "" : "s"}` : undefined,
      action: validation.warnings.length ? { stage: "review", kind: "fix", message: validation.warnings[0].message, path: validation.warnings[0].path } : undefined
    },
    {
      id: "no-placeholders",
      label: "No TODO placeholders left",
      pass: allPlaceholders.length === 0,
      detail: allPlaceholders.length ? `${allPlaceholders.length} remaining` : undefined,
      action: allPlaceholders.length ? { stage: "review", kind: "edit", message: "Replace the remaining placeholder text", path: allPlaceholders[0] } : undefined
    },
    {
      id: "approved",
      label: "Approved with sign-off",
      pass: approved,
      detail: approved ? `By ${spec.metadata.approval.approvedBy}` : undefined,
      action: approved ? undefined : { stage: "review", kind: "approve", message: "Record the client's sign-off" }
    }
  ];

  // ---- 7. publish
  const publish: StageCheck[] = [
    { id: "hash", label: "The approved content is unchanged since sign-off", pass: approved && hashOk, detail: approved && !hashOk ? "Edited since the hash was stamped" : undefined, action: approved && !hashOk ? { stage: "publish", kind: "fix", message: "The content changed after sign-off; approve it again" } : undefined },
    { id: "ready", label: "Ready to generate the site", pass: approved && hashOk && validation.errors.length === 0 && allPlaceholders.length === 0, action: { stage: "publish", kind: "generate", message: "Generate the approved site" } }
  ];

  const defs: Array<[StageId, string, string, StageCheck[]]> = [
    ["brief", "Brief", "Who the site is for and what it must achieve", brief],
    ["research", "Research", "What you learned, and where it came from", researchChecks],
    ["structure", "Structure", "Pages that answer to the research", structure],
    ["design", "Design", "Brand, colour and type", design],
    ["build", "Build", "Real content on every page", build],
    ["review", "Review & approve", "Everything checked, and signed off", review],
    ["publish", "Publish", "Generate the approved site", publish]
  ];

  const finished = defs.map(([, , , checks]) => checks.every((c) => c.pass));
  const firstOpen = finished.findIndex((f) => !f);
  const currentIdx = firstOpen === -1 ? defs.length - 1 : firstOpen;

  const valueAt = (editPath: Array<string | number>): string | undefined => {
    let v: any = spec;
    for (const seg of editPath) v = v?.[seg];
    return typeof v === "string" ? v : undefined;
  };
  const enrichAction = (action: NextAction | undefined): NextAction | undefined => {
    if (!action) return undefined;
    if (!action.path) return action;
    const editPath = parseJsonPath(action.path);
    return {
      ...action,
      editPath,
      ...(action.kind === "edit" ? { currentValue: valueAt(editPath) } : {})
    };
  };

  const stages: Stage[] = defs.map(([id, title, summary, checks], i) => {
    // A stage is only marked done (green tick) once its checks pass AND all earlier stages are done,
    // so a brand-new project starts cleanly at 0 of 7 with no premature green ticks on Design.
    const allPriorDone = firstOpen === -1 || i < firstOpen;
    const firstFailAction = checks.find((c) => !c.pass && c.action)?.action;
    let stageNext: NextAction | undefined;
    if (id === "publish") {
      if (firstOpen === -1) {
        stageNext = { stage: "publish", kind: "generate", message: "Everything is approved. Generate the site." };
      } else if (!approved) {
        stageNext = { stage: "review", kind: "fix", message: "Complete earlier stages and sign off in Review & approve to unlock production publish." };
      } else {
        stageNext = enrichAction(firstFailAction);
      }
    } else {
      stageNext = enrichAction(firstFailAction);
    }
    return {
      id,
      title,
      summary,
      checks,
      status: finished[i] && allPriorDone ? "done" : i === currentIdx ? "in-progress" : "todo",
      next: stageNext
    };
  });

  const currentStage = stages[currentIdx];
  const found = firstOpen === -1 ? undefined : currentStage.checks.find((c) => !c.pass)?.action;
  const nextAction: NextAction | undefined =
    firstOpen === -1
      ? { stage: "publish", kind: "generate", message: "Everything is approved. Generate the site." }
      : enrichAction(found);

  const pageIdsByAudience = new Map(report.audiences.map((a) => [a.id, a.pageIds]));
  const supportByGoal = new Map(report.goals.map((g) => [g.id, g.supportingPageIds]));
  const citedBy = (findingId: string): string[] => pages.filter((p) => Array.isArray(p.evidenceIds) && p.evidenceIds.includes(findingId)).map((p) => String(p.id));

  const primaryNavPageIds = new Set<string>();
  const navs = arr(spec.navigation);
  const primaryNav = navs.find((n) => n.placement === "primaryHeader") ?? navs[0];
  const collectNavPages = (items: Obj[]): void => {
    for (const item of items) {
      if (item.targetType === "page" && typeof item.pageId === "string") primaryNavPageIds.add(item.pageId);
      if (Array.isArray(item.children)) collectNavPages(item.children as Obj[]);
    }
  };
  if (primaryNav) collectNavPages(arr(primaryNav.items));

  const business = (spec.business ?? {}) as Obj;
  const brand = (spec.designSystem?.brand ?? {}) as Obj;
  const beforeApproval = new Set<StageId>(["brief", "research", "structure", "design", "build", "review"]);
  const readyToApprove =
    !approved &&
    stages
      .filter((s) => beforeApproval.has(s.id))
      .every((s) => s.checks.every((c) => c.id === "approved" || c.pass));

  return {
    specFile,
    etag: etagOf(raw),
    siteName: str(site.name),
    lifecycle: str(spec.metadata?.status) || "draft",
    approvedBy: approved ? String(spec.metadata.approval.approvedBy) : undefined,
    stages,
    current: stages[currentIdx].id,
    next: nextAction,
    placeholderCount: allPlaceholders.length,
    brief: {
      siteName: str(site.name),
      tagline: str(site.tagline),
      primaryDomain: str(site.primaryDomain),
      legalName: str(business.legalName),
      brandName: str(business.brandName),
      industry: str(business.industry),
      summary: str(business.summary),
      valueProposition: str(business.valueProposition),
      primaryEmail: str(business.contacts?.primaryEmail),
      authorName: str(arr(spec.metadata?.authors)[0]?.name),
      projectDescription: str(spec.metadata?.description),
      defaultSeoDescription: str(site.seo?.defaultDescription),
      brandVoiceTone: Array.isArray(business.brandVoice?.tone) ? business.brandVoice.tone.map(String) : [],
      brandVoiceGuidelines: Array.isArray(business.brandVoice?.styleGuidelines) ? business.brandVoice.styleGuidelines.map(String) : []
    },
    research: {
      iaRationale: typeof research.iaRationale === "string" ? research.iaRationale : undefined,
      audiences: audiences.map((a) => ({ id: str(a.id), name: str(a.name), needs: (a.needs ?? []) as string[], pageIds: pageIdsByAudience.get(str(a.id)) ?? [], unfinished: unfinished(a) })),
      goals: goals.map((g) => ({ id: str(g.id), name: str(g.name), priority: str(g.priority), targetPageId: g.targetPageId, supportingPageIds: supportByGoal.get(str(g.id)) ?? [], unfinished: unfinished(g) })),
      sources: sources.map((s) => ({ id: str(s.id), type: str(s.type), title: str(s.title), date: s.date, participants: typeof s.participants === "string" ? s.participants : undefined, notes: s.notes, unfinished: unfinished(s) })),
      findings: findings.map((f) => ({
        id: str(f.id),
        statement: str(f.statement),
        confidence: str(f.confidence),
        sourceIds: (f.sourceIds ?? []) as string[],
        audienceIds: (f.audienceIds ?? []) as string[],
        implication: f.implication,
        citedByPageIds: citedBy(str(f.id)),
        unfinished: unfinished(f)
      })),
      pages: pages.map((p) => ({
        id: str(p.id),
        title: str(p.title),
        path: str(p.path),
        isHome: Boolean(p.isHome),
        inPrimaryNav: primaryNavPageIds.has(str(p.id)),
        purpose: p.purpose,
        rationale: p.rationale,
        seoTitle: typeof p.seo?.title === "string" ? p.seo.title : undefined,
        seoDescription: typeof p.seo?.description === "string" ? p.seo.description : undefined,
        audienceIds: (p.audienceIds ?? []) as string[],
        goalIds: (p.goalIds ?? []) as string[],
        evidenceIds: (p.evidenceIds ?? []) as string[],
        sectionCount: arr(p.sections).length,
        sections: arr(p.sections).map((s) => ({
          id: str(s.id),
          componentType: str(s.componentType),
          headline: typeof s.props?.headline === "string" ? s.props.headline : undefined
        }))
      })),
      gaps,
      traceabilityInUse: report.inUse
    },
    design: (() => {
      const light = (spec.designSystem?.colors?.semantic?.light ?? {}) as Obj;
      const fonts = (spec.designSystem?.typography?.fontFamilies ?? {}) as Obj;
      const radii = (spec.designSystem?.effects?.radii ?? {}) as Obj;
      const bg = str(light.backgroundPrimary) || "#ffffff";
      const text = str(light.textPrimary) || "#111827";
      return {
        personality: Array.isArray(brand.personality) ? brand.personality.map(String) : [],
        visualDensity: str(brand.visualDensity) || "balanced",
        surfaceStyle: str(brand.surfaceStyle) || "subtle-elevation",
        cornerStyle: str(brand.cornerStyle) || "rounded",
        actionPrimary: str(light.actionPrimary) || "#4f46e5",
        actionSecondary: str(light.actionSecondary) || "#0284c7",
        backgroundPrimary: bg,
        textPrimary: text,
        textOnBrand: str(light.textOnBrand) || "#ffffff",
        headingFont: str(fonts.heading?.name) || "Inter",
        bodyFont: str(fonts.body?.name) || "Inter",
        radiusLg: str(radii.lg) || "12px",
        contrastRatio: getContrastRatio(text, bg) ?? 1
      };
    })(),
    sectionCatalog: getAvailableSectionCatalog(spec),
    contentModel: (() => {
      const cm = (spec.contentModel ?? {}) as Obj;
      const rawTypes = arr(cm.contentTypes);
      const rawSeeds = (cm.seedEntries && typeof cm.seedEntries === "object" ? cm.seedEntries : {}) as Record<string, unknown>;
      return {
        contentTypes: rawTypes.map((ct) => {
          const ctId = str(ct.id);
          const identifierField = str(ct.identifierField);
          const slugField = typeof ct.slugField === "string" ? ct.slugField : undefined;
          const entries = arr(rawSeeds[ctId]).map((entry, idx) => {
            const values: Record<string, unknown> = {};
            for (const [k, v] of Object.entries(entry)) {
              if (k !== "id") values[k] = v;
            }
            return {
              id: typeof entry.id === "string" && entry.id.trim() ? entry.id : `${ctId}-${idx + 1}`,
              values,
              unfinished: unfinished(entry)
            };
          });
          const referencedByPages = pages
            .filter((p) => p.contentTypeId === ctId || arr(p.sections).some((s) => s.dataBindings?.contentTypeId === ctId))
            .map((p) => str(p.id));
          return {
            id: ctId,
            name: str(ct.name),
            pluralName: str(ct.pluralName),
            kind: ct.kind === "singleton" ? ("singleton" as const) : ("collection" as const),
            routeable: Boolean(ct.routeable),
            identifierField,
            fields: arr(ct.fields).map((f) => ({
              id: str(f.id),
              label: str(f.label),
              type: str(f.type) || "shortText",
              required: Boolean(f.required),
              isIdentifier: str(f.id) === identifierField,
              isSlug: Boolean(slugField && str(f.id) === slugField)
            })),
            seedEntries: entries,
            referencedByPages,
            unfinished: unfinished(ct) || entries.some((e) => e.unfinished)
          };
        })
      };
    })(),
    assets: (() => {
      const refs = collectAssetReferences(spec);
      return arr(spec.assets).map((a) => {
        const id = str(a.id);
        const kind = a.kind === "vector" || a.kind === "video" || a.kind === "document" ? a.kind : "image";
        return {
          id,
          kind,
          logicalPath: str(a.logicalPath),
          altText: str(a.altText),
          width: typeof a.dimensions?.width === "number" ? a.dimensions.width : undefined,
          height: typeof a.dimensions?.height === "number" ? a.dimensions.height : undefined,
          referencedBy: refs.get(id) ?? [],
          unfinished: unfinished(a)
        };
      });
    })(),
    assetBindings: {
      logoPrimary: typeof brand.logos?.primaryAssetId === "string" ? brand.logos.primaryAssetId : undefined,
      logoInverse: typeof brand.logos?.inverseAssetId === "string" ? brand.logos.inverseAssetId : undefined,
      defaultOg: typeof site.seo?.defaultOpenGraphImageAssetId === "string" ? site.seo.defaultOpenGraphImageAssetId : undefined
    },
    reviewSummary: {
      audiencesTotal: audiences.length,
      audiencesServed: audiences.length - gaps.unservedAudiences.length,
      goalsTotal: goals.length,
      goalsSupported: goals.length - gaps.goalsWithoutSupport.length,
      findingsTotal: findings.length,
      findingsCited: findings.length - gaps.uncitedFindings.length,
      errorCount: validation.errors.length,
      warningCount: validation.warnings.length,
      placeholderCount: allPlaceholders.length,
      readyToApprove,
      diagnostics: [
        ...validation.errors.map((e) => ({ severity: "error" as const, code: e.code, path: e.path, message: e.message })),
        ...validation.warnings.map((w) => ({ severity: "warning" as const, code: w.code, path: w.path, message: w.message }))
      ]
    },
    clientContent: evaluateClientContentReadiness(
      arr(spec.pages).map((p) => ({
        id: str(p.id),
        title: str(p.title) || str(p.id),
        path: str(p.path),
        slug: str(p.slug)
      })),
      loadClientContent(specFile)
    )
  };
}

export interface SectionLocation {
  pageId: string;
  pageTitle: string;
  pagePath: string;
  sectionId: string;
  sectionIndex: number;
  sectionCount: number;
  canMoveUp: boolean;
  canMoveDown: boolean;
  componentType: string;
  /** Path segments for the SpecEditor, addressing the section by id. */
  editPath: Array<string | { id: string }>;
  /** The section's current props, exactly as they are in the spec, so a click-to-edit panel has something to show. */
  props: Record<string, unknown>;
  /** Which props are plain strings (safe to offer as a text field) and under which path segments, relative to `editPath`. */
  editableFields: Array<{ path: Array<string | number>; label: string; value: string }>;
  /** CTA targetPageId references found in props, rendered as page pickers rather than free text. */
  ctaFields: Array<{ path: Array<string | number>; label: string; targetPageId: string }>;
  /** Repeatable lists inside props (items, steps, tiers, rows, badgeItems) that support Add/Remove. */
  repeatableLists: RepeatableListSpec[];
}

const humanizeField = (segments: Array<string | number>): string => {
  const parts: string[] = [];
  for (const seg of segments) {
    if (typeof seg === "number") {
      if (parts.length > 0) parts[parts.length - 1] = `${parts[parts.length - 1]} #${seg + 1}`;
      else parts.push(`#${seg + 1}`);
    } else {
      parts.push(String(seg).replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase()));
    }
  }
  return parts.join(" \u2192 ");
};

/** A reference to something else (a page, an asset) rather than text a person would write, so it is left out of a text-editing panel. */
const isReferenceField = (key: string): boolean => /(^id$|Id$|^url$|^href$)/.test(key);

/**
 * Plain string fields in `props`, including nested objects (e.g. primaryCta.label) and array items
 * (e.g. items[0].title, tiers[0].features[0], badgeItems[0]). References such as targetPageId are excluded.
 */
function findEditableFields(props: Obj): SectionLocation["editableFields"] {
  const out: SectionLocation["editableFields"] = [];
  const walk = (node: unknown, relPath: Array<string | number>, depth: number): void => {
    if (depth > 4 || node === null || node === undefined) return;
    if (typeof node === "string") {
      out.push({ path: ["props", ...relPath], label: humanizeField(relPath), value: node });
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((item, idx) => walk(item, [...relPath, idx], depth + 1));
      return;
    }
    if (typeof node === "object") {
      for (const [key, value] of Object.entries(node as Obj)) {
        if (isReferenceField(key)) continue;
        walk(value, [...relPath, key], depth + 1);
      }
    }
  };
  walk(props, [], 0);
  return out;
}

function findCtaFields(props: Obj): SectionLocation["ctaFields"] {
  const out: SectionLocation["ctaFields"] = [];
  const walk = (node: unknown, relPath: Array<string | number>, depth: number): void => {
    if (depth > 4 || node === null || node === undefined) return;
    if (Array.isArray(node)) {
      node.forEach((item, idx) => walk(item, [...relPath, idx], depth + 1));
      return;
    }
    if (typeof node === "object") {
      const obj = node as Obj;
      if (typeof obj.targetPageId === "string") {
        out.push({
          path: ["props", ...relPath, "targetPageId"],
          label: `${humanizeField(relPath)} target page`,
          targetPageId: obj.targetPageId
        });
      }
      for (const [key, value] of Object.entries(obj)) {
        if (typeof value === "object" && value !== null) {
          walk(value, [...relPath, key], depth + 1);
        }
      }
    }
  };
  walk(props, [], 0);
  return out;
}

/** Finds where a section lives, so a click in the live preview can open the right part of the spec. */
export function locateSection(specFile: string, sectionId: string): SectionLocation | undefined {
  const spec = YAML.parse(fs.readFileSync(specFile, "utf8")) as Obj;
  const defaultTargetPageId = resolveDefaultTargetPageId(spec);
  for (const page of arr(spec.pages)) {
    const sections = arr(page.sections);
    const index = sections.findIndex((s) => s.id === sectionId);
    if (index !== -1) {
      const props = (sections[index].props ?? {}) as Obj;
      const componentType = str(sections[index].componentType);
      return {
        pageId: str(page.id),
        pageTitle: str(page.title),
        pagePath: str(page.path),
        sectionId,
        sectionIndex: index,
        sectionCount: sections.length,
        canMoveUp: index > 0,
        canMoveDown: index < sections.length - 1,
        componentType,
        editPath: ["pages", { id: str(page.id) }, "sections", { id: sectionId }],
        props,
        editableFields: findEditableFields(props),
        ctaFields: findCtaFields(props),
        repeatableLists: getRepeatableListSpecs(componentType, props, defaultTargetPageId)
      };
    }
  }
  return undefined;
}
