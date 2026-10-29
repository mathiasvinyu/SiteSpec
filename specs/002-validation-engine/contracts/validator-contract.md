# Validation Engine Contract & CLI Specification

## 1. Programmatic API Contract

### Export Signature
```typescript
import { SiteSpecV1, ValidationResult, ValidateSiteSpecOptions } from "@sitespec/core";

export function validateSiteSpec(
  input: string | Record<string, unknown>,
  options?: ValidateSiteSpecOptions
): ValidationResult;
```

### Invariants:
- Deterministic output: Identical inputs yield identical `ValidationResult` objects.
- Non-mutating: The input document object or string is never mutated.
- Zero network activity: No external schema fetches or remote calls.
- Fail-safe: Unparseable inputs return a graceful `valid: false` result with `VAL-SYN-001` instead of throwing unhandled exceptions.

---

## 2. CLI Interface Contract

### Command:
```bash
sitespec validate <file.sitespec.yaml|json> [flags]
```

### Supported Flags:
- `--verify-hash`: Computes SHA-256 canonical hash and verifies it matches `metadata.contentHash`.
- `--strict-warnings`: Causes the command to exit with code `1` if any warnings are detected, even if `valid: true`.
- `--json`: Emits raw JSON output to `stdout` containing the complete `ValidationResult`.

### Exit Codes:
- `0`: Specification is completely valid (and no warnings if `--strict-warnings`).
- `1`: Specification contains validation errors (or warnings under `--strict-warnings`).
- `2`: System error (file not found, unreadable file, missing argument).

### JSON Output Schema:
```json
{
  "valid": true,
  "readyForGeneration": true,
  "computedContentHash": "sha256:abc...",
  "errors": [],
  "warnings": []
}
```

