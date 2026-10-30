# Quickstart Validation Guide: Build & Deployment Pipeline v1

This guide provides end-to-end steps to validate the pipeline both before and after cloud deployment integration.

## Scenario A: MVP Validation (SiteSpec → Generate → Build → Package)

**Goal**: Validate that a canonical SiteSpec produces complete, verified, and packaged build artifacts locally without requiring cloud credentials.

### Step 1: Run Spec Validation and Generators
```bash
# From workspace root
pnpm --filter @sitespec/build-pipeline run build

# Run pipeline up to package stage (skipping cloud deployment)
node packages/build-pipeline/dist/cli.js build \
  --spec tests/fixtures/canonical/valid-site.json \
  --env staging \
  --out .sitespec-pkg
```

### Step 2: Inspect Emitted Build Package
```bash
ls -la .sitespec-pkg
# Expected:
# ├── manifest.json
# ├── sitespec.snapshot.json
# ├── cms/
# │   ├── php/
# │   ├── acf-json/
# │   └── wpgraphql-schema.graphql
# ├── frontend/ (compiled static website)
# └── verification-report.json
```

### Step 3: Verify Verification Report
```bash
cat .sitespec-pkg/verification-report.json | jq .passed
# Expected output: true
```

---

## Scenario B: End-to-End Cloudflare Pages Deployment (Dry Run & Live)

### Step 1: Dry-Run Deployment Check
```bash
node packages/build-pipeline/dist/cli.js run \
  --spec tests/fixtures/canonical/valid-site.json \
  --env production \
  --deploy cloudflare-pages \
  --dry-run
# Verifies package validity and Cloudflare credentials/project settings without mutating live site
```

### Step 2: Live Deployment
```bash
export CLOUDFLARE_API_TOKEN="your-token"
export CLOUDFLARE_ACCOUNT_ID="your-account-id"
export CLOUDFLARE_PROJECT_NAME="sitespec-demo"

node packages/build-pipeline/dist/cli.js run \
  --spec tests/fixtures/canonical/valid-site.json \
  --env production \
  --deploy cloudflare-pages
# Expected: Success output with Live URL (e.g., https://sitespec-demo.pages.dev)
```

