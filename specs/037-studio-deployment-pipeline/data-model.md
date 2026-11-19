# Data Model: Automated Deployment & Edge Production Pipeline (Feature 037)

## Entities & Type Definitions

### 1. Preflight Audit Results

```typescript
export interface AuditCheckItem {
  id: string;
  name: string;
  category: 'accessibility' | 'seo' | 'syntax' | 'performance';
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
```

### 2. Edge Provider & Deployment Configuration

```typescript
export type EdgeProvider = 'cloudflare' | 'vercel' | 'netlify' | 'export-bundle';

export type DeploymentStatus = 'pending' | 'building' | 'live' | 'failed';

export interface DeploymentRecord {
  id: string;
  provider: EdgeProvider;
  status: DeploymentStatus;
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
  skipPreflight?: boolean;
}

export interface DeploymentTriggerResponse {
  success: boolean;
  deployment: DeploymentRecord;
  error?: string;
}
```
