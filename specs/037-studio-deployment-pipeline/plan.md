# Implementation Plan: Automated Deployment & Edge Production Pipeline within Studio

**Branch**: `037-studio-deployment-pipeline` | **Date**: 2026-11-19 | **Spec**: [specs/037-studio-deployment-pipeline/spec.md](specs/037-studio-deployment-pipeline/spec.md)

**Input**: Feature specification from `specs/037-studio-deployment-pipeline/spec.md`

## Summary

Implement an automated deployment and edge release pipeline within SiteSpec Studio.
The system includes:
1. A **Pre-Flight Release Auditor** (`src/studio/deployment-auditor.ts`) evaluating WCAG AA color contrast ($\ge 4.5:1$), SEO titles/descriptions, and schema syntax, strictly gating production releases.
2. A **Multi-Provider Deployment Coordinator** generating edge deployment configurations for Cloudflare Pages (`wrangler.toml`, `_headers`), Vercel (`vercel.json`), Netlify (`netlify.toml`), or standalone Static Export bundles.
3. A **Deploy & Edge Dashboard Tab** in Studio UI with audit scorecards, provider selector, live deployment terminal logs, and persistent release history (`.sitespec/deployments.json`).

## Technical Context

**Language/Version**: TypeScript 5.3+, Node.js 20+ (ESM)  
**Primary Dependencies**: `@sitespec/cloudflare-adapter`, `@sitespec/vercel-adapter`, `@sitespec/netlify-adapter`, Vitest  
**Storage**: Filesystem (`.sitespec/deployments.json`, `wrangler.toml`, `vercel.json`)  
**Testing**: Vitest unit & contract test suites  
**Target Platform**: Desktop evergreen browsers, Studio HTTP server, Edge CDNs  
**Project Type**: Tooling, Release Automation & Quality Gating  
**Performance Goals**: Pre-flight audit evaluation $< 300\text{ ms}$; bundle & config generation $< 1.5\text{ s}$  
**Constraints**: Zero deployment if WCAG contrast fails or schema has validation errors.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I (The Specification is the Product)**: PASSED. Deploys derive directly from the canonical specification.
- **Principle VIII (Replaceable Adapters)**: PASSED. Employs provider-specific adapters without hard-coding hosting platform assumptions.
- **Principle X (Regenerable Websites)**: PASSED. Production bundles can be wiped and regenerated deterministically at any point.

## Project Structure

### Documentation (this feature)

```text
specs/037-studio-deployment-pipeline/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── http-api.md
└── tasks.md             # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
src/
├── studio/
│   ├── deployment-coordinator.ts # Pre-flight auditing, provider config generator, history manager
│   ├── server.ts                 # HTTP endpoints (/api/studio/deploy/*) & Deploy dashboard UI
│   └── types.ts                  # TypeScript types for preflight, deployments, and providers
tests/
└── unit/
    └── studio-deployer.test.ts   # Tests for preflight auditing, adapter outputs, and history
```
