# SiteSpec Platform Roadmap: From Specification to Production Applications

> **Vision:** A specification-first website and application platform where the specification is the single source of truth, and complete, production-grade applications are generated outputs.  
> **Core Principle:** "The specification is the product; code is compiled output."

---

## 🌟 Architecture & Lifecycle Pipeline

```mermaid
flowchart TD
    Prompt["Business Prompt / Requirements"] --> AI["AI Planning Layer (Discovery & IA)"]
    AI --> Compiler["SiteSpec Compiler & Accessibility Engine"]
    Compiler --> Spec["Canonical SiteSpec (Source of Truth)"]
    Spec --> Gov["Governance Gate (Review & Diff Viewer)"]
    Gov --> Gen["Generators (Astro, Next.js, Headless CMS)"]
    Gen --> Artifacts["Full Working Sites & Web Applications"]
    Artifacts --> Deploy["Deployment Adapters (Cloudflare, Vercel, Netlify)"]
```

---

## 🏁 Platform Maturity & Status Overview

```mermaid
flowchart LR
    P0["Phase 0: Foundation (✅)"] --> P1["Phase 1: Validation Engine (✅)"]
    P1 --> P2["Phase 2: Astro Generator MVP (✅)"]
    P2 --> P3["Phase 3: Cross-Industry Factory Validation (✅)"]
    P3 --> P4["Phase 4: Component & Application Richness (✅)"]
    P4 --> P5["Phase 5: Content Hydration & Headless CMS (Complete ✅)"]
    P5 --> P6["Phase 6: Interactive Web Applications (Complete ✅)"]
    P6 --> P7["Phase 7: Automated Deployment & Cloud Infrastructure (Complete ✅)"]
    P7 --> P8["Phase 8: Research-First 7-Stage Studio & v1.1.0-beta.1 (Complete ✅)"]
```

---

## Phase 0: Foundation
**Status**: **Complete (✅)**
- Project Constitution & Governance Rules
- SiteSpec Canonical Format v1 Schema definitions
- Core Monorepo infrastructure (TypeScript, Vitest, PNPM workspaces)

---

## Phase 1: Core Platform Validation Engine
**Status**: **Complete (✅)**
- Strict Zod & JSON Schema validation engines
- Semantic, syntactic, and closed-loop relational checks (`VAL-SYN`, `VAL-SEM`, `VAL-REL`)
- Diagnostics error reporting with line/path pinpointing

---

## Phase 2: Astro Generation Engine
**Status**: **Complete (✅)**
- File-based routing compiler (`pipeline/03-resolve-routes.ts`)
- Layout management (`LandingLayout`, `ContentLayout`, `DefaultLayout`)
- Design token CSS variable resolution (`tokens.css`, `reset.css`, `global.css`)
- Initial component registry primitives (`Hero`, `Stats`, `CTA`, `FAQ`, `FeatureGrid`, `SplitContent`, `RichText`, `ContactForm`)

---

## Phase 3: Specification Factory Validation Program
**Status**: **Complete (✅)**
- Tested end-to-end against a matrix of **10 complete cross-industry projects**:
  - *Professional Services*: Accounting, Legal, Management Consulting
  - *Local Business*: Veterinary Hospital, Construction Contractor, Medical Practice
  - *Digital Products*: B2B SaaS, Performance Marketing Agency, Engineering Academy
  - *Complex Enterprise*: Multi-Location Global Logistics (13 nested routes)
- **Results**: 10/10 sites compiled cleanly with zero build errors (72 static pages in 11.53s).
- Built automated WCAG AA color contrast calculation engine.
- Verified AI Refinement Mutation engine with structural diffing.
- Published formal Cycle 1 findings report (`reports/cycle-1-factory-validation-report.md`).

---

## Phase 4: Component & Application Richness
**Status**: **Complete (✅)**
- Visual Fidelity Component Registry (PricingTable, TeamGrid, Testimonial Carousel, Process/Timeline, ComparisonMatrix, MediaGallery, StatsCounter/LogoTicker)
- Semantic Intent Normalizer aliasing domain section types to optimal registry templates
- Title tag deduplication and layout optimization

---

## Phase 5: Content Hydration & Headless CMS Adapters
**Status**: **Complete (✅)**
**Goal:** Transform static templates into database-backed, editable production sites.

```mermaid
flowchart LR
    Spec["SiteSpec Entities"] --> Seed["Mock Data Generator"]
    Spec --> WP["WordPress / ACF Adapter"]
    Spec --> Sanity["Sanity / Payload CMS"]
    Seed --> Astro["Astro Static Hydration"]
    WP --> Astro
    Sanity --> Astro
```

### 1. Automated Mock Data Hydration (Zero-Empty-States)
- [x] Generated realistic, sector-specific seed entries across archetypes:
  - Professional Services: advisory services, CPA bios, case studies.
  - Local Business: diagnostic imaging, surgery, veterinarian credentials.
  - Digital / SaaS: edge streaming, telemetry, platform engineers.
  - Complex Enterprise: multi-modal supply routing, logistics officers.
