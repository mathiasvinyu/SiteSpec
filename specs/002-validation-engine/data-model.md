# Data Model: SiteSpec Validation Engine v1

## Core Entities & Interfaces

### 1. Diagnostic Record (`ValidationDiagnostic`)
Represents a single finding during any stage of validation.

| Field | Type | Description |
|---|---|---|
| `code` | `string` | Standardized diagnostic code (e.g., `VAL-SYN-001`, `VAL-REF-001`) |
| `stage` | `"VAL-SYN" \| "VAL-REF" \| "VAL-CON"` | The validation pipeline stage where the diagnostic was identified |
| `severity` | `"error" \| "warning" \| "info"` | Diagnostic severity |
| `path` | `string` | JSON-pointer or dotted document path to the invalid node |
| `message` | `string` | Human-readable explanation of the issue |
| `suggestion` | `string?` | Optional actionable remedy or advice |

---

### 2. Validation Options (`ValidateSiteSpecOptions`)
Configuration passed to the validator execution.

| Field | Type | Default | Description |
|---|---|---|---|
| `verifyContentHash` | `boolean` | `false` | When true, verifies that `metadata.contentHash` matches computed canonical SHA-256 digest |
| `strict` | `boolean` | `false` | When true, treats any warning as an error preventing `readyForGeneration` |

---

### 3. Validation Result (`ValidationResult`)
The immutable report produced after pipeline completion.

| Field | Type | Description |
|---|---|---|
| `valid` | `boolean` | `true` if and only if zero `error` severity diagnostics exist |
| `readyForGeneration` | `boolean` | `true` if `valid` is true, status is `approved`, approval metadata is present, and hash checks pass |
| `computedContentHash` | `string?` | Computed canonical SHA-256 hash of the input document |
| `errors` | `ValidationDiagnostic[]` | Diagnostics with severity `error` |
| `warnings` | `ValidationDiagnostic[]` | Diagnostics with severity `warning` |
| `document` | `SiteSpecV1?` | Typed, parsed representation of the specification if Stage 1 succeeded |

---

### 4. Validation Stages & Error Code Taxonomy

```
+-----------------------------------------------------------------------------------+
| Stage 1: Syntactic & Schema (VAL-SYN)                                              |
| - VAL-SYN-001: YAML / JSON parse failure                                          |
| - VAL-SYN-002: Missing mandatory section (site, tokens, ia, content_model)        |
| - VAL-SYN-003: Unsupported or invalid semver version string                       |
| - VAL-SYN-004: Type or enumeration constraint violation                           |
+-----------------------------------------------------------------------------------+
                                         │ Pass (Parsed Document)
                                         ▼
+-----------------------------------------------------------------------------------+
| Stage 2: Referential Integrity (VAL-REF)                                          |
| - VAL-REF-001: Broken component reference in page block or layout                 |
| - VAL-REF-002: Unresolved entity reference in dynamic collection query            |
| - VAL-REF-003: Unresolved taxonomy reference in entity definition                 |
| - VAL-REF-004: Missing parent page in sitemap hierarchy                           |
| - VAL-REF-005: Broken internal navigation target in site menu                     |
+-----------------------------------------------------------------------------------+
                                         │ Pass / Continue
                                         ▼
+-----------------------------------------------------------------------------------+
| Stage 3: Consistency & Domain Semantics (VAL-CON)                                 |
| - VAL-CON-001: Content hash verification mismatch                                 |
| - VAL-CON-002: Circular parent-child hierarchy in sitemap                         |
| - VAL-CON-003: Duplicate identifier or slug collision                             |
| - VAL-CON-004: Malformed slug (violates canonical kebab-case format)              |
| - VAL-CON-005: WCAG AA contrast ratio failure (< 4.5:1 text/bg pair)              |
+-----------------------------------------------------------------------------------+
```

