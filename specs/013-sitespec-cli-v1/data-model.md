# Data Model: SiteSpec CLI v1

## Entities & Contracts

### 1. Project Configuration (`sitespec.config.yaml`)
Defines the local project context, default adapters, and build settings.

```yaml
version: "1.0.0"
name: "my-accounting-site"
pipeline:
  defaultTarget: "astro" # or "wordpress"
  targets:
    astro:
      outDir: "./generated/astro"
    wordpress:
      outDir: "./generated/wordpress"
  deployment:
    provider: "cloudflare"
    distDir: "./dist"
artefacts:
  businessProfile: "./business-profile.yaml"
  architectureBlueprint: "./architecture-blueprint.yaml"
  contentModel: "./content-model.yaml"
  designSystem: "./design-system.yaml"
  siteSpec: "./site.spec.yaml"
```

### 2. Pipeline Execution Context (`ExecutionContext`)
Runtime data structure maintained during pipeline execution (`sitespec run` or individual commands).

| Field | Type | Description |
|---|---|---|
| `projectRoot` | `string` | Absolute path to the active project directory |
| `config` | `ProjectConfig` | Parsed configuration from `sitespec.config.yaml` or CLI overrides |
| `options` | `GlobalCliOptions` | Flags: `verbose`, `quiet`, `json`, `nonInteractive`, `review`, `approve` |
| `artifacts` | `Record<ArtifactKey, string>` | Paths to existing or generated YAML artefact files |
| `stages` | `StageExecutionRecord[]` | History and timings of executed pipeline stages |

### 3. Stage Execution Record (`StageExecutionRecord`)
Tracks status, duration, and diagnostics for each pipeline step.

| Field | Type | Description |
|---|---|---|
| `stageName` | `string` | Identifier (e.g., `discover`, `architecture`, `content`, `design`, `synthesize`, `validate`, `generate`) |
| `status` | `'pending' \| 'running' \| 'completed' \| 'failed' \| 'skipped'` | Current stage state |
| `startedAt` | `string` | ISO 8601 timestamp |
| `completedAt` | `string` | ISO 8601 timestamp |
| `outputArtefacts` | `string[]` | Relative paths of artefacts produced |
| `diagnostics` | `DiagnosticItem[]` | Warnings and errors emitted during stage execution |

### 4. Review Summary Model (`ReviewSummary`)
Data structure passed to review renderers for human inspection before approval.

| Field | Type | Description |
|---|---|---|
| `artefactType` | `'business-profile' \| 'architecture' \| 'content' \| 'design' \| 'spec'` | Type of artefact being inspected |
| `title` | `string` | Human-readable title or project identifier |
| `summary` | `Record<string, unknown>` | Extracted summary metrics (e.g. page count, entity count, color count) |
| `details` | `Record<string, unknown>` | Structured sections (sitemap tree, content relationships, token values) |
| `approvalStatus` | `{ approved: boolean; approver?: string; timestamp?: string }` | Current approval metadata |

### 5. Artefact State Transitions

```text
[Raw Input: business.md]
        │
        ▼ (sitespec discover)
[business-profile.yaml]
        │
        ▼ (sitespec architecture)
[architecture-blueprint.yaml]
        │
        ▼ (sitespec content)
[content-model.yaml]
        │
        ▼ (sitespec design)
[design-system.yaml]
        │
        ▼ (sitespec synthesize)
[site.spec.yaml (Canonical)]
        │
        ├──────────────────────┬──────────────────────┐
        ▼ (sitespec validate)  ▼ (sitespec generate)  ▼ (sitespec review)
[Validation Diagnostic]    [Target Code (Astro/WP)]  [Terminal UI Overview]
                               │
                               ▼ (sitespec build & deploy)
                           [Verified Deployment Bundle]
```

