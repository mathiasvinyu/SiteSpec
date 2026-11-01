# SiteSpec Platform Roadmap

> **Vision:** Build a specification-first website platform where the specification is the product and websites are generated outputs.  
> **Core Principle:** The Specification remains the single source of truth throughout the entire lifecycle.

---

## 🌟 Product North Star

```mermaid
flowchart TD
    Prompt["Business Prompt"] --> AI["AI Planning Layer"]
    AI --> Spec["SiteSpec (Source of Truth)"]
    Spec --> Review["Human Review & Blueprint Approval"]
    Review --> Gen["Generators (Astro, WordPress, etc.)"]
    Gen --> Site["Astro + WordPress Site"]
    Site --> Deploy["Deployment (Cloudflare Pages, etc.)"]
```

---

## 🎯 Current Priority

### **Immediate Target: Astro Generator v1 (Phase 2)**
This represents the primary proof-of-concept for the entire platform architecture:

```mermaid
flowchart LR
    SiteSpec["SiteSpec"] --> AstroGen["Astro Generator"] --> WorkingSite["Working Website"]
```

*Once validated, subsequent adapters (WordPress, ACF, WPGraphQL, and the AI Planning Layer) will be built upon this shared foundation.*

---

## 🏁 Phase Overview & Status

```mermaid
flowchart LR
    F["Foundation (Complete)"] --> P1["Phase 1: Validation"]
    P1 --> P2["Phase 2: Astro MVP (Focus)"]
    P2 --> P3["Phase 3: WP Headless"]
    P3 --> P4["Phase 4: E2E Generation"]
    P4 --> P5["Phase 5: AI Planning"]
    P5 --> P6["Phase 6: UX & Review"]
    P6 --> P7["Phase 7: Expansion"]
```

---

## Phase 0: Foundation
Status: **Complete (✅)**

- [x] Project Constitution & Governance
- [x] SiteSpec Specification Format v1
- [x] Initial Application Setup & Tooling
- [x] Example Site Rendering Prototype

---

## Phase 1: Core Platform (Validation Engine)
**Goal:** Ensure all incoming specifications are strictly valid before invoking generators.

```
SiteSpec  ───▶  Validator  ───▶  [ Valid / Invalid + Diagnostics ]
```

### Key Deliverables
1. **SiteSpec Schema:** Formalized schema definitions (JSON Schema / Zod).
2. **Validation Rules:** Structural, semantic, and relational validation checks.
3. **Version Management:** Semantic schema versioning and forward/backward compatibility paths.
4. **Error Reporting:** Clear, actionable diagnostic errors and warning messages.

---

## Phase 2: Astro Generation MVP
**Goal:** Prove the core architecture by compiling a valid SiteSpec into a functional Astro website.

### 1. Astro Generator v1
- **Page Generation:** Automated file-based page routing from specification.
- **Routing & Navigation:** Declarative header, footer, and internal linking structures.
- **Layout Management:** Master and section layout compilation.
- **Component Placement:** Dynamic slotting and layout hierarchy based on spec blocks.

### 2. Component Registry
> *Guiding Principle: "AI selects components. AI does not invent components."*
- Curated library of production-ready components:
  - Hero
  - Feature Grid
  - Services
  - Team
  - Testimonials
  - FAQ
  - CTA (Call to Action)
  - Contact Form

### 3. Design Token System
- Decouple aesthetic design from implementation.
- **Token Primitives:** Colors, Typography, Spacing, Border Radius, Elevation/Shadows, Theme Variants.
- **Output:** SiteSpec tokens compiled directly into Astro CSS/Tailwind themes.

---

## Phase 3: WordPress Headless CMS Integration
**Goal:** Generate backend content architecture directly from SiteSpec entity definitions.

```mermaid
flowchart LR
    Spec["SiteSpec Entities"] --> ACF["ACF Adapter"]
    Spec --> WP["WP Post Types/Taxonomies"]
    WP --> GQL["WPGraphQL Adapter"]
    ACF --> GQL
    GQL --> Astro["Astro Frontend"]
```

### Key Deliverables
1. **WordPress Adapter:** Automatic generation of Custom Post Types (CPTs), custom taxonomies, navigation menus, and global site settings.
2. **ACF Adapter:** Generation of Advanced Custom Fields (ACF) field groups mapped from entity schemas.
3. **WPGraphQL Adapter:** Schema mapping to expose content cleanly via GraphQL to Astro.

---

## Phase 4: End-to-End Generation & CI/CD
**Goal:** Fully automated, one-step build and deployment pipeline.

```
SiteSpec  ───▶  WordPress Config  ───▶  Astro Build  ───▶  Static Artifacts  ───▶  Deploy
```

### Key Deliverables
1. **Build Pipeline:** Unified CLI/runtime orchestration that coordinates CMS generation, content sync, and Astro compilation.
2. **Deployment Adapter:**
   - **Initial Target:** Cloudflare Pages
   - **Planned Targets:** Vercel, Netlify, Azure Static Web Apps

---

## Phase 5: AI Planning Layer
**Goal:** Transform high-level business requirements into fully fleshed-out specifications.

```mermaid
flowchart TD
    Prompt["Business Prompt ('Describe your business')"] --> BDE["Business Discovery Engine"]
    BDE --> IA["Information Architecture Engine"]
    IA --> CMD["Content Model Designer"]
    CMD --> DSG["Design System Generator"]
    DSG --> CompleteSpec["Complete SiteSpec"]
```

### Components
1. **Business Discovery Engine:** Infers business profile, audience personas, offered services, and primary conversion goals.
2. **Information Architecture (IA) Engine:** Determines sitemap, page hierarchy, user navigation flows, and structural layout.
3. **Content Model Designer:** Synthesizes entities, field schemas, taxonomies, and entity relationships.
4. **Design System Generator:** Formulates color palettes, typographic scales, spacing tokens, and stylistic themes.
5. **AI SiteSpec Generator:** Orchestrates sub-engines into a single unified specification artifact.

---

## Phase 6: User Experience & Governance Layer
**Goal:** Provide human-in-the-loop review, transparency, and version diffing before generation.

### Key Deliverables
1. **Blueprint Review Workflow:**
   ```
   Prompt  ───▶  Blueprint  ───▶  Human Review  ───▶  Approval  ───▶  Generate
   ```
2. **Site Visualizer (Blueprint Visualizer v1 - Completed):** Interactive UI visualizing pages, content models, component composition, and entity graphs.
3. **Specification Diffing (Blueprint Diff Viewer v1 - Completed):** Visual semantic diffing between spec revisions (tracking `+ Careers Page`, `+ Job Posting Entity`), downstream blast radius impact, and version timeline auditability.

---

## Phase 7: Platform Expansion
**Goal:** Expand generator targets, headless CMS integrations, and hosting providers.

- **Generators:** Next.js Generator (`SiteSpec ──▶ Next.js`)
- **CMS Adapters:** Directus, Sanity, Contentful, Strapi
- **Deployment Providers:** AWS, Vercel, Netlify, Azure

