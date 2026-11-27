/**
 * SiteSpec v1 (`1.0.0`) Canonical Domain Types & Interfaces
 * Zero framework, CMS, query-language, or cloud dependencies (Constitution Section 4.2).
 */

export type LifecycleStatus = "draft" | "in_review" | "approved" | "archived";
export type GoalPriority = "primary" | "secondary";
export type AccessibilityTarget = "WCAG-2.1-AA" | "WCAG-2.1-AAA";
export type ContrastTarget = "WCAG-AA" | "WCAG-AAA";
export type TrustSignalCategory = "certification" | "accreditation" | "metric" | "award" | "guarantee";
export type VisualDensity = "spacious" | "balanced" | "compact";
export type SurfaceStyle = "flat" | "subtle-elevation" | "bordered" | "glass";
export type CornerStyle = "sharp" | "rounded" | "pill";
export type EasingProfile = "standard" | "decelerate" | "accelerate";
export type ContentTypeKind = "collection" | "singleton";
export type SortDirection = "asc" | "desc";
export type SelectionCardinality = "single" | "multiple";
export type RelationshipCardinality = "oneToOne" | "oneToMany" | "manyToOne" | "manyToMany";
export type ReferentialAction = "restrict" | "setNull" | "cascade";

export type FieldType =
  | "shortText"
  | "longText"
  | "richText"
  | "slug"
  | "email"
  | "url"
  | "phone"
  | "integer"
  | "decimal"
  | "boolean"
  | "date"
  | "dateTime"
  | "time"
  | "enum"
  | "media"
  | "object"
  | "repeater"
  | "flexibleBlocks"
  | "locationPoint";

export type RegionId = "header" | "hero" | "main" | "sidebar" | "beforeFooter" | "footer";
export type RegionDisposition = "fullBleed" | "contained" | "twoColumnAsymmetric" | "splitScreen";
export type PageKind = "static" | "collectionIndex" | "collectionDetail" | "taxonomyArchive" | "system";

export type ComponentType =
  | "hero-banner"
  | "page-header"
  | "feature-grid"
  | "split-content"
  | "stats-band"
  | "process-steps"
  | "collection-grid"
  | "collection-featured"
  | "collection-detail-view"
  | "testimonial-showcase"
  | "logo-cloud"
  | "trust-badges"
  | "cta-banner"
  | "form-section"
  | "faq-accordion"
  | "location-directory"
  | "rich-text-block"
  | "media-gallery"
  | "pricing-table"
  | "comparison-matrix";

export type ComponentIntent =
  | "brandIntroduction"
  | "valueProposition"
  | "trustBuilding"
  | "socialProof"
  | "leadCapture"
  | "navigationDiscovery"
  | "educationalContent"
  | "conversionAction";

export type ThemeOverride = "default" | "muted" | "inverse" | "brandAccent";
export type EmptyStatePolicy = "hideSection" | "showFallbackMessage" | "renderStaticPropsOnly";
export type DataBindingSource = "contentType" | "currentPageItem" | "business" | "taxonomy" | "form";
export type DataBindingMode = "collection" | "single" | "related";
export type FilterOperator = "eq" | "neq" | "in" | "contains" | "exists";

export type NavigationPlacement =
  | "primaryHeader"
  | "utilityHeader"
  | "footerColumns"
  | "mobileDrawer"
  | "legalFooter";

export type NavigationTargetType = "page" | "externalUrl" | "group";
export type NavigationEmphasis = "default" | "primaryButton" | "secondaryButton";

export type FormIntent = "leadCapture" | "contactInquiry" | "bookingRequest" | "newsletterSignup";
export type SpamProtectionLevel = "standard" | "strict";
export type AssetKind = "image" | "vector" | "video" | "document";

export type RenderingMode = "static" | "staticWithIncrementalRebuild" | "hybrid" | "server";
export type DeploymentCapability =
  | "staticPreRendering"
  | "webhookTriggeredRebuild"
  | "formSubmissionHandler"
  | "httpSecurityHeaders"
  | "edgeRedirects"
  | "serverRendering";
export type CspMode = "baseline" | "strict";

