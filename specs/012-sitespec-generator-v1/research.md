# Research & Technology Decisions: SiteSpec Generator v1

**Feature**: SiteSpec Generator v1  
**Date**: 2026-10-31  
**Status**: Completed  

---

## 1. Package Modularization & Separation of Concerns

### Decision
Structure generator capabilities across two dedicated packages:
1. `packages/sitespec-assembly`: Pure functional transformation library containing mapping rules, cross-blueprint referential validators, conflict detectors, and deterministic normalization algorithms. Zero I/O, zero network dependencies, 100% pure TypeScript functions.
2. `packages/sitespec-generator`: Service layer, repository management, file system I/O, CLI command interface, and pipeline orchestrator consuming `sitespec-assembly` and connecting with existing `packages/sitespec-validation`.

### Rationale
- **Constitution Core Principle XI (Separation Of Concerns)**: Hard separation between the pure domain normalization compiler (`sitespec-assembly`) and the platform orchestration control plane / CLI tooling (`sitespec-generator`).
- Pure assembly functions can be executed in any environment (Node.js, browser studio, worker, edge runtime) with sub-second execution speeds.
- Enables golden snapshot unit testing with zero filesystem mocking.

### Alternatives Considered
- *Single monolith `packages/sitespec-generator`*: Would mix filesystem/CLI concerns with pure mapping logic, complicating unit test isolation and future web-based studio integration.
- *Four separate packages (`sitespec-mapping`, `sitespec-conflict`, `sitespec-assembly`, `sitespec-generator`)*: Over-fragmentation of closely coupled pure mapping and assembly rules, increasing monorepo overhead without clear functional boundaries.

---

## 2. Ingestion & Pre-Synthesis Cross-Blueprint Validation

### Decision
Establish an explicit `PreSynthesisValidator` that inspects the 4 input blueprints as an aggregated `BlueprintBundle` prior to any AST / SiteSpec generation:
1. **Structural Verification**: Check that each blueprint conforms to its package schema (`BusinessProfileSchema`, `ArchitectureBlueprintSchema`, `ContentModelBlueprintSchema`, `DesignSystemBlueprintSchema`) and is marked `approved` (or explicitly overridden by `--allow-draft-inputs`).
2. **Cross-Blueprint Referential Integrity**:
   - Every entity referenced in `architectureBlueprint.pages[].sections[].dataBinding` MUST exist in `contentModelBlueprint.entities`.
   - Every taxonomy referenced in `architectureBlueprint` or `contentModelBlueprint` MUST resolve.
   - Every navigation target slug MUST match a declared page slug in `architectureBlueprint.pages` or be an explicit external URI.
   - Design tokens referenced in architecture component layout rules MUST match defined tokens in `designSystemBlueprint.tokens`.
   - Route collisions between page paths (`/services`) and entity archive paths (`/services`) are flagged immediately.

### Rationale
- Catching semantic mismatches early saves downstream compilers from failing with cryptic type errors.
- Adheres to Constitution Section 9 (Clear Diagnostic Errors): emits path-addressed diagnostics with remediation guidance before generating partial specs.

### Alternatives Considered
- *Validate during downstream `sitespec-validation` only*: Post-assembly validation would detect some schema issues, but cannot pinpoint which upstream blueprint caused the discrepancy, losing source provenance.

---

## 3. Mapping Strategy & Traceability (Provenance)

### Decision
Define four explicit mapping modules within `packages/sitespec-assembly/src/mapping/`:
- `mapBusinessProfile(profile: BusinessProfile): SiteSpecBusiness`
- `mapArchitectureBlueprint(blueprint: ArchitectureBlueprint): { pages, navigation, journeys }`
- `mapContentModelBlueprint(blueprint: ContentModelBlueprint): SiteSpecContentModel`
- `mapDesignSystemBlueprint(blueprint: DesignSystemBlueprint): SiteSpecDesignTokens`

Each synthesized top-level node and entity preserves a `_provenance` metadata record:
```json
{
  "sourceBlueprint": "architecture-blueprint",
  "sourceId": "page-home",
  "version": "1.0.0",
  "synthesizedAt": "2026-10-31T08:50:00Z"
}
```
This metadata is maintained in memory during synthesis and emitted as a separate `synthesis-provenance.json` artifact (or embedded in development builds), keeping the final production canonical SiteSpec JSON pure and compliant with `sitespec.schema.json`.

### Rationale
- Preserves full auditability so stakeholders can trace every page, entity, or token back to its creative source.
- Avoids violating the canonical SiteSpec schema by keeping extended debugging provenance segregated or stripped in production builds.

---

## 4. Conflict Detection & Disambiguation Strategy

### Decision
Implement deterministic conflict detection categorizing issues into:
1. **Critical Blocking Conflicts (Errors)**:
   - Route collisions (duplicate URL paths between pages and archives)
   - Dangling entity references (component binds unknown content model)
   - Type incompatibilities
2. **Advisory Non-Blocking Conflicts (Warnings)**:
   - Entity defined in Content Model but never referenced by any Page Section
   - Navigation label differing slightly from page title
   - Missing optional metadata (e.g. social share image)

For interactive resolution, provide a `ConflictResolutionStrategy` configuration object where explicit resolutions can be passed (e.g., rename colliding route, alias missing token).

### Rationale
- Prevents silent failures or heuristic guesswork.
- Gives users transparency and explicit control.

---

## 5. Versioning & Human Approval Lifecycle

### Decision
The generated SiteSpec transitions strictly across:
1. `draft`: Generated directly from draft or incomplete blueprints (dry-run mode).
2. `candidate`: Successfully synthesized from 4 approved blueprints, passes all syntactic and cross-blueprint validations, accompanied by a human-readable synthesis report.
3. `approved`: Explicitly authorized by human review. Receives an immutable SHA-256 `contentHash`, timestamp, and approver signature. Only `approved` specifications are accepted by downstream compilers.

### Rationale
- Enforces Constitution Core Principle VII ("Human Review Before Generation") and Core Principle XIV ("Automation With Human Oversight").
- Guarantees downstream target adapters (`packages/astro-generator`, `packages/wordpress-adapter`, etc.) only compile vetted, immutable snapshots.

---

## 6. Deterministic Serialization & Content Hashing

### Decision
All synthesized SiteSpec objects are passed through a deterministic JSON canonicalizer (recursive object key sorting, normalized array ordering for entities, standard UTF-8 indentation) before SHA-256 hash calculation.

### Rationale
- Constitution Core Principle X ("Regenerable Websites") and Principle IX ("Versionable Specifications"): guarantees that running the generator with identical blueprint inputs produces byte-for-byte identical output and checksums across any operating system.
