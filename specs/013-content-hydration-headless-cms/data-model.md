# Data Model: Phase 5 – Content Hydration & Headless CMS Adapters

**Feature**: Content Hydration & Headless CMS Adapters (`specs/013-content-hydration-headless-cms`)  
**Date**: 2026-11-08

## 1. Core Entities & Types

### 1.1 ContentEntityDefinition
Represents canonical entity models in SiteSpec (located under `spec.contentModel.entities` or `spec.site.entities`).

```typescript
export interface ContentEntityDefinition {
  id: string;                      // Unique machine identifier (e.g. "case-study")
  name: string;                    // Human-readable singular name (e.g. "Case Study")
  pluralName: string;              // Human-readable plural name (e.g. "Case Studies")
  slug: string;                    // URL / machine slug (e.g. "case-studies")
  description?: string;            // Editorial guidance
  icon?: string;                   // UI icon identifier
  fields: ContentFieldDefinition[];// Field declarations
  taxonomies?: string[];           // Associated taxonomy keys
  isSingleton?: boolean;           // True for global/settings entities
}

export type ContentFieldType =
  | 'string'
  | 'text'
  | 'markdown'
  | 'number'
  | 'boolean'
  | 'date'
  | 'image'
  | 'media'
  | 'reference'
  | 'repeater'
  | 'select';

export interface ContentFieldDefinition {
  name: string;                    // Field key in snake_case or camelCase (e.g. "client_name")
  label: string;                   // Human label (e.g. "Client Name")
  type: ContentFieldType;          // Abstract field type
  required?: boolean;              // Mandatory constraint
  defaultValue?: unknown;          // Default fallback
  options?: string[];              // Options for select/enum
  referenceTo?: string;            // Target entity ID when type === 'reference'
  fields?: ContentFieldDefinition[];// Subfields when type === 'repeater'
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
}
```

---

### 1.2 HydratedRecord
A simulated or populated instance of an entity record ready for static site route rendering.

```typescript
export interface HydratedRecord {
  id: string;                      // Unique instance identifier (e.g. "case-study-01")
  entityId: string;                // Parent entity reference (e.g. "case-study")
  slug: string;                    // URL segment (e.g. "apex-logistics-cloud-migration")
  title: string;                   // Record display title
  data: Record<string, unknown>;   // Populated field values
  metadata: {
    createdAt: string;             // ISO-8601 date
    updatedAt: string;             // ISO-8601 date
    author?: string;               // Assigned author name/id
    status: 'published' | 'draft';
  };
}

export interface HydratedDataset {
  archetype: string;               // Sector/archetype context (e.g. "saas", "legal")
  generatedAt: string;
  collections: Record<string, HydratedRecord[]>; // Keyed by entity slug or ID
}
```

---

### 1.3 CMSExportBundle
Emitted configuration bundle targeting a specific CMS backend.

```typescript
export interface CMSExportBundle {
  target: 'wordpress' | 'payload' | 'sanity';
  version: string;
  timestamp: string;
  files: Record<string, string>;   // Output relative path -> file contents
  entitiesProcessed: string[];     // List of entity IDs converted
  queries?: Record<string, string>;// Emitted GraphQL/REST query documents
}
```

---

## 2. Relational Mapping Rules

```mermaid
erDiagram
    ContentEntityDefinition ||--|{ ContentFieldDefinition : contains
    ContentEntityDefinition ||--o{ HydratedRecord : generates
    HydratedRecord ||--o{ HydratedRecord : "references (relational foreign key)"
    ContentEntityDefinition ||--|| CMSExportBundle : "compiles into"
```

1. **Entity to Route Parameter Resolution**:
   - A route `src/pages/services/[slug].astro` extracts items from collection `services`.
   - Each `HydratedRecord` produces a route params object: `{ params: { slug: record.slug }, props: { item: record } }`.
2. **Relational Constraints**:
   - If `field.type === 'reference'` and `field.referenceTo === 'team'`, `record.data[field.name]` MUST be a valid `id` or `slug` from `collections['team']`.
   - In CMS adapters (ACF/WordPress), this translates to a `post_object` or `relationship` field with `post_type: ['team']`.
3. **Deterministic Seed Derivation**:
   - The generator seeds records deterministically using a hash of `(spec.metadata.id + entity.id + recordIndex)` to ensure static builds are reproducible.

