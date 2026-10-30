# @sitespec/build-pipeline

Deterministic build and deployment pipeline orchestrator for the SiteSpec platform.

## Architecture

Coordinates generators in strict dependency order:
```text
SiteSpec
   ↓
Validate (@sitespec/core)
   ↓
Generate CMS (WordPress, ACF, WPGraphQL)
   ↓
Generate Astro (@sitespec/astro-generator)
   ↓
Build Verification (Astro compile + GraphQL exposure checks)
   ↓
Package (.sitespec-pkg bundle with SHA-256 provenance manifest)
   ↓
Deploy Adapter (Cloudflare Pages or target provider)
```

## CLI Usage

### Build and Package (Pre-Deployment MVP)
```bash
sitespec-pipeline build --spec examples/veridian-peak-advisory.sitespec.yaml --env staging --out .sitespec-pkg
```

### End-to-End Build & Deployment
```bash
sitespec-pipeline run --spec examples/veridian-peak-advisory.sitespec.yaml --env production --deploy cloudflare-pages --dry-run
```

