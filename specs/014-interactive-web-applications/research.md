# Phase 0 Research: Interactive Web Applications (Beyond Static Sites)

## Context & Objectives
Phase 6 extends SiteSpec from static marketing sites to interactive web applications. This entails three core capability pillars:
1. **Dynamic Multi-Step Forms & Intake Wizards** (estimators, questionnaires, client onboarding, validation, webhook endpoints)
2. **Instant Search & Faceted Filtering** (client-side static and hybrid search indexing, multi-tag/attribute facets, zero-reload state)
3. **Client Portal & Dashboard Blueprints** (authenticated layouts, route protection barriers, telemetry widgets, resource/document tables, serverless API routes)

---

## Key Technical Decisions

### 1. Form Engine & Multi-Step Wizard Architecture
- **Decision**: Framework-agnostic JSON-schema driven form definition inside SiteSpec `interaction` / `forms` module, compiling to lightweight, accessible client-side state machine components in the `@sitespec/astro-generator`.
- **Rationale**:
  - SiteSpec must maintain Principle IV (Framework-Agnostic Design) and Principle I (Specification is the Product).
  - Multi-step wizards require step transition validation, persistence (optional draft auto-save via `localStorage`), conditional field branches, and standard JSON payload serialization.
  - Generates zero-dependency or lightweight custom elements / preact / vanilla island widgets with native HTML5 form validation fallback.
- **Alternatives Considered**:
  - *Hardcoding React Hook Form or Formik*: Rejected because it tightly couples the canonical specification to specific client runtime libraries and React.
  - *Server-only form rendering*: Rejected because multi-step interactive wizards (estimators, calculations) require instant client-side feedback without jarring roundtrips.

### 2. Webhook & Serverless API Route Dispatching
- **Decision**: Introduce `@sitespec/astro-generator` serverless API endpoint compilation (`src/pages/api/submit-form.ts` / `src/pages/api/webhook-proxy.ts`) supporting hybrid Astro SSR/API routes.
- **Rationale**:
  - Client credentials or secret webhook endpoints (e.g. Zapier, Make, Slack webhooks) must not leak to the client browser.
  - Serverless API routes act as a secure proxy validating the submission against the form's schema before dispatching upstream.
- **Alternatives Considered**:
  - *Direct client-to-webhook calls*: Rejected due to CORS issues, client-side secret exposure, and inability to perform server-side verification.

### 3. Instant Search & Faceted Filtering Engine
- **Decision**: Pagefind-compatible static indexing combined with client-side deterministic inverted index generation for localized collections.
- **Rationale**:
  - High performance: Instant search (<100ms) with zero server infrastructure overhead.
  - Works natively with static and hybrid output formats.
  - Faceted filtering operates over the deterministic collection records generated in Phase 5 mock data and CMS hydration.
- **Alternatives Considered**:
  - *External SaaS Search (Algolia, Meilisearch)*: Good for enterprise scale, but introduces external cloud dependencies and non-hermetic build requirements for baseline generation. Pagefind / deterministic client index works completely hermetically out of the box.

### 4. Client Portal & Protected Route Blueprints
- **Decision**: Canonical `PortalBlueprint` schema defining portal navigation, protected route patterns, session-gate middleware hooks, and metrics/telemetry widgets.
- **Rationale**:
  - Portal pages require modular dashboard components (stat counters, data tables, activity logs, file download lists) and session verification checks.
  - Compiles into Astro layouts with middleware authentication barriers (`src/middleware.ts` or route-level session guards).
- **Alternatives Considered**:
  - *Tightly binding to a single Auth provider (e.g. Supabase or NextAuth)*: Rejected to preserve Principle XII (Vendor Independence) and IV (Framework-Agnostic). SiteSpec specifies abstract session gates and token verification contracts; adapter plugins wire specific providers.

---

## Constitution & Governance Alignment
- **Principle I & II (Specification is Product / Specification First)**: All wizards, filter facets, and portal layouts are declared in canonical SiteSpec JSON/YAML before compilation.
- **Principle IV (Framework-Agnostic)**: Core interactive models are defined independently of UI frameworks.
- **Principle VI (Deterministic Generation)**: Form steps, validation schemas, search indices, and dashboard layouts compile identically every time from the spec.
- **Principle XII (Vendor Independence)**: Webhook endpoints, auth gates, and search mechanisms use generic open protocols and standards.

