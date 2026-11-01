# Quickstart & Verification Guide: SiteSpec CLI v1

## Prerequisites
- Node.js >= 20.0.0
- Repository workspace built: `npm run build`

## Scenario 1: Step-by-Step Granular Pipeline Execution

### 1. Initialize a new project
```bash
sitespec init my-test-site
cd my-test-site
```
**Verification**: Check that `sitespec.config.yaml` is created.

### 2. Discover Business Profile
```bash
echo "# Accounting Firm\nSpecialized in corporate tax and small business audits." > business.md
sitespec discover --input business.md
```
**Verification**: Check that `business-profile.yaml` exists and contains parsed business metadata.

### 3. Generate Architecture Blueprint
```bash
sitespec architecture
```
**Verification**: Check that `architecture-blueprint.yaml` exists and includes pages, navigation, and routes.

### 4. Generate Content Model
```bash
sitespec content
```
**Verification**: Check that `content-model.yaml` exists and defines schemas and entities.

### 5. Generate Design System
```bash
sitespec design
```
**Verification**: Check that `design-system.yaml` exists and contains color tokens, typography scales, and presets.

### 6. Synthesize Canonical SiteSpec
```bash
sitespec synthesize
```
**Verification**: Check that `site.spec.yaml` is assembled and contains valid canonical specification structure.

### 7. Validate Canonical SiteSpec
```bash
sitespec validate site.spec.yaml --verify-hash
```
**Verification**: Command outputs `SiteSpec v1 Validation: PASS` and exits with code 0.

### 8. Generate Target Website
```bash
sitespec generate --target astro
```
**Verification**: Check that `./generated/astro/src/pages` contains Astro page components and layout.

---

## Scenario 2: End-to-End Orchestration via `sitespec run`

```bash
mkdir demo-run && cd demo-run
echo "# Apex Logistics\nGlobal freight shipping, air cargo, and customs clearance." > apex.md
sitespec run --input apex.md --target astro
```

**Verification**:
- Output logs each stage: `Discovery -> Architecture -> Content -> Design -> SiteSpec -> Validation -> Generation`.
- Project contains all 5 YAML files:
  - `business-profile.yaml`
  - `architecture-blueprint.yaml`
  - `content-model.yaml`
  - `design-system.yaml`
  - `site.spec.yaml`
- `generated/astro` is populated with a working Astro project.
- Exits with code 0.