- [x] Collection detail routes (`/services/[slug]`, `/case-studies/[slug]`) compile with rich mock content out-of-the-box (`getStaticPaths()` populated).
- [x] `src/data/mock-content.json` emitted deterministically with foreign key integrity.

### 2. Headless CMS Integration
- [x] **WordPress + ACF + WPGraphQL Adapter**: Generate Custom Post Types (CPTs), ACF field groups (`acf-json/group_{entity}.json`), and WPGraphQL query fragments directly from SiteSpec content models.
- [x] **Modern Headless Adapters**: Payload CMS collection configurations (`CollectionConfig`) & Sanity schema definitions (`defineType`) synchronized with strict field parity.

---

## Phase 6: Interactive Web Applications (Beyond Static Sites)
**Status**: **Complete (✅)**
**Goal:** Extend SiteSpec from marketing websites into full-featured interactive web applications.

```mermaid
flowchart TD
    AppSpec["Application Spec"] --> Auth["Auth & Session Gate"]
    AppSpec --> Forms["Dynamic Multi-Step Forms"]
    AppSpec --> Dash["Client Portal / Dashboard Layout"]
    AppSpec --> API["Serverless API Routes"]
```

### 1. Dynamic Forms & Lead Intake Engine
- [x] Multi-step wizards (e.g. contractor project cost estimators, patient intake, SaaS onboarding).
- [x] Client-side validation with real-time error states and accessible ARIA attributes.
- [x] Webhook submission targets (Zapier, Make, Slack, Email) with serverless API route proxies.

### 2. Client Portal & Dashboard Blueprints
- [x] Standardized templates for authenticated user areas:
  - Customer Account / Patient Portal view.
  - Application Telemetry & Status Dashboards.
  - Document & Resource Download Libraries.
- [x] Session-aware middleware guards intercepting unauthenticated requests with redirect parameters.

### 3. Search & Interactive Filtering
- [x] Client-side instant search across services, team members, and resource libraries.
- [x] Dynamic faceted filters for project galleries and blog insights with zero-reload updates.


---

## Phase 7: Automated Deployment & Cloud Infrastructure
**Status**: **Complete (✅)**
**Goal:** One-click deployment from validated SiteSpec directly to production CDN edges.

```
SiteSpec  ───▶  Compile & Validate  ───▶  Astro Build  ───▶  Deploy to Cloudflare/Vercel
```

### 1. Target Edge Providers
- [x] **Cloudflare Pages Adapter**: Direct git push or API deployment to Cloudflare edge (`wrangler.toml`, `_headers`, `_redirects`).
- [x] **Vercel & Netlify Adapters**: Automated build configuration, security headers, routing rewrites, and environment secret wiring (`vercel.json`, `netlify.toml`).

### 2. Automated Lighthouse & Core Web Vitals CI
- [x] Build-time automated quality auditing across Performance, Accessibility, Best Practices, and SEO.
- [x] Enforce strict budgets: 95+ Performance, 100 Accessibility, 100 SEO with automatic release gating.

---

## Phase 8: Research-First Specification & Novice-First Studio (`v1.1.0-beta.1`)
**Status**: **Complete (✅)**
**Goal:** Align the entire CLI, Studio, and generator around **Constitution `v1.1.0`** — zero pre-made industry templates, truthful specification-derived progress across a 7-stage authoring workflow (`Brief → Research → Structure → Design → Build → Review & Approve → Publish`), and optional provider-agnostic BYOK AI assistance gated by human approval.

```mermaid
flowchart LR
    S1["1. Brief"] --> S2["2. Research"]
    S2 --> S3["3. Structure"]
    S3 --> S4["4. Design"]
    S4 --> S5["5. Build"]
    S5 --> S6["6. Review & Approve"]
    S6 --> S7["7. Publish"]
```

