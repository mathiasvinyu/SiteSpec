# Interface Contracts: SiteSpec v1 Library & CLI (`001-define-sitespec-v1`)

**Branch**: `001-define-sitespec-v1` | **Date**: 2026-10-28 | **Spec**: [spec.md](../spec.md)

## 1. Public Library Contract (`src/index.ts`)

The canonical SiteSpec v1 package exposes pure, deterministic functions with zero dependencies on frontend frameworks, CMS SDKs, or LLM providers (`Constitution Section 4.2`).

```typescript
export type ValidationStage = "VAL-SYN" | "VAL-REF" | "VAL-CON";
export type DiagnosticSeverity = "error" | "warning";

export interface ValidationDiagnostic {
  /** Rule code, e.g. "VAL-SYN-004", "VAL-REF-002", "VAL-CON-005" */
  code: string;
  /** Pipeline stage that produced this diagnostic */
  stage: ValidationStage;
  /** Blocking error vs. non-blocking advisory warning */
  severity: DiagnosticSeverity;
  /** JSONPath to the offending element, e.g. "$.pages[0].sections[2].dataBindings.items.contentTypeId" */
  path: string;
  /** Human-readable explanation of the violation */
  message: string;
  /** Optional actionable remediation hint */
  suggestion?: string;
}

export interface ValidationResult {
  /** True if and only if errors.length === 0 */
  valid: boolean;
  /** True if valid === true and metadata.status === "approved" (with valid approval block & hash) */
  readyForGeneration: boolean;
  /** Computed canonical SHA-256 content hash ("sha256:...") when Stage 1 succeeds */
  computedContentHash?: string;
  /** All blocking error diagnostics across VAL-SYN, VAL-REF, and VAL-CON */
  errors: ValidationDiagnostic[];
  /** All non-blocking advisory warnings (VAL-CON-007) */
  warnings: ValidationDiagnostic[];
  /** Strongly-typed parsed SiteSpec v1 document when Stage 1 succeeds */
  document?: SiteSpecV1;
}

/**
 * Parses a YAML or JSON string (or raw object) and runs the Three-Stage Validation Pipeline.
 */
export function validateSiteSpec(
  input: string | Record<string, unknown>,
  options?: { verifyContentHash?: boolean }
): ValidationResult;

/**
 * Computes the deterministic SHA-256 content hash (`sha256:<64-hex>`) of a SiteSpec document,
 * excluding volatile audit fields (`metadata.contentHash`, `metadata.updatedAt`, `metadata.approval.approvedAt`).
 */
export function computeContentHash(spec: SiteSpecV1 | Record<string, unknown>): string;

/**
 * Serializes a SiteSpec v1 document into canonical, deterministic YAML or canonical JSON
 * with updated `metadata.contentHash`.
 */
export function formatSiteSpec(
  spec: SiteSpecV1,
  format: "yaml" | "json"
): string;
```

---

## 2. Adapter Capability Pre-Flight Contract (`src/capabilities.ts`)

Enforces `Constitution Section 4.4 & 7.4` and `User Story 3` prior to running any target generator.

```typescript
export type AdapterRole = "frontend" | "cms" | "dataLayer" | "deployment";

export interface AdapterCapabilityManifest {
  adapterId: string;
  role: AdapterRole;
  version: string;
  /** SemVer range of supported SiteSpec versions, e.g. "^1.0.0" */
  supportedSpecVersionRange: string;
  /** Supported componentTypes (required for role === "frontend") */
  supportedComponentTypes?: ComponentType[];
  /** Supported field types (required for role === "cms" | "dataLayer") */
  supportedFieldTypes?: FieldType[];
  /** Supported rendering modes (required for role === "frontend" | "deployment") */
  supportedRenderingModes?: RenderingMode[];
  /** Supported deployment runtime capabilities (required for role === "deployment") */
  supportedDeploymentCapabilities?: DeploymentCapability[];
}

export interface CompatibilityReport {
  compatible: boolean;
  adapterId: string;
  role: AdapterRole;
  unmetCapabilities: Array<{
    path: string;
    requestedCapability: string;
    reason: string;
  }>;
}

export function checkAdapterCompatibility(
  spec: SiteSpecV1,
  manifest: AdapterCapabilityManifest
): CompatibilityReport;
```

---

## 3. Schema Migration Contract (`src/migration.ts`)

Enforces `Constitution Section 6.1 & 6.4` and `User Story 4`.

```typescript
export interface MigrationResult {
  fromVersion: string;
  toVersion: string;
  migratedSpec: SiteSpecV1;
  contentHash: string;
  appliedSteps: string[];
}

export function migrateSpec(
  rawSpec: Record<string, unknown>,
  targetVersion?: string
): MigrationResult;
```

---

## 4. CLI Contract (`sitespec`)

Provides fast local and CI verification (`Constitution Section 9.2`):

```text
sitespec validate <file.sitespec.yaml|json> [--strict-warnings] [--verify-hash] [--json]
  Exit 0: Zero errors (prints summary + warnings if any)
  Exit 1: One or more validation errors (prints path-addressed diagnostics)

sitespec hash <file.sitespec.yaml|json> [--write]
  Computes and prints (or updates in-place with --write) metadata.contentHash

sitespec check-compat <file.sitespec.yaml|json> --manifest <adapter-manifest.json>
  Exit 0: Specification is 100% compatible with the target adapter manifest
  Exit 1: Incompatible capabilities detected

sitespec export-schema [--out schemas/v1/sitespec.schema.json]
  Deterministically generates the JSON Schema Draft 2020-12 file from the canonical model
```

