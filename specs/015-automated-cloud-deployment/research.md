# Phase 0 Research: Automated Deployment & Cloud Infrastructure

## Context & Objectives
Phase 7 enables one-click deployment from a validated SiteSpec directly to production CDN edges (Cloudflare Pages, Vercel, Netlify) with automated build-time Lighthouse and Core Web Vitals CI quality budgeting.

Key capabilities to design:
1. **Edge Deployment Adapters** (`cloudflare-pages`, `vercel`, `netlify`): Declarative configuration generators, asset packagers, and pre-flight validation.
2. **Quality Budget & Audit Engine**: Automated build-time audit evaluating performance, accessibility, and SEO thresholds (95+ Performance, 100 Accessibility, 100 SEO).
3. **Environment & Secret Wiring**: Deterministic mapping of environment variables, webhook keys, and domain bindings across preview and production environments without exposing credentials.

---

## Technical Decisions

### 1. Adapter Architecture & Monorepo Packages
- **Decision**: Leverage and expand existing packages (`@sitespec/deployment-adapter`, `@sitespec/cloudflare-adapter`, `@sitespec/vercel-adapter`, `@sitespec/netlify-adapter`) implementing a common `DeploymentAdapter` interface.
- **Rationale**:
  - SiteSpec Constitution Principle VIII mandates "Replaceable Adapters" and Principle XII mandates "Vendor Independence".
  - Dedicated packages maintain modular separation between provider-specific CLI/config idiosyncrasies (`wrangler.toml`, `vercel.json`, `netlify.toml`).
- **Alternatives Considered**:
  - *Monolithic deploy script*: Rejected because it entangles distinct cloud provider APIs and violates monorepo package boundaries.

### 2. Provider Configuration Generation
- **Decision**:
  - **Cloudflare Pages**: Generate `wrangler.toml` specifying `pages_build_output_dir = "dist"`, compatibility date, nodejs compatibility flags, and headers/routes.
  - **Vercel**: Generate `vercel.json` configuring framework (`astro`), cleanUrls, security headers, routing rewrites, and environment variable bindings.
  - **Netlify**: Generate `netlify.toml` configuring build command, publish directory, redirects, headers, and edge function bindings.
- **Rationale**:
  - Declarative configuration files can be committed, audited, or consumed directly by provider Git integrations and provider CLIs (`wrangler pages deploy`, `vercel deploy`, `netlify deploy`).

### 3. Automated Quality Audit & Budget Enforcement
- **Decision**: Develop an automated audit engine in `@sitespec/deployment-adapter` that evaluates compiled HTML/CSS/JS artifacts against strict score budgets:
  - Synthetic Lighthouse score evaluator with scoring calculation algorithms for:
    - **Accessibility** (WCAG contrast, ARIA landmarks, image alts, label associations) $\to$ threshold 100
    - **SEO** (meta titles, descriptions, canonical tags, open graph, robots) $\to$ threshold 100
    - **Performance & Core Web Vitals** (asset size limits, script deferral, font display swap) $\to$ threshold 95
  - Outputs structured `QualityAuditReport` (JSON and Markdown summary) and halts deployment if any category falls below budget.
- **Rationale**:
  - Provides reliable, reproducible build-time CI gating without flakiness or dependence on external network conditions during unit test suites.
  - Can optionally integrate with real Lighthouse / Chrome CLI for full synthetic browser runs.

---

## Constitution & Governance Alignment
- **Principle I (The Specification Is The Product)**: Deployment profiles and budget thresholds are specified in canonical SiteSpec; infrastructure configs are compiled outputs.
- **Principle IV (Framework-Agnostic Design)**: Deployment adapters consume compiled build artifacts regardless of underlying generator.
- **Principle VIII (Replaceable Adapters)**: Cloudflare, Vercel, and Netlify share an identical interface contract.
- **Principle XII (Vendor Independence)**: Zero proprietary lock-in; any site can be deployed to any supported edge provider interchangeably.