### Shipped Milestones (`038` – `046`)
- [x] **Constitution `v1.1.0` & Template Retirement (`038`)**: Retired pre-made industry templates, the legacy Discovery Wizard, and fake template/copilot shortcuts; every new project starts from a neutral research-first `sitespec.yaml` scaffold (`sitespec init`, `create-sitespec`, Studio).
- [x] **7-Stage Studio Authoring Suite (`039`–`041`)**: Full novice-first forms and interactive builders across Brief, Research, Structure (sitemap, navigation, traceability links, canonical section catalog), Design (WCAG AA contrast-checked tokens, typography, visual density), Build (inline click-to-edit section & repeatable-list editors), Review, and Publish — with every mutation enforced through `SpecEditor` (schema validation, YAML comment preservation, ETag `ifMatch`, and approval-revocation confirmation) and zero `innerHTML` in `project-panel.client.js`.
- [x] **Multi-Project Studio Hub & Standalone CLI (`041`)**: In-app project switcher, workspace creation/archival, organized Dev Tools menu, and verified standalone `dist/cli/sitespec.js` + `create-sitespec` binaries.
- [x] **Content Model & Brand/Media Assets Authoring (`042`)**: Interactive editors in Stage 5 (Build) for `contentTypes`, fields, `seedEntries`, media `assets`, and asset slot bindings (`logoAssetId`, `faviconAssetId`, `defaultOpenGraphImageAssetId`).
- [x] **Generated Astro Visual Polish (`043`)**: Complete design token CSS variables (`--color-bg-*`, typography scale, spacing/density/surface/corner tokens), automatic Google Fonts injection, brand header/footer chrome, recursive CTA `targetPageId` route resolution, and cleaned canonical registry templates free of placeholder chrome or domain copy.
- [x] **Zero-Gap 7-Stage Dogfooding Pass (`044`)**: Closed every remaining hidden `TODO:` and SEO metadata gap (legal/author metadata, brand voice, research participants, IA rationale, per-page SEO meta with live character badge, and inline Review sign-off), backed by a real-Chromium Playwright E2E walking a blank project from `0 of 7` to `7 of 7 Approved & Published` with zero raw YAML edits.
- [x] **BYOK AI Assistance Across Research, Structure & Build (`045`)**: Extended the provider-agnostic `LlmProvider` + `TokenLedger` + memory-only session key layer from quote-verified Research findings to Structure (sitemap pages, IA rationale, canonical sections) and Build (brand-voice & research-grounded section copy), strictly gated by schema/ID validation and explicit human acceptance.
- [x] **Modular Studio Shell & Release Housekeeping (`046`)**: Extracted the monolithic inline Studio HTML/CSS/JS out of `src/studio/server.ts` into dedicated static assets (`studio-shell.{html,css,client.js}`) with safe HTML/JSON escaping and verified all build, validation, unit, integration, and Playwright E2E gates for **`v1.1.0-beta.1`**.

---

---

## 🗄️ Experimental / Parked: Marketplace, Accelerators & Collaboration

**Status**: **Parked for a later phase — code preserved, not wired into the production CLI**

An earlier wave of work built out a full, independently-tested second platform layer on top of SiteSpec v1: a multi-tenant **knowledge-exchange marketplace** (asset publishing, discovery, validation, governance, cross-industry recommendation, organization libraries, asset lineage), an **accelerator authoring/distribution/governance** toolchain for packaging and sharing reusable blueprints, a **real-time collaboration** layer (presence, activity feeds, realtime events, review annotations/comments/sessions), a second **multi-gate approval/audit-trail governance** engine (distinct from — and incompatible with — the single-signoff approval model the shipped CLI actually uses), and three framework/CMS adapters (`nextjs-adapter`, `sanity-adapter`, `vercel-adapter`/`netlify-adapter`) that were never reachable from `sitespec generate`.

None of this is dead-in-the-sense-of-broken: every package here has its own passing unit tests, and the marketplace and governance subsystems each have a full end-to-end test exercising the whole flow. It is dead in the sense that matters for shipping a working product: `src/` — the actual CLI, Studio, and generation pipeline — never imports any of it. Reachability was confirmed with a static + dynamic (`import()`) import scan from `src/` outward; nothing here is in that graph.

Per the decision to focus the shipped product on "research → spec → build," this code was archived rather than deleted, exactly so it isn't lost:

- Moved with `git mv` (full history preserved, `git log --follow` still works) to `archive/packages/*` — outside the `packages/*` workspace glob, so it no longer participates in `pnpm install`, the build, or the default test run.
- Their end-to-end tests moved the same way to `archive/tests/e2e/` and `archive/tests/matrix/`.
- A `pre-prune-archive-2026-12-05` git tag marks the point right before the move, as an extra safety net.
- To bring any of it back: `git mv archive/packages/<name> packages/<name>` (and the matching test files back to `tests/`), add it back to the relevant consumer's `package.json`, re-run `pnpm install`.

Two corrections from earlier passes, for the record:
- `approval-engine` and `audit-trail` were previously flagged as candidates to **promote** into the shipped pipeline. Reading their actual source this time around, they implement a full multi-gate, multi-role approval workflow that doesn't match the single-signoff model the Studio and CLI actually ship (`metadata.approval.approvedBy`). They've been archived instead, not promoted — wiring them in would mean redesigning approval, not just importing a package.
- `review-workflow` and `governance-model` looked unreachable to a static-only import scan but are not: `sitespec review create|show|list` (in `src/cli/sitespec.ts`) genuinely depends on them. They stayed in `packages/`.
- `factory-validation-engine` looked unreachable the same way, but is loaded via a dynamic `import()` from the CLI. It stayed too.

---

## 📈 Success Metrics for the Platform

1. **Compilation Speed**: Full multi-page application compiled in $< 2$ seconds.
2. **Accessibility**: 100% WCAG-AA compliance out of the box (automated color contrast).
3. **Spec Purity**: 0 lines of manual frontend code needed to publish an industry-standard website.
4. **Non-Destructive Evolution**: Changes requested via natural language AI refinement preserve 100% of existing IA and routing structures without drift.
