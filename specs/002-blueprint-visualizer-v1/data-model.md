# Phase 1: Data Model — Blueprint Visualizer v1

**Feature**: Blueprint Visualizer v1  
**Directory**: `specs/002-blueprint-visualizer-v1`  
**Date**: 2026-11-01  

---

## 1. Core Visualization Entities (`visualization-core`)

```text
┌────────────────────────────────────────────────────────┐
│                   VisualizationContext                 │
│  - blueprints: BlueprintCollection                     │
│  - validationReport: ValidationReport                  │
│  - activeView: ViewMode                                │
│  - selectedNodeId?: string                             │
└────────────────────────────────────────────────────────┘
                           │
       ┌───────────────────┴───────────────────┐
       ▼                                       ▼
┌────────────────────────┐           ┌────────────────────────┐
│       TreeNode         │           │       GraphNode        │
│  - id: string          │           │  - id: string          │
│  - label: string       │           │  - label: string       │
│  - type: NodeType      │           │  - category: NodeKind  │
│  - metadata: Record    │           │  - attributes: Record  │
│  - children: TreeNode[]│           │  - metrics?: Metrics   │
│  - badges: Badge[]     │           │  - status?: NodeStatus │
└────────────────────────┘           └────────────────────────┘
                                                 │
                                                 ▼
                                     ┌────────────────────────┐
                                     │       GraphEdge        │
                                     │  - id: string          │
                                     │  - source: string      │
                                     │  - target: string      │
                                     │  - label?: string      │
                                     │  - kind: EdgeKind      │
                                     │  - directed: boolean   │
                                     └────────────────────────┘
```

### Entity: `VisualizationContext`
- **id**: string (unique session or blueprint ID)
- **blueprints**: Collection of parsed blueprint instances:
  - `businessProfile?`: BusinessProfile
  - `architecture?`: ArchitectureBlueprint
  - `contentModel?`: ContentModelBlueprint
  - `designSystem?`: DesignSystemBlueprint
  - `siteSpec?`: SiteSpecDocument
- **validation**: `ValidationReport`
- **viewMode**: `"sitemap" | "navigation" | "user-journeys" | "content-model" | "design-tokens" | "sitespec" | "traceability" | "governance"`

### Entity: `TreeNode`
- **id**: string
- **label**: string (e.g. page title or route path)
- **type**: `"root" | "page" | "landing" | "section" | "menu-item"`
- **path**: string (e.g. `/services/cloud`)
- **badges**: Array of `{ label: string, variant: "primary" | "warning" | "info" }`
- **metadata**: Key-value pairs (template, cachePolicy, auth, dynamicParams)
- **children**: `TreeNode[]`

### Entity: `GraphNode` & `GraphEdge`
- **GraphNode**:
  - **id**: string
  - **label**: string
  - **category**: `"entity" | "taxonomy" | "journey-step" | "business-goal" | "sitespec-section"`
  - **attributes**: Schema fields, data types, constraints
  - **status**: `"valid" | "warning" | "error"`
- **GraphEdge**:
  - **id**: string
  - **source**: string (node ID)
  - **target**: string (node ID)
  - **kind**: `"relationship" | "journey-transition" | "lineage" | "navigation"`
  - **cardinality?**: `"1:1" | "1:N" | "N:M"`
  - **directed**: boolean

---

## 2. Traceability & Lineage Model (`packages/visualization-core`)

```text
┌─────────────────────────┐
│     Business Goal       │ (e.g., BG-01: "Lead Gen for Advisory")
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│    Architecture Page    │ (e.g., Page: "/services/advisory")
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│     Content Entity      │ (e.g., Entity: "CaseStudy", "TeamMember")
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│    SiteSpec Section     │ (e.g., Section: "case-studies-grid")
└─────────────────────────┘
```

### Entity: `TraceabilityChain`
- **id**: string
- **goal**: `{ id: string, name: string, priority: string }`
- **pages**: Array of `{ id: string, path: string, title: string }`
- **entities**: Array of `{ id: string, name: string, fields: string[] }`
- **sections**: Array of `{ id: string, name: string, component: string }`
- **confidence**: `"explicit" | "derived" | "unlinked"`

---

## 3. Validation & Governance Model

### Entity: `ValidationReport`
- **blueprintStatus**: `"draft" | "review" | "approved" | "archived"`
- **overallValid**: boolean
- **readyForGeneration**: boolean
- **completeness**:
  - `businessProfile`: `{ complete: boolean, score: number, missing: string[] }`
  - `architecture`: `{ complete: boolean, score: number, missing: string[] }`
  - `contentModel`: `{ complete: boolean, score: number, missing: string[] }`
  - `designSystem`: `{ complete: boolean, score: number, missing: string[] }`
  - `siteSpec`: `{ complete: boolean, score: number, missing: string[] }`
- **diagnostics**: Array of:
  - `facet`: `"business" | "architecture" | "content" | "design" | "sitespec"`
  - `level`: `"info" | "warning" | "error"`
  - `nodeId`: string
  - `message`: string
  - `recommendation?: string`

### Entity: `ApprovalManifest`
- **manifestVersion**: `"1.0.0"`
- **specHash**: string (SHA-256 canonical hash of specification)
- **approvedAt**: string (ISO 8601 timestamp)
- **approver**: string (reviewer identifier / name)
- **notes**: string
- **signedChecklist**: Record<string, boolean>