export type ExtensionsEnvelope = Record<string, unknown>;

export interface Metadata {
  id: string;
  version: string;
  status: LifecycleStatus;
  createdAt: string;
  updatedAt: string;
  contentHash: string;
  authors: Array<{
    name: string;
    role?: string;
  }>;
  approval?: {
    approvedBy: string;
    approvedAt: string;
  };
  description?: string;
}

export interface Site {
  id: string;
  name: string;
  tagline?: string;
  primaryDomain: string;
  locales: {
    default: string;
    supported: string[];
  };
  audiences: Array<{
    id: string;
    name: string;
    needs: string[];
  }>;
  goals: Array<{
    id: string;
    name: string;
    priority: GoalPriority;
    targetPageId: string;
    targetFormId?: string;
  }>;
  seo: {
    titleTemplate: string;
    defaultDescription: string;
    defaultOpenGraphImageAssetId?: string;
    robotsDefault: {
      index: boolean;
      follow: boolean;
    };
    structuredDataTypes: string[];
  };
  compliance: {
    privacyPolicyPageId?: string;
    cookieConsentRequired: boolean;
    accessibilityTarget: AccessibilityTarget;
  };
  extensions?: ExtensionsEnvelope;
}

export interface Business {
  legalName: string;
  brandName: string;
  industry: string;
  foundedYear?: number;
  summary: string;
  valueProposition: string;
  brandVoice: {
    tone: string[];
    styleGuidelines: string[];
  };
  contacts: {
    primaryEmail: string;
    primaryPhone?: string;
    pressEmail?: string;
    supportEmail?: string;
  };
  socialProfiles?: Array<{
    platform: string;
    url: string;
  }>;
  trustSignals?: Array<{
    id: string;
    label: string;
    category: TrustSignalCategory;
  }>;
  extensions?: ExtensionsEnvelope;
}

export interface SemanticColorTokens {
  backgroundPrimary: string;
  backgroundSecondary: string;
  backgroundMuted: string;
  backgroundInverse: string;
  surfaceCard: string;
  surfaceOverlay: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  textOnBrand: string;
  actionPrimary: string;
  actionPrimaryHover: string;
  actionSecondary: string;
  linkDefault: string;
  focusRing: string;
  borderSubtle: string;
  borderStrong: string;
  statusSuccess: string;
  statusWarning: string;
  statusError: string;
  statusInfo: string;
}

export interface ElevationToken {
  offsetY: string;
  offsetX?: string;
  blur: string;
  spread: string;
  color: string;
  opacity: number;
}

export interface DesignSystem {
  brand: {
    personality: string[];
    visualDensity: VisualDensity;
    surfaceStyle: SurfaceStyle;
    cornerStyle: CornerStyle;
    logos?: {
      primaryAssetId: string;
      inverseAssetId?: string;
      monochromeAssetId?: string;
    };
  };
  colors: {
    contrastTarget: ContrastTarget;
    palette: Record<string, string | Record<string, string>>;
    semantic: {
      light: SemanticColorTokens;
      dark?: SemanticColorTokens;
    };
  };
  typography: {
    fontFamilies: {
      heading: {
        name: string;
        fallbackStack: "serif" | "sans-serif" | "monospace";
        source: "system" | "webFont" | "selfHosted";
        weights: number[];
      };
      body: {
        name: string;
        fallbackStack: "serif" | "sans-serif" | "monospace";
        source: "system" | "webFont" | "selfHosted";
        weights: number[];
      };
      mono?: {
        name: string;
        fallbackStack: "serif" | "sans-serif" | "monospace";
        source: "system" | "webFont" | "selfHosted";
        weights: number[];
      };
      accent?: {
        name: string;
        fallbackStack: "serif" | "sans-serif" | "monospace";
        source: "system" | "webFont" | "selfHosted";
        weights: number[];
      };
    };
    scale: Record<
      string,
      {
        fontSize: string;
        lineHeight: string;
        letterSpacing: string;
        fontWeight: number;
      }
    >;
  };
  spacing: {
    baseUnit: string;
    tokens: Record<string, string>;
  };
  layout: {
    maxContainerWidth: string;
    columns: number;
    gutter: string;
    breakpoints: {
      sm: number;
      md: number;
      lg: number;
      xl: number;
      "2xl": number;
    };
  };
  effects: {
    radii: Record<string, string>;
    elevation: Record<string, ElevationToken>;
    motion: {
      durations: {
        fast: string;
        normal: string;
        slow: string;
      };
      easingProfile: EasingProfile;
      respectReducedMotion: true;
    };
  };
}

