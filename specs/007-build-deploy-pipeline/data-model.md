# Phase 1 Data Model: Build & Deployment Pipeline v1

## 1. Domain Entities & Schemas

### 1.1 Pipeline Context & Configuration
```typescript
export type EnvironmentTier = 'development' | 'staging' | 'production';

export interface PipelineConfig {
  specPath: string;                      // Path to canonical SiteSpec (JSON/YAML)
  outputDir: string;                     // Root destination for build packages (.sitespec-pkg)
  environment: EnvironmentTier;          // Target operational environment
  clean?: boolean;                       // Full clean build vs cached
  skipDeploy?: boolean;                  // For MVP milestone: generate + build + package only
  deploymentProvider?: string;           // E.g. "cloudflare-pages"
  providerConfig?: Record<string, unknown>; // Adapter-specific config (tokens, account IDs)
}

export interface EnvironmentConfig {
  name: EnvironmentTier;
  publicUrl?: string;
  cmsApiUrl?: string;
  graphqlEndpoint?: string;
  deploymentTarget: {
    provider: string;                    // e.g. "cloudflare-pages"
    projectId: string;
    accountId?: string;
    branch?: string;
  };
  secrets?: Record<string, string>;      // Isolated credentials (e.g. API tokens)
}
```

### 1.2 Pipeline Stage & Execution Tracking
```typescript
export type StageStatus = 'pending' | 'running' | 'succeeded' | 'failed' | 'skipped';

export interface StageResult<T = unknown> {
  stage: string;                         // E.g. "validate", "generate:cms", "verify:build"
  status: StageStatus;
  startedAt: string;
  completedAt: string;
  durationMs: number;
  output?: T;
  diagnostics: StageDiagnostic[];
}

export interface StageDiagnostic {
  level: 'info' | 'warn' | 'error';
  code: string;
  message: string;
  path?: string;
}

export interface PipelineExecutionResult {
  runId: string;
  specId: string;
  specHash: string;
  environment: EnvironmentTier;
  status: 'succeeded' | 'failed';
  startedAt: string;
  completedAt: string;
  totalDurationMs: number;
  stages: StageResult[];
  packagePath?: string;
  deploymentResult?: DeploymentResult;
}
```

### 1.3 Verification Report
```typescript
export interface VerificationCheck {
  id: string;                            // E.g. "spec-schema-valid", "astro-build", "graphql-exposure"
  name: string;
  passed: boolean;
  durationMs: number;
  details?: string;
  error?: string;
}

export interface VerificationReport {
  timestamp: string;
  passed: boolean;
  totalChecks: number;
  passedChecks: number;
  failedChecks: number;
  checks: VerificationCheck[];
}
```

### 1.4 Build Package Manifest (`manifest.json`)
```typescript
export interface BuildPackageManifest {
  manifestVersion: '1.0.0';
  specProvenance: {
    siteId: string;
    siteTitle: string;
    specVersion: string;
    specHash: string;
    timestamp: string;
  };
  generatorVersions: {
    buildPipeline: string;
    validationEngine: string;
    wordpressAdapter: string;
    acfAdapter: string;
    wpgraphqlAdapter: string;
    astroGenerator: string;
  };
  environment: EnvironmentTier;
  buildOutputs: {
    frontendDir: string;
    cmsDir: string;
    verificationReportFile: string;
  };
  checksums: Record<string, string>;      // File path -> SHA256 content hash
}
```

### 1.5 Deployment Contract Entities
```typescript
export interface DeploymentInput {
  packagePath: string;
  manifest: BuildPackageManifest;
  environment: EnvironmentConfig;
  dryRun?: boolean;
}

export interface DeploymentResult {
  deploymentId: string;
  provider: string;                      // E.g. "cloudflare-pages"
  url: string;                           // Production or preview URL
  aliasUrl?: string;
  status: 'deployed' | 'failed';
  deployedAt: string;
  providerMetadata?: Record<string, unknown>;
}
```

