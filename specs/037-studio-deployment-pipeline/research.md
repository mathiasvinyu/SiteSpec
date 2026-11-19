# Research: Automated Deployment & Edge Production Pipeline within Studio (Feature 037)

## Problem Statement
While SiteSpec includes standalone deployment adapters in `packages/` (`cloudflare-adapter`, `vercel-adapter`, `netlify-adapter`), Studio previously lacked a unified release dashboard. Authors could preview their site locally, but had no built-in pre-flight validation check to audit WCAG AA contrast and metadata before production release, nor a one-click deployment interface with deployment history.

## Key Technical Decisions & Rationale

### 1. Release Gating Architecture (Pre-Flight Audits)
- **Decision**: Pre-flight audit engine evaluates:
  1. *WCAG AA Color Contrast Ratio*: checks text/bg colors against $\ge 4.5:1$ threshold for standard text.
  2. *SEO & Meta Completeness*: verifies page titles, meta descriptions, and canonical URL structure.
  3. *Schema & Syntax Validity*: ensures all referenced components and entities exist and compile cleanly.
- **Rationale**:
  - Gating production deployment behind automated accessibility audits ensures SiteSpec sites meet enterprise compliance guarantees out of the box.
  - Failures are non-blocking for local dev, but strictly block the "Deploy to Production" trigger until fixed.

### 2. Multi-Target Edge Deployment Generator
- **Decision**: Modular deployment coordinator wrapping:
  - *Cloudflare Pages*: emits `wrangler.toml`, `_headers`, `_redirects`
  - *Vercel*: emits `vercel.json` with security headers and rewrites
  - *Netlify*: emits `netlify.toml` with headers and redirect rules
  - *Static Export Bundle*: emits clean standalone HTML/CSS/JS export directory
- **Rationale**:
  - Allows agencies and teams to deploy directly to their preferred CDN or export static zip bundles for offline client handoff.

### 3. Persistent Deployment History Log
- **Decision**: Write deployment metadata to `.sitespec/deployments.json` in the active workspace.
- **Rationale**:
  - Preserves deployment history across server restarts.
  - Tracks timestamp, git commit, target edge provider, and production URL.

## Summary of Chosen Technologies
- **Runtime**: Node.js 20+, TypeScript 5+
- **Adapters**: `@sitespec/cloudflare-adapter`, `@sitespec/vercel-adapter`, `@sitespec/netlify-adapter`
- **Testing**: Vitest for pre-flight contrast calculation, adapter generation, and deployment logging
