# Research: Bidirectional Headless CMS Sync & Drift Detection (Feature 035)

## Problem Statement
In modern headless deployments (such as SiteSpec + Payload CMS v3 or WordPress ACF), content teams frequently add new fields, modify options, or create collections directly inside the CMS admin interface. Meanwhile, developers may update `sitespec.yaml`. Without an automated sync and drift detection mechanism, schemas diverge, leading to missing data in Astro/Next.js frontend views, broken builds, and degradation of the specification as the single source of truth.

## Key Technical Decisions & Rationale

### 1. CMS Schema Introspection Strategy
- **Decision**: Multi-adapter schema extractor targeting local Payload CMS v3 (`apps/cms/src/payload.config.ts` or Payload REST/GraphQL introspect API) and WordPress REST (`/wp-json/wp/v2/types` or ACF export).
- **Rationale**:
  - Payload v3 exposes collections, globals, and field definitions in `payload.config.ts` or via the `/api/payload/schema` endpoint.
  - A standardized introspection normalizer converts diverse CMS representations into canonical SiteSpec entity definitions (`EntityDefinition`).
- **Alternatives Considered**:
  - *Direct database inspection (PostgreSQL/SQLite)*: Tightly couples Studio to the database driver and requires direct database credentials. Schema-level introspection via CMS config/API is much cleaner and portable.

### 2. Drift Classification Engine
- **Decision**: Three-way structural diffing using `@sitespec/blueprint-diff` / AST diffing.
- **Classification Categories**:
  - `ADDED_IN_CMS`: Field exists in CMS but not in `sitespec.yaml`. Safe to import.
  - `REMOVED_IN_CMS`: Field exists in `sitespec.yaml` but missing in CMS. Warning flag.
  - `TYPE_MISMATCH`: Field exists in both but with conflicting data types (e.g., `text` vs `array`). Requires explicit confirmation.
  - `IN_SYNC`: Both schemas match exactly in name, type, and required constraints.
- **Rationale**:
  - Clear, categorical feedback prevents unintentional data destruction.
  - Granular field-by-field acceptance allows users to cherry-pick which CMS changes to accept.

### 3. Non-Destructive Spec Reconciliation
- **Decision**: Leverage `NodeMutator` (from Feature 034) with `yaml.parseDocument` to append newly accepted fields under `collections` or `entities` in `sitespec.yaml`.
- **Rationale**:
  - Preserves comments, formatting, and indentation in the target `sitespec.yaml`.
  - Avoids overwriting unselected fields or destroying custom metadata.

### 4. Real-Time Webhook & Polling Lifecycle
- **Decision**: Lightweight webhook endpoint (`POST /api/studio/cms/sync`) combined with a 15-second background polling health-check when the CMS dev server is running.
- **Rationale**:
  - Webhooks provide instant zero-latency notifications when an editor saves in Payload CMS.
  - Polling fallback handles cases where webhooks are not yet registered or configured in the CMS instance.

## Summary of Chosen Technologies
- **Runtime**: Node.js 20+, TypeScript 5+
- **YAML Manipulation**: `NodeMutator` using `yaml` AST
- **CMS Target**: Payload CMS v3 (primary), WordPress ACF (secondary)
- **Testing**: Vitest for drift detection algorithms, schema normalizers, and API endpoints
