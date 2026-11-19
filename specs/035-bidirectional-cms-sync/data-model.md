# Data Model: Bidirectional Headless CMS Sync & Drift Detection (Feature 035)

## Entities & Type Definitions

### 1. Normalized CMS Field & Collection Schema

```typescript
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
```

### 2. Drift Report & Difference Model

```typescript
export type DriftType = 'ADDED_IN_CMS' | 'REMOVED_IN_CMS' | 'TYPE_MISMATCH' | 'IN_SYNC';

export interface FieldDriftItem {
  fieldName: string;
  collectionSlug: string;
  driftType: DriftType;
  specType?: string;
  cmsType?: string;
  details?: string;
  breaking: boolean;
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
```

### 3. Reconciliation Request & Response

```typescript
export interface ReconcileFieldAction {
  collectionSlug: string;
  fieldName: string;
  action: 'accept_cms' | 'keep_spec' | 'ignore';
  fieldDefinition?: NormalizedCMSField;
}

export interface ReconcileRequest {
  workspaceDir?: string;
  actions: ReconcileFieldAction[];
}

export interface ReconcileResponse {
  success: boolean;
  appliedCount: number;
  updatedCollections: string[];
  contentHash: string;
  error?: string;
}
```

### 4. CMS Webhook Event Payload

```typescript
export interface CMSWebhookPayload {
  event: 'create' | 'update' | 'delete' | 'schema_change';
  collection: string;
  id?: string | number;
  timestamp: number;
}
```
