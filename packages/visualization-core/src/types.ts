import { z } from "zod";

export type ViewMode =
  | "sitemap"
  | "navigation"
  | "user-journeys"
  | "content-model"
  | "design-tokens"
  | "sitespec"
  | "traceability"
  | "governance"
  | "timeline";

export interface Badge {
  label: string;
  variant: "primary" | "secondary" | "success" | "warning" | "danger" | "info" | "neutral";
}

export interface TreeNode {
  id: string;
  label: string;
  type: "root" | "page" | "landing" | "section" | "menu-item";
  path: string;
  badges?: Badge[];
  metadata?: Record<string, unknown>;
  children: TreeNode[];
}

export type NodeCategory =
  | "entity"
  | "taxonomy"
  | "journey-step"
  | "business-goal"
  | "sitespec-section"
  | "token";

export interface NodeAttribute {
  name: string;
  type: string;
  required?: boolean;
  isPrimary?: boolean;
  isForeign?: boolean;
  referenceTo?: string;
  description?: string;
}

export interface GraphNode {
  id: string;
  label: string;
  category: NodeCategory;
  attributes?: NodeAttribute[];
  status?: "valid" | "warning" | "error";
  metrics?: Record<string, string | number>;
  metadata?: Record<string, unknown>;
}

export type EdgeKind = "relationship" | "journey-transition" | "lineage" | "navigation";
export type Cardinality = "1:1" | "1:N" | "N:M";

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  kind: EdgeKind;
  label?: string;
  cardinality?: Cardinality;
  directed: boolean;
  metadata?: Record<string, unknown>;
}

export interface TraceabilityStep {
  type: "business-goal" | "architecture-page" | "content-entity" | "sitespec-section";
  id: string;
  name: string;
  detail?: string;
}

export interface TraceabilityChain {
  id: string;
  goalId?: string;
  pageId?: string;
  entityId?: string;
  sectionId?: string;
  steps: TraceabilityStep[];
  confidence: "explicit" | "derived" | "unlinked";
}

/** One line of the generation checklist: a rule that must hold before an approved site can be built. */
export interface GateCheck {
  id: string;
  label: string;
  pass: boolean;
  detail: string;
}

export interface FacetCompleteness {
  complete: boolean;
  score: number; // 0 to 100
  missing: string[];
  /** Short human summary shown beside the score, for example "12 TODO placeholders". */
  detail?: string;
}

export interface DiagnosticItem {
  facet: "business" | "architecture" | "content" | "design" | "sitespec";
  level: "info" | "warning" | "error";
  nodeId: string;
  message: string;
  recommendation?: string;
}

export interface ValidationReport {
  blueprintStatus: "draft" | "review" | "approved" | "archived";
  overallValid: boolean;
  readyForGeneration: boolean;
  completeness: {
    businessProfile: FacetCompleteness;
    architecture: FacetCompleteness;
    contentModel: FacetCompleteness;
    designSystem: FacetCompleteness;
    siteSpec: FacetCompleteness;
  };
  diagnostics: DiagnosticItem[];
  /** Present when the report was derived from a real SiteSpec: the same rules the generation gate applies. */
  gateChecks?: GateCheck[];
}

export interface ApprovalManifest {
  manifestVersion: "1.0.0";
  specHash: string;
  approvedAt: string;
  approver: string;
  notes?: string;
  signedChecklist: Record<string, boolean>;
  /** Results of the automated checks at the moment of approval. */
  automatedGates?: Record<string, boolean>;
}

export interface BlueprintCollection {
  businessProfile?: Record<string, unknown>;
  architecture?: Record<string, unknown>;
  contentModel?: Record<string, unknown>;
  designSystem?: Record<string, unknown>;
  siteSpec?: Record<string, unknown>;
}

export interface VisualizationContext {
  id: string;
  blueprints: BlueprintCollection;
  validationReport: ValidationReport;
  activeView: ViewMode;
  selectedNodeId?: string;
  searchQuery?: string;
}