export interface FieldValidationRules {
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  patternMessage?: string;
  min?: number;
  max?: number;
  step?: number;
  unique?: boolean;
  allowedMediaKinds?: AssetKind[];
  maxFileSizeBytes?: number;
  aspectRatioHint?: string;
  allowedFormatting?: string[];
}

export interface FieldDefinition {
  id: string;
  label: string;
  description?: string;
  type: FieldType;
  required: boolean;
  localized?: boolean;
  multiple?: boolean;
  sourceFieldId?: string;
  defaultValue?: unknown;
  options?: Array<{ value: string; label: string }>;
  subFields?: FieldDefinition[];
  blocks?: Array<{
    id: string;
    label: string;
    fields: FieldDefinition[];
  }>;
  validation?: FieldValidationRules;
  extensions?: ExtensionsEnvelope;
}

export interface TaxonomyTerm {
  id: string;
  slug: string;
  label: string;
  description?: string;
  parentId?: string;
}

export interface Taxonomy {
  id: string;
  name: string;
  pluralName: string;
  hierarchical: boolean;
  applicableContentTypes: string[];
  selectionCardinality: SelectionCardinality;
  terms?: TaxonomyTerm[];
}

export interface ContentType {
  id: string;
  name: string;
  pluralName: string;
  kind: ContentTypeKind;
  routeable: boolean;
  identifierField: string;
  slugField?: string;
  taxonomies?: string[];
  publishingPolicy: {
    supportsDrafts: boolean;
    defaultSort?: {
      field: string;
      direction: SortDirection;
    };
  };
  fields: FieldDefinition[];
  extensions?: ExtensionsEnvelope;
}

export interface Relationship {
  id: string;
  sourceContentTypeId: string;
  sourceFieldId: string;
  targetContentTypeId: string;
  inverseFieldId?: string;
  cardinality: RelationshipCardinality;
  required: boolean;
  minItems?: number;
  maxItems?: number;
  onDelete: ReferentialAction;
}

export interface ContentModel {
  taxonomies?: Taxonomy[];
  contentTypes: ContentType[];
  relationships?: Relationship[];
  seedEntries?: Record<string, Array<Record<string, unknown>>>;
}

export interface DataBinding {
  source: DataBindingSource;
  contentTypeId?: string;
  taxonomyId?: string;
  formId?: string;
  mode?: DataBindingMode;
  filter?: {
    field: string;
    operator: FilterOperator;
    value?: unknown;
  };
  sort?: Array<{
    field: string;
    direction: SortDirection;
  }>;
  limit?: number;
  fieldMapping?: Record<string, string>;
}

export interface ComponentInstance {
  id: string;
  componentType: ComponentType;
  intent: ComponentIntent;
  variant: string;
  region: RegionId;
  themeOverride?: ThemeOverride;
  props?: Record<string, unknown>;
  dataBindings?: Record<string, DataBinding>;
  slots?: Record<string, ComponentInstance[]>;
  emptyState: EmptyStatePolicy;
  extensions?: ExtensionsEnvelope;
}

export interface PageTemplate {
  id: string;
  name: string;
  regions: Array<{
    id: RegionId;
    disposition: RegionDisposition;
  }>;
  chrome: {
    showPrimaryHeader: boolean;
    showUtilityHeader: boolean;
    showBreadcrumbs: boolean;
    showFooter: boolean;
  };
  pinnedComponents?: ComponentInstance[];
}

