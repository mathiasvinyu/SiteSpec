# Data Model: In-Context Visual Editing & Inspector Binding (Feature 034)

## Entities & Type Definitions

### 1. SiteSpec Node Pointer (`NodePointer`)
Identifies a precise node inside the canonical `sitespec.yaml`.

```typescript
export interface NodePointer {
  /** Dot-separated or array path, e.g. "pages.home.sections.0" or ["pages", "home", "sections", 0] */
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
```

### 2. Canvas Selection Event (`CanvasSelectionPayload`)
Message sent from preview iframe to parent Studio window via `postMessage`.

```typescript
export interface CanvasSelectionPayload {
  node: NodePointer;
  /** Bounding rectangle in viewport coordinates for positioning indicators */
  boundingRect: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
  /** Breadcrumb chain from root to selected element */
  breadcrumbs: Array<{ label: string; path: string }>;
}
```

### 3. Inspector Property Definition (`InspectorField`)
Model used by Studio to render dynamic form controls in the Inspector Drawer.

```typescript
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
```

### 4. Spec Node Mutation Request & Response

```typescript
export interface NodeUpdateRequest {
  /** Target workspace directory */
  workspaceDir?: string;
  /** Path inside sitespec.yaml */
  path: Array<string | number>;
  /** New value to assign at target path */
  value: any;
}

export interface NodeUpdateResponse {
  success: boolean;
  updatedPath: string;
  contentHash: string;
  error?: string;
}

export interface NodeReorderRequest {
  workspaceDir?: string;
  pageSlug: string;
  fromIndex: number;
  toIndex: number;
}

export interface NodeReorderResponse {
  success: boolean;
  pageSlug: string;
  newOrder: string[];
  error?: string;
}
```

## State Transitions

```mermaid
stateDiagram-v2
    [*] --> Idle: Canvas Loaded
    Idle --> Hovered: Pointer enters [data-sitespec-node]
    Hovered --> Idle: Pointer leaves
    Hovered --> Selected: User clicks section
    Selected --> Editing: User modifies input in Inspector Drawer
    Editing --> Saving: Debounced auto-save / blur
    Saving --> Selected: Spec updated on disk & canvas refreshed
    Selected --> Idle: User clicks outside or deselects
```
