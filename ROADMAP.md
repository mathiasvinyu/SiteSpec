# SiteSpec Platform Roadmap

> **Vision:** Build a specification-first website platform where the specification is the product and websites are generated outputs.  
> **Core Principle:** The Specification remains the single source of truth throughout the entire lifecycle.

---

## 🌟 Product Architecture & Flow

Our specification-first pipeline transforms business intent into production websites through structured, human-governed specifications:

```mermaid
flowchart TD
    Prompt["Business Description"] --> BDE["Business Discovery Engine (✅ v1)"]
    BDE --> BP["Business Profile (✅ v1)"]
    BP --> IAE["Information Architecture Engine (✅ v1)"]
    IAE --> IAB["Architecture Blueprint (✅ v1)"]
    IAB --> CME["Content Model Engine (✅ v1)"]
    CME --> DSE["Design System Engine (✅ v1)"]
    DSE --> SSG["SiteSpec Generator & Assembly (✅ v1)"]
    SSG --> SS["SiteSpec v1 (✅ Canonical Specification)"]
    SS --> VAL["Validation Engine (✅ v1)"]
    VAL --> REV["Human Review & Blueprint Approval (✅)"]
    REV --> BPipe["Build & Deployment Pipeline (✅ v1)"]
    BPipe --> AstroGen["Astro Generator (✅ v1)"]
    BPipe --> WP["WordPress + ACF + WPGraphQL Adapters (✅ v1)"]
    BPipe --> Deploy["Cloudflare Pages Deployment (✅ v1)"]
```

---

## 🏁 Phase Overview & Realized Status

```mermaid
flowchart LR
    P0["Phase 0: Foundation (✅)"] --> P1["Phase 1: Validation Engine (✅)"]
    P1 --> P2["Phase 2: Astro Generator (✅)"]
    P2 --> P3["Phase 3: WP Headless Stack (✅)"]
    P3 --> P4["Phase 4: Build & Deployment (✅)"]
    P4 --> P5["Phase 5: Strategic Planning (In Progress 🟡)"]
    P5 --> P6["Phase 6: Downstream Synthesis (Next ⏳)"]
    P6 --> P7["Phase 7: Platform Expansion"]
```

---

## Current Status & Completed Capabilities

### ✅ Phase 0: Foundation (SiteSpec v1 Core)
- [x] Project Constitution & Governance doctrine (`.specify/memory/constitution.md`)
- [x] Canonical SiteSpec Schema v1 (14 domain entities, Zod & JSON Schema draft 2020-12)
- [x] Canonical content-addressed hashing (`metadata.contentHash`, SHA-256)
- [x] Reference B2B Blueprint ([`examples/veridian-peak-advisory.sitespec.yaml`](examples/veridian-peak-advisory.sitespec.yaml))

### ✅ Phase 1: Core Platform (Validation Engine)
- [x] Three-stage deterministic validation pipeline (`VAL-SYN`, `VAL-REF`, `VAL-CON`)
- [x] WCAG 2.1 AA color contrast validation
- [x] Capability pre-flight verification system (`AdapterCapabilityManifest`)
- [x] Schema migration framework (`1.0.0` forward-compatible runner)

### ✅ Phase 2: Astro Frontend Generator v1 (`packages/astro-generator`)
- [x] File-system page routing compiler from specification
- [x] Declarative header, footer, and navigation rendering
- [x] Production component registry (20 canonical components)
- [x] Design token compilation to CSS custom properties / Tailwind themes

### ✅ Phase 3: Headless CMS Adapters (WordPress Ecosystem)
- [x] **WordPress Adapter** (`packages/wordpress-adapter`): Deterministic generation of Custom Post Types (CPTs), taxonomies, menus, and options
- [x] **ACF Adapter** (`packages/acf-adapter`): Deterministic generation of Advanced Custom Fields (ACF) JSON field group definitions
- [x] **WPGraphQL Adapter** (`packages/wpgraphql-adapter`): Schema mapping and typed GraphQL queries for Astro data-fetching

### ✅ Phase 4: Build & Deployment Pipeline
- [x] **Build Pipeline** (`packages/build-pipeline`): Unified orchestrator coordinating CMS schemas, Astro compilation, and static artifact packaging
- [x] **Deployment Adapter** (`packages/deployment-adapter` & `packages/cloudflare-adapter`): Automated deployment packaging and Cloudflare Pages targeting