export interface Page {
  id: string;
  kind: PageKind;
  title: string;
  slug: string;
  path: string;
  routePattern?: string;
  parentId?: string;
  breadcrumbParentId?: string;
  isHome: boolean;
  contentTypeId?: string;
  taxonomyId?: string;
  templateId: string;
  purpose?: string;
  rationale?: string;
  audienceIds?: string[];
  goalIds?: string[];
  evidenceIds?: string[];
  seo: {
    title: string;
    description: string;
    canonicalStrategy: "self" | "custom";
    customCanonicalUrl?: string;
    robots?: {
      index: boolean;
      follow: boolean;
    };
    openGraph?: {
      type?: string;
      imageAssetId?: string;
    };
    structuredDataTypes?: string[];
  };
  sections: ComponentInstance[];
  extensions?: ExtensionsEnvelope;
}

export interface NavigationItem {
  id: string;
  label: string;
  targetType: NavigationTargetType;
  pageId?: string;
  externalUrl?: string;
  emphasis?: NavigationEmphasis;
  children?: NavigationItem[];
}

export interface Navigation {
  id: string;
  name: string;
  placement: NavigationPlacement;
  items: NavigationItem[];
}

export interface Form {
  id: string;
  name: string;
  intent: FormIntent;
  fields: FieldDefinition[];
  consent: {
    required: boolean;
    label: string;
    privacyPageId?: string;
  };
  submissionPolicy: {
    submitButtonLabel: string;
    successMessage: string;
    spamProtectionLevel: SpamProtectionLevel;
  };
}

export interface AssetDescriptor {
  id: string;
  kind: AssetKind;
  logicalPath: string;
  altText: string;
  dimensions?: {
    width: number;
    height: number;
  };
}

export interface DeploymentProfile {
  id: string;
  name: string;
  renderingMode: RenderingMode;
  requiredCapabilities: DeploymentCapability[];
  redirects?: Array<{
    sourcePath: string;
    destinationPath: string;
    permanent: boolean;
  }>;
  securityPosture: {
    enforceHttps: boolean;
    contentSecurityPolicyMode: CspMode;
  };
  extensions?: ExtensionsEnvelope;
}

export type ResearchSourceType =
  | "interview"
  | "survey"
  | "analytics"
  | "stakeholderWorkshop"
  | "contentAudit"
  | "competitorReview"
  | "usabilityTest"
  | "other";

export interface ResearchSource {
  id: string;
  type: ResearchSourceType;
  title: string;
  date?: string;
  participants?: string;
  notes?: string;
}

export interface ResearchFinding {
  id: string;
  statement: string;
  sourceIds: string[];
  confidence: "low" | "medium" | "high";
  audienceIds?: string[];
  implication?: string;
}

export interface Research {
  sources: ResearchSource[];
  findings: ResearchFinding[];
  iaRationale?: string;
}

export type MigrationAction = "redirect" | "merge" | "retire" | "keep";

export interface UrlMigrationEntry {
  id: string;
  legacyPath: string;
  action: MigrationAction;
  targetPageId?: string;
  note?: string;
}

export interface UrlMigration {
  urlMap: UrlMigrationEntry[];
}

export interface SiteSpecV1 {
  $schema?: string;
  specVersion: string;
  metadata: Metadata;
  site: Site;
  business: Business;
  designSystem: DesignSystem;
  contentModel: ContentModel;
  pageTemplates: PageTemplate[];
  pages: Page[];
  navigation: Navigation[];
  research?: Research;
  urlMigration?: UrlMigration;
  forms?: Form[];
  assets?: AssetDescriptor[];
  deploymentProfiles?: DeploymentProfile[];
  extensions?: ExtensionsEnvelope;
}

export type ValidationStage = "VAL-SYN" | "VAL-REF" | "VAL-CON";
export type DiagnosticSeverity = "error" | "warning";

export interface ValidationDiagnostic {
  code: string;
  stage: ValidationStage;
  severity: DiagnosticSeverity;
  path: string;
  message: string;
  suggestion?: string;
}

export interface ValidationResult {
  valid: boolean;
  readyForGeneration: boolean;
  computedContentHash?: string;
  errors: ValidationDiagnostic[];
  warnings: ValidationDiagnostic[];
  document?: SiteSpecV1;
}

