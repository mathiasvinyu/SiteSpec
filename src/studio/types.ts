export type ProcessTarget = 'web' | 'cms';
export type ProcessState = 'stopped' | 'starting' | 'running' | 'stopping' | 'error';

export interface ProcessStatus {
  target: ProcessTarget;
  state: ProcessState;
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

export type FieldType = 'text' | 'textarea' | 'boolean' | 'select' | 'number' | 'image-url' | 'color';

export interface InspectorField {
  key: string;
  label: string;
  type: FieldType;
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
