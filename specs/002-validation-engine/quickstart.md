# Quickstart: Validating Specifications with SiteSpec Validator

## Prerequisites
- Node.js >= 20.0.0
- npm / npx installed

## Quick Verification Scenarios

### Scenario 1: Validate Canonical Example Specification
Validate the reference enterprise specification `veridian-peak-advisory.sitespec.yaml`:

```bash
npm run validate:example
```
**Expected Outcome**:
```text
SiteSpec v1 Validation: PASS
Ready for Generation:   YES
Computed Content Hash:  ...
Errors: 0 | Warnings: 0
```
Exit code: `0`.

---

### Scenario 2: Validate With JSON Output
Run the validation with `--json` for automated CI/CD integration:

```bash
node ./dist/cli/sitespec.js validate examples/veridian-peak-advisory.sitespec.yaml --json
```

**Expected Outcome**:
A valid JSON object emitted on stdout with `"valid": true` and `"errors": []`.

---

### Scenario 3: Verify Broken Reference Rejection
Create or test an invalid specification containing an unresolvable component reference or missing entity:

```bash
# Running test suite covering invalid fixture scenarios
npm test
```

**Expected Outcome**:
All 20+ unit and integration test assertions pass, proving that invalid fixtures are deterministically caught and rejected by the validator.

