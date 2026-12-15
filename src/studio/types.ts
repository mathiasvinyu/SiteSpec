export type ProcessTarget = 'web' | 'cms';
export type ProcessState = 'stopped' | 'starting' | 'running' | 'stopping' | 'error';

export interface ProcessStatus {
  target: ProcessTarget;
  state: ProcessState;
  available?: boolean;
  pid?: number;
  port: number;
  url: string;
  uptimeSeconds?: number;
  startedAt?: string;
  error?: string;
  recentLogs: string[];
}

export interface OrchestratorStatusResponse {
  workspaceDir: string;
  projectName: string;
  web: ProcessStatus;
  cms: ProcessStatus;
}

export interface OrchestratorStartOptions {
  workspaceDir: string;
  target?: 'all' | 'web' | 'cms';
}

export interface OrchestratorStopOptions {
  workspaceDir: string;
  target?: 'all' | 'web' | 'cms';
}

// --- Feature 034: In-Context Visual Editing & Inspector Types ---

export interface NodePointer {
  /** Dot-separated or array path, e.g. ["pages", "home", "sections", 0] */
  path: Array<string | number>;
  /** Unique ID of the section if defined, e.g. "hero-1" */
  id?: string;
  /** Section component type, e.g. "Hero", "SplitContent", "FeatureGrid" */
  type: string;
  /** Visual variant name if applicable, e.g. "split-card-grid" */
  variant?: string;
  /** Current page slug where the node resides, e.g. "home", "about", "contact" */
  pageSlug: string;
}

export interface CanvasSelectionPayload {
  node: NodePointer;
  /** Bounding rectangle in viewport coordinates for positioning indicators */
  boundingRect?: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
  /** Breadcrumb chain from root to selected element */
  breadcrumbs: Array<{ label: string; path: string }>;
}

export type StudioFieldType = 'text' | 'textarea' | 'boolean' | 'select' | 'number' | 'image-url' | 'color';

export interface InspectorField {
  key: string;
  label: string;
  type: StudioFieldType;
  value: any;
  options?: Array<{ label: string; value: string }>;
  description?: string;
  isVariant?: boolean;
}

export interface InspectorNodeState {
  pointer: NodePointer;
  title: string;
  fields: InspectorField[];
  availableVariants: string[];
  currentVariant?: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

export interface StudioBridgeMessage<T = any> {
  source: 'sitespec:canvas' | 'sitespec:studio';
  type: string;
  payload: T;
  timestamp: number;
}

// --- Feature 035: Bidirectional Headless CMS Sync & Drift Types ---

export type NormalizedFieldType = 'text' | 'textarea' | 'number' | 'boolean' | 'select' | 'relationship' | 'media' | 'json';

export interface NormalizedCMSField {
  name: string;
  label?: string;
  type: NormalizedFieldType;
  required?: boolean;
  options?: Array<{ label: string; value: string }>;
  relationTo?: string;
}

export interface NormalizedCMSCollection {
  slug: string;
  name: string;
  fields: NormalizedCMSField[];
  isGlobal?: boolean;
}

export type DriftType = 'ADDED_IN_CMS' | 'REMOVED_IN_CMS' | 'TYPE_MISMATCH' | 'IN_SYNC';

export interface FieldDriftItem {
  fieldName: string;
  collectionSlug: string;
  driftType: DriftType;
  specType?: string;
  cmsType?: string;
  details?: string;
  breaking: boolean;
  fieldDefinition?: NormalizedCMSField;
}

export interface CollectionDriftReport {
  collectionSlug: string;
  collectionName: string;
  inSync: boolean;
  driftedFields: FieldDriftItem[];
}

export interface CMSDriftResponse {
  success: boolean;
  cmsConnected: boolean;
  cmsType: 'payload' | 'wordpress' | 'unknown';
  cmsUrl?: string;
  lastChecked: string;
  overallStatus: 'in_sync' | 'drift_detected' | 'offline';
  totalDriftedFields: number;
  collections: CollectionDriftReport[];
}

export interface ReconcileFieldAction {
  collectionSlug: string;
  fieldName: string;
  action: 'accept_cms' | 'keep_spec' | 'ignore';
  fieldDefinition?: NormalizedCMSField;
}

export interface ReconcileRequest {
  workspaceDir?: string;
  actions: ReconcileFieldAction[];
  confirmRevokeApproval?: boolean;
  ifMatch?: string;
}

export interface ReconcileResponse {
  success: boolean;
  appliedCount: number;
  updatedCollections: string[];
  contentHash: string;
  etag?: string;
  revokedApproval?: boolean;
  error?: string;
}

export interface CMSWebhookPayload {
  event: 'create' | 'update' | 'delete' | 'schema_change';
  collection: string;
  id?: string | number;
  timestamp: number;
}

// --- Feature 036: AI Specification Co-Pilot Types ---

export type ProposalOperation = 'add_section' | 'update_section' | 'remove_section' | 'modify_tokens' | 'add_page';

export interface DiffLine {
  type: 'add' | 'remove' | 'normal';
  content: string;
}

export interface CopilotChangeProposal {
  proposalId: string;
  title: string;
  explanation: string;
  operation: ProposalOperation;
  targetPath: Array<string | number>;
  patchValue: any;
  beforeYaml: string;
  afterYaml: string;
  diffLines: DiffLine[];
}

export interface CopilotMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
  proposal?: CopilotChangeProposal;
  quickActions?: string[];
}

export interface CopilotChatRequest {
  workspaceDir?: string;
  message: string;
  pageSlug?: string;
  selectedNodeId?: string;
  history?: Array<{ sender: 'user' | 'assistant'; text: string }>;
}

export interface CopilotChatResponse {
  success: boolean;
  message: CopilotMessage;
  error?: string;
}

export interface CopilotApplyRequest {
  workspaceDir?: string;
  proposalId: string;
  proposal: CopilotChangeProposal;
  confirmRevokeApproval?: boolean;
  ifMatch?: string;
}

export interface CopilotApplyResponse {
  success: boolean;
  appliedPath: string;
  contentHash: string;
  etag?: string;
  revokedApproval?: boolean;
  error?: string;
}

// --- Feature 037: Automated Deployment & Edge Pipeline Types ---

export type EdgeProvider = 'cloudflare' | 'vercel' | 'netlify' | 'export-bundle';

export type DeploymentStatus = 'pending' | 'building' | 'prepared' | 'live' | 'failed';

export interface AuditCheckItem {
  id: string;
  name: string;
  category: 'accessibility' | 'seo' | 'syntax' | 'governance' | 'performance';
  passed: boolean;
  score?: number;
  details: string;
  remediation?: string;
}

export interface PreflightAuditReport {
  passed: boolean;
  canDeploy: boolean;
  totalChecks: number;
  passedChecks: number;
  failedChecks: number;
  wcagContrastRatio: number;
  checks: AuditCheckItem[];
  timestamp: string;
}

export interface DeploymentRecord {
  id: string;
  provider: EdgeProvider;
  status: DeploymentStatus;
  outputDir?: string;
  filesGenerated?: number;
  deployCommand?: string;
  draft?: boolean;
  productionUrl?: string;
  gitCommit?: string;
  timestamp: string;
  durationMs: number;
  buildLogs: string[];
  error?: string;
}

export interface DeploymentTriggerRequest {
  workspaceDir?: string;
  provider: EdgeProvider;
  customDomain?: string;
  draft?: boolean;
  skipPreflight?: boolean;
}

export interface DeploymentTriggerResponse {
  success: boolean;
  deployment: DeploymentRecord;
  error?: string;
}
