# Build Pipeline Orchestrator Contract Specification

Package: `@sitespec/build-pipeline`

## 1. Orchestrator Interface

```typescript
export interface BuildPipelineOptions {
  specPath: string;                      // Path to canonical SiteSpec
  outputDir: string;                     // Build packaging directory
  environment: 'development' | 'staging' | 'production';
  clean?: boolean;
  skipDeploy?: boolean;                  // Allows generating and verifying without deploying
  deploymentProvider?: string;
  providerConfig?: Record<string, unknown>;
  onStageChange?: (stage: StageResult) => void;
}

export interface BuildPipelineOrchestrator {
  /**
   * Run the complete pipeline end-to-end
   */
  run(options: BuildPipelineOptions): Promise<PipelineExecutionResult>;

  /**
   * Run up to a specific stage (e.g. up to 'package' for MVP verification)
   */
  runUntil(stage: PipelineStageName, options: BuildPipelineOptions): Promise<PipelineExecutionResult>;
}

export type PipelineStageName =
  | 'validate'
  | 'generate-cms'
  | 'generate-astro'
  | 'verify'
  | 'package'
  | 'deploy';
```

## 2. CLI Interface

```bash
# Full end-to-end build and deployment
sitespec-pipeline run --spec <path/to/sitespec.json> --env production --deploy cloudflare-pages

# MVP Build & Package verification (dry run / skip deployment)
sitespec-pipeline build --spec <path/to/sitespec.json> --env staging --out ./dist/site-package

# Verify only (validate spec + verify build without deploying)
sitespec-pipeline verify --spec <path/to/sitespec.json>
```