---

## 🎯 Current Phase: Phase 5 — Strategic Planning Layer (Upstream AI)

This layer transforms unstructured business input into structured website architecture *before* technical code compilation.

### ✅ 5.1 Business Discovery Engine v1 (`packages/business-discovery`)
- **Status:** **Complete (✅)**
- **Purpose:** Bridges raw business narrative into a canonical `BusinessProfile`.
- [x] Canonical `BusinessProfile` Schema (Overview, Audience Personas, Offerings, Positioning, Goals, Locations, Content Priorities, Trust Signals)
- [x] Conversational multi-stage discovery workflow & question depth adaptation
- [x] Confidence scoring (`HIGH_CONFIDENCE`, `LOW_CONFIDENCE_ASSUMPTION`, `MISSING`)
- [x] Human review, field editing, and formal approval gating

### ✅ 5.2 Information Architecture Engine v1 (`packages/information-architecture` & `packages/architecture-blueprint`)
- **Status:** **Complete (✅)**
- **Purpose:** Transforms an approved `BusinessProfile` into an `ArchitectureBlueprint`.
- [x] **Canonical Architecture Blueprint Model** (`packages/architecture-blueprint`): Technology-independent pages, navigation, user journeys, conversion strategies, section plans, and audit metadata
- [x] **Graph Integrity & Referential Validator**: Unique slugs, hierarchy acyclicity, menu target resolution, persona journey reachability, and cognitive limits ($\le 7$ primary nav items)
- [x] **Page Planning Engine**: Deterministic sitemap & page tree derivation across 7 industry archetypes (Professional Services, Medical/Clinic, Legal, B2B SaaS, Construction, Education, Ecommerce)
- [x] **Navigation Architecture**: Balanced primary menus, highlighted CTA buttons, and thematic footer link clustering (Solutions, Company, Legal, Contact)
- [x] **User Journey & Conversion Mapping**: Persona-specific journeys connecting entry points, proof milestones, and terminal conversion actions
- [x] **Page-Level Section Planning**: Structural section intents (Hero, Value Prop, Offerings Grid, Social Proof, Process, FAQ, CTA Banner) without leaking framework or CSS code
- [x] **Human Review & Mutation Service**: Interactive editing (`addPage`, `updateNavigationItem`, `updateSectionPlan`), human override tracking (`isHumanModified`), formal approval state sealing (`draft` $\rightarrow$ `approved`), and ASCII/Markdown sitemap visualizer
- [x] **Blueprint Repository**: File-based persistence, versioning, loading, and integrity hashing

---

## ⏳ Next Focus: Phase 6 — Specification Synthesis Pipeline

Completing the bridge between the **Architecture Blueprint** and the canonical **SiteSpec**:

```mermaid
flowchart LR
    IAB["Architecture Blueprint"] --> CME["6.1 Content Model Engine"]
    IAB --> DSE["6.2 Design System Engine"]
    CME --> SSG["6.3 SiteSpec Generator"]
    DSE --> SSG
    SSG --> SS["Canonical SiteSpec v1"]
```

### ⏳ 6.1 Content Model Engine (Next Milestone)
- **Goal:** Transform page section intents and business offerings into abstract entity schemas, fields, taxonomies, and relationships.
- Input: `ArchitectureBlueprint` + `BusinessProfile`
- Output: Abstract `ContentModel` (CMS-agnostic entity and relationship graphs)

### ⏳ 6.2 Design System Engine
- **Goal:** Derive cohesive design tokens (color palettes, typography scales, spacing, radius, shadows) tailored to industry and brand tone.
- Input: `BusinessProfile` positioning/brand tone + `ArchitectureBlueprint`
- Output: Canonical `DesignSystem` token schema

### ⏳ 6.3 SiteSpec Generator
- **Goal:** Deterministically assemble `ArchitectureBlueprint`, `ContentModel`, and `DesignSystem` into a canonical `SiteSpec v1` document.
- Pass through the existing three-stage `ValidationEngine` for human approval and direct one-click compilation.

---

## 🚀 Phase 7: Platform Expansion & Additional Adapters

- **Frontend Generators:** Next.js Generator, SvelteKit Generator
- **Headless CMS Adapters:** Sanity, Payload, Strapi, Directus
- **Deployment Providers:** Vercel, Netlify, AWS
