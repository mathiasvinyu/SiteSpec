# Data Model: SiteSpec Generator v1

**Feature**: SiteSpec Generator v1  
**Date**: 2026-10-31  
**Status**: Completed  

---

## 1. Domain Entities

### `BlueprintBundle`
Represents the complete set of aggregated upstream planning blueprints.

| Field | Type | Required | Description |
|---|---|---|---|
| `businessProfile` | `BusinessProfile` | Yes | Validated business profile from `packages/business-discovery` |
| `architectureBlueprint` | `ArchitectureBlueprint` | Yes | Validated architecture blueprint from `packages/architecture-blueprint` |
| `contentModelBlueprint` | `ContentModelBlueprint` | Yes | Validated content blueprint from `packages/content-blueprint` |
| `designSystemBlueprint` | `DesignSystemBlueprint` | Yes | Validated design blueprint from `packages/design-blueprint` |
| `metadata` | `BundleMetadata` | Yes | Ingestion timestamp, source paths, versions |

### `BundleMetadata`
| Field | Type | Required | Description |
|---|---|---|---|
| `bundleId` | `string` | Yes | Unique bundle UUID |
| `createdAt` | `string` (ISO 8601) | Yes | Creation timestamp |
| `sourceLocations` | `Record<string, string>` | Yes | File path or URI for each blueprint |
| `versions` | `Record<string, string>` | Yes | Schema version for each blueprint |

---

### `CrossValidationResult`
Result of evaluating referential integrity and consistency across all four blueprints.

| Field | Type | Required | Description |
|---|---|---|---|
| `valid` | `boolean` | Yes | True if zero errors exist |
| `diagnostics` | `ValidationDiagnostic[]` | Yes | List of errors and warnings |
| `stats` | `ValidationStats` | Yes | Total counts of inspected entities, pages, tokens |

### `ValidationDiagnostic`
| Field | Type | Required | Description |
|---|---|---|---|
| `code` | `string` | Yes | E.g. `ERR_DANGLING_ENTITY_REF`, `WARN_UNUSED_TOKEN` |
| `severity` | `'error' \| 'warning'` | Yes | Diagnostic severity |
| `message` | `string` | Yes | Human-readable explanation |
| `sourceBlueprint` | `'business' \| 'architecture' \| 'content' \| 'design'` | Yes | Originating blueprint |
| `path` | `string` | Yes | JSON pointer / dot-path (e.g. `pages[0].sections[2].dataBinding`) |
| `remediation` | `string` | No | Actionable guidance for user |

---

### `SynthesisReport`
Human-readable review summary of the generated candidate specification.

| Field | Type | Required | Description |
|---|---|---|---|
| `generatedAt` | `string` (ISO 8601) | Yes | Timestamp of generation |
| `siteName` | `string` | Yes | Extracted site name |
| `status` | `'draft' \| 'candidate' \| 'approved'` | Yes | Current specification status |
| `pageCount` | `number` | Yes | Total synthesized pages |
| `entityCount` | `number` | Yes | Total content entities |
| `tokenCount` | `number` | Yes | Total design tokens mapped |
| `navigationMenuCount` | `number` | Yes | Total navigation menus |
| `journeyCount` | `number` | Yes | Total user journeys |
| `validationSummary` | `{ errors: number, warnings: number }` | Yes | Validation counts |
| `provenanceSummary` | `Record<string, { source: string, count: number }>` | Yes | Item count per source blueprint |

---

### `SynthesisResult`
The complete return value of the generator.

| Field | Type | Required | Description |
|---|---|---|---|
| `success` | `boolean` | Yes | Whether synthesis succeeded without fatal errors |
| `siteSpec` | `SiteSpec \| null` | Yes | The generated canonical SiteSpec (or null if failed) |
| `report` | `SynthesisReport` | Yes | Summary report for stakeholders |
| `diagnostics` | `ValidationDiagnostic[]` | Yes | All emitted warnings and errors |
| `contentHash` | `string \| null` | Yes | Deterministic SHA-256 hash of canonical JSON |

---

## 2. Specification State Lifecycle

```
[ Ingest Blueprints ]
         │
         ▼
[ Pre-Synthesis Cross-Validation ] ──(Errors Found)──► [ Conflict / Diagnostic Report ]
         │ (Zero Errors)
         ▼
[ Deterministic Mapping & Assembly ]
         │
         ▼
[ Post-Assembly SiteSpec Validation ]
         │
         ▼
[ Candidate SiteSpec ] ◄── Hashes computed, review summary displayed
         │
         ▼ (Human Review & Explicit Sign-off)
[ Approved SiteSpec ] ──► Handed to downstream compilers (Astro, WordPress, etc.)
```
