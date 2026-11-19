# Quickstart Validation Guide: Automated Deployment & Edge Production Pipeline (Feature 037)

This guide walks through validating the Pre-Flight Audit and Edge Deployment pipeline in SiteSpec Studio.

## Prerequisites
1. Running Studio server (`pnpm start:studio` or port 8979).
2. An active project workspace containing `sitespec.yaml`.

## Validation Scenarios

### Scenario 1: Pre-Flight Audit & Accessibility Gating (P1)
1. Open SiteSpec Studio at `http://localhost:8979/`.
2. Click the new **"🚀 Deploy & Edge"** tab in the Studio tab bar.
3. Click the **"Run Pre-Flight Audit"** button.
   - **Verification 1**: The system audits WCAG AA color contrast, SEO titles, and schema validity in $< 300\text{ ms}$.
   - **Verification 2**: Notice the green audit checklist:
     - `✓ WCAG AA Contrast Ratio (≥ 4.5:1)`
     - `✓ SEO Meta Completeness`
     - `✓ Schema Syntax & Relational Checks`
   - **Verification 3**: The "Deploy to Production" button activates.

### Scenario 2: One-Click Edge Adapter Generation & Release (P2)
1. In the "Target Edge Provider" dropdown, select **"Cloudflare Pages"** (or **"Vercel"**).
2. Enter an optional custom domain or leave default.
3. Click **"Deploy to Production"**.
   - **Verification 1**: Live deployment terminal streams build progress logs.
   - **Verification 2**: Check workspace root; verify that `wrangler.toml`, `_headers`, and `_redirects` (or `vercel.json`) are generated correctly.
   - **Verification 3**: Deployment badge updates to a green **Live** status with clickable production URL.

### Scenario 3: Deployment History Persistence (P3)
1. Refresh the browser page or restart the Studio server.
2. Navigate back to the **"Deploy & Edge"** tab.
   - **Verification**: The recent release appears in the "Deployment History" log with timestamp, provider badge, commit hash, and link.

## Automated Test Execution

```bash
./node_modules/.bin/vitest run tests/unit/studio-deployer.test.ts
```
