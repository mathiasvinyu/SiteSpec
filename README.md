# SiteSpec v1 (`@sitespec/core`)

**SiteSpec v1** (`specVersion: "1.0.0"`) is the canonical, framework-agnostic, CMS-agnostic website specification model, deterministic validator, content-hash canonicalizer, and adapter capability pre-flight toolkit.

Within the platform's five-layer architecture (`Intent & Discovery → Canonical Specification → Intermediate Representation → Deterministic Target Adapters → Deployed Artefacts`), SiteSpec v1 occupies the foundational **Canonical Specification** layer—the single authoritative source of truth from which all downstream artefacts derive.

---

## Table of Contents

1. [Why SiteSpec?](#why-sitespec)
2. [Design Principles](#design-principles)
3. [Quickstart](#quickstart)
4. [Previewing the Application & Blueprint](#previewing-the-application--blueprint)
5. [CLI Reference (`sitespec`)](#cli-reference-sitespec)
6. [Programmatic TypeScript API](#programmatic-typescript-api)
7. [Specification Architecture & Domain Model](#specification-architecture--domain-model)
   - [Top-Level Document Structure](#top-level-document-structure)
   - [The 14 Core Domain Entities](#the-14-core-domain-entities)
   - [Canonical Field Types](#canonical-field-types)
   - [Canonical Component Vocabulary](#canonical-component-vocabulary)
   - [Design System & Accessibility Tokens](#design-system--accessibility-tokens)
8. [Three-Stage Deterministic Validation Pipeline](#three-stage-deterministic-validation-pipeline)
9. [Generator Boundaries & Multi-Stack Portability](#generator-boundaries--multi-stack-portability)
10. [Versioning, Content Hashing & Extensibility](#versioning-content-hashing--extensibility)
11. [Repository Structure](#repository-structure)

---

## Why SiteSpec?

1. **Eliminates Source-of-Truth Drift**: Traditional website builders and AI code generators emit framework-specific source code that immediately becomes a maintenance liability. SiteSpec captures *what* the website is (business identity, information architecture, content models, component composition, design system, and delivery rules) independently of *how* it is compiled.
2. **Decouples Website Value from Technology Churn**: Frontend frameworks, headless CMSs, data query layers, and cloud hosting providers evolve or become obsolete every few years. By encoding a website in a portable specification, the website's intellectual and structural capital survives indefinitely across technology migrations.
3. **Bridges AI Discovery and Deterministic Engineering**: AI excels at business discovery, information architecture synthesis, and structured authoring, whereas deterministic compilers excel at emitting bug-free, type-safe production code. SiteSpec v1 serves as the strict contract boundary between upstream AI-assisted authoring and downstream deterministic generators.
4. **Enables Human-in-the-Loop Blueprint Governance**: Stakeholders can review, diff, version, approve, or roll back a complete website blueprint before a single line of application code or CMS configuration is generated.

---

## Design Principles

| Principle | Description |
|-----------|-------------|
| **Framework Independence** | Zero conceptual or syntactic reliance on any frontend rendering framework (Astro, Next.js, SvelteKit, 11ty, etc.). |
| **CMS Independence** | Abstract content modeling decoupled from database tables, post types, or proprietary field plugins (WordPress/ACF, Sanity, Contentful, Directus, Strapi). |
| **Human Readability** | Clear, self-documenting domain terminology in YAML or JSON structured for review by architects, designers, and business stakeholders. |
| **Machine Readability & Determinism** | Strict structural typing, canonical ordering, and explicit enumerations with zero implicit heuristics or network dependencies. |
| **Versionability** | Text-based, line-diffable serialization with semantic schema versioning (`specVersion`) and SHA-256 content-addressed snapshot integrity (`metadata.contentHash`). |
| **Extensibility** | Namespaced extension envelopes (`extensions.x-*`) and capability declarations that allow evolution without breaking existing specifications. |
| **Regenerability** | Self-contained completeness such that no external hidden state is required to rebuild a site's structure and contracts. |

---

## Quickstart

### Prerequisites

- **Node.js**: `>= 20.0.0`
- **pnpm**: `>= 10` (`npm i -g pnpm`). This repository is a pnpm workspace; use pnpm, not npm.
- Zero external services or API keys required.

### Install

```bash
pnpm install
```

No build step is needed. Every command below runs straight from source through `tsx`
(`pnpm sitespec ...`, `pnpm studio`). `pnpm build` is **not** required, and the
`dist/` output it produces is currently incomplete.

### Start a new site (research first)

```bash
# 1. Scaffold a blank, research-first blueprint (every placeholder is marked TODO)
pnpm sitespec init --name "Acme Logistics" --out ../acme

# 2. Do the research and record it in ../acme/sitespec.yaml
#    (audiences, goals, research sources, findings, then pages that cite them)
grep -n TODO ../acme/sitespec.yaml

# 3. Validate as you go; --strict-warnings makes unserved audiences and uncited findings fail
pnpm sitespec validate ../acme/sitespec.yaml --strict-warnings

# 4. See the real site while you work: it rebuilds every time you save the spec
#    (a draft preview: it skips the approval checks and shows what is still a TODO)
pnpm sitespec dev ../acme/sitespec.yaml

# 5. When the client signs off: set metadata.status to approved (see the guide), stamp the hash, build for real
pnpm sitespec hash ../acme/sitespec.yaml --write
pnpm sitespec generate ../acme/sitespec.yaml --out ../acme-site --clean
```

`generate` is gated. Without `--draft` it refuses unless the spec is valid, approved with sign-off,
hash-verified and free of `TODO` placeholders, and it tells you which of those failed.

The full walkthrough, including how research findings are traced to pages, is in
[`docs/research-to-spec.md`](docs/research-to-spec.md).

> `init` defaults to the blank `research-first` starter. The other templates
> (`professional-services`, `local-business`, `saas`, `enterprise`, `contractor`) are complete
> sample sites for fictional businesses. Use them to explore what a finished spec looks like,
> not as the starting point for a real client.

### Run the Test Suite

```bash
pnpm test              # everything
pnpm test:journey      # the research -> approval -> generate acceptance test
pnpm test:preview      # the live preview (set SITESPEC_PREVIEW_E2E=1 to include the real Astro dev server)
```

The journey test walks a new project through scaffold, research, validation, sign-off and generation.
Set `SITESPEC_JOURNEY_BUILD=1` to also install and `astro build` the generated site (needs network, ~30s).

Some tests write into tracked folders (`.sitespec/`, `tmp/`). Run `git status` afterwards and
discard those changes before committing.

### Validate the Reference Project

[`fixtures/reference-project/sitespec.yaml`](fixtures/reference-project/sitespec.yaml) is a complete, approved
blueprint for a fictional client (Meridian Facility Services). It shows what a finished project looks like:
research sources and findings, pages that cite them, a URL migration for a legacy site, and a verified hash.
It passes every validation stage (`VAL-SYN`, `VAL-REF`, `VAL-CON`) with zero warnings and generates without `--draft`.

```bash
pnpm validate:example
# or directly via the CLI:
pnpm sitespec validate fixtures/reference-project/sitespec.yaml --strict-warnings --verify-hash
```

---

## Live preview: see the real site as you build it

```bash
pnpm sitespec dev path/to/sitespec.yaml        # opens a preview at http://localhost:4400
```

`sitespec dev` generates the actual Astro site into `.sitespec/preview/` next to your spec, runs it in dev mode, and
rebuilds whenever you save the spec. The browser updates in place (typically well under a second), so what you see is
what will ship, not a separate approximation. The first run installs the site's dependencies (about a minute, once).

- A bar shows whether the preview is up to date, how many pages it has and how many `TODO` placeholders are still on
  screen, and lets you pick a page and a device width.
- If the spec has a problem while you are mid-edit, the **last good build stays on screen** and the problems are
  listed with their validation codes. Fix the spec and save; the preview recovers by itself.
- `--port` changes the preview port and `--no-install` skips the dependency install.
- `sitespec init` adds a `.gitignore` entry for `.sitespec/preview/`, `node_modules/` and `dist/`.

## The Studio: a guided project

```bash
pnpm studio          # opens http://localhost:3456
```

The **Project** tab is a guided route through building a site, in the order it should happen: **Brief → Research →
Structure → Design → Build → Review & approve → Publish.** Each stage lists what must be true before it counts as
done, and the card at the top says what to do next, with a box to do it in. Following that card from a new project
to a signed-off, generated site is covered by a test.

- **Start a project** from the research-first template, or open a folder that already has a `sitespec.yaml`.
- **Every change goes through one editor.** Comments and layout in your YAML survive, an edit that would make the
  spec invalid is refused with the reason, the content hash is kept current, and an approved spec is never changed
  without asking first (the edit then withdraws the approval, because the sign-off covered different content).
- **Sign-off is recorded in one place** and only once the project is ready. It names a person, and it cannot be
  written through the general edit route.
- **Live preview** starts the real generated site (see above) from the project header.
- **Publish** builds the approved site, or a clearly labelled draft to look at.

### Research assistant (bring your own key)

On the Research stage you can paste interview notes or a workshop transcript. The assistant proposes findings, and
**every proposal comes with a quote that must appear word for word in your notes**; proposals whose quote is not
there are discarded before you see them. Nothing is added until you accept it. Accepting adds a finding through the
same editor as everything else. Cite it on the page it justifies in the Structure stage.

- It uses your own Anthropic key: paste it into the Studio (kept in memory for the session, never written to disk,
  never shown again) or set `ANTHROPIC_API_KEY` or `SITESPEC_LLM_KEY` before starting.
- `SITESPEC_LLM_MODEL` chooses the model and `SITESPEC_LLM_SESSION_TOKEN_LIMIT` caps a session's token use. The
  Studio shows what has been used.
- **Privacy:** the text of your notes is sent to the model provider you choose. Notes are stored in
  `.sitespec/notes/` inside the project, which `init` adds to `.gitignore` because interview transcripts can contain
  personal data. A proof of where each accepted finding came from (the quote, source and model) is kept beside them.

### Security of the Studio

The Studio edits files on your machine, so it only listens on the loopback interface, answers only requests whose
`Host` is local, refuses changing requests from other websites, and sends no CORS headers. Pass `allowedOrigins` to
`startStudioServer` if you deliberately embed it elsewhere.

## Previewing the Application & Blueprint

You can preview any SiteSpec v1 blueprint visually in your browser (using the built-in zero-dependency Studio Preview server) or inspect its validation and compatibility status from the terminal.

### Option 1: Interactive Browser Preview (`pnpm preview`)

1. Install dependencies (if you haven't already): `pnpm install`
2. Start the local Studio Preview server:
   ```bash
   pnpm preview
   # Or specify any custom .sitespec.yaml / .sitespec.json file and port:
   pnpm sitespec preview src/templates/professional-services.sitespec.yaml --port 4173
   ```
3. Open **http://localhost:4173** in your browser. The top studio bar lets you switch between two interactive views:
   - **Live Website Preview**: Renders all static and dynamic collection routes (`/`, `/services`, `/services/waste-heat-recovery`, `/case-studies`, `/case-studies/nordstahl-annealing-heat-recovery`, `/about`, `/contact`, `/privacy-policy`) styled directly with the specification's `designSystem` tokens, navigation menus, forms, and `contentModel.seedEntries`.
   - **Blueprint Inspector**: Displays interactive tabs for:
     - **Validation & WCAG Contrast**: Three-stage validation status, `contentHash`, approval provenance, and mathematical WCAG 2.1 contrast ratios for every foreground/background token pair.
     - **Sitemap & Page Sections**: Full route table, page templates, SEO metadata, and ordered component instances (`componentType`, `intent`, `variant`, `region`, `emptyState`).
     - **Content Model & Relationships**: All `contentTypes`, `fields`, `taxonomies`, and explicit `relationships`.
     - **Design System Tokens**: Visual colour swatches for `semantic.light` tokens.

### Option 2: Export a Standalone HTML Preview File (`--out`)

To generate a self-contained static HTML file that can be opened directly in any browser or shared with stakeholders without running a local server:

```bash
pnpm sitespec preview src/templates/professional-services.sitespec.yaml --out dist/preview.html
open dist/preview.html
```

### Option 3: Terminal Validation & Multi-Stack Pre-Flight Preview

To inspect validation diagnostics, canonical content hashes, and adapter compatibility directly in the terminal:

```bash
# Human-readable validation summary
pnpm validate:example

# Structured JSON validation report
pnpm sitespec validate src/templates/professional-services.sitespec.yaml --verify-hash --json

# Multi-stack adapter capability pre-flight checks (Astro+WP vs Next.js+Sanity)
pnpm sitespec check-compat src/templates/professional-services.sitespec.yaml --manifest tests/fixtures/manifests/stack-astro-wp.json
pnpm sitespec check-compat src/templates/professional-services.sitespec.yaml --manifest tests/fixtures/manifests/stack-nextjs-sanity.json
```

---

## CLI Reference (`sitespec`)

The `sitespec` binary provides fast local and CI verification:

### 1. Validate a Specification

Runs the three-stage validation pipeline (`VAL-SYN`, `VAL-REF`, `VAL-CON`) and reports path-addressed errors and advisory warnings:

```bash
pnpm sitespec validate <file.sitespec.yaml|json> [--verify-hash] [--strict-warnings] [--json]
```

- `--verify-hash`: Verifies that `metadata.contentHash` matches the canonical SHA-256 digest of the specification.
- `--strict-warnings`: Treats non-blocking advisory warnings (`VAL-CON-007`) as non-zero exit failures.
- `--json`: Outputs the structured `ValidationResult` payload as formatted JSON.

### 2. Live Preview, and the Blueprint Preview

```bash
pnpm sitespec dev <file.sitespec.yaml> [--port 4400] [--no-install]
```

Runs the real generated site in dev mode and rebuilds on every save (see "Live preview" above). The older blueprint
preview below renders the spec itself rather than the generated site.

Launches the interactive local Studio Preview server or exports a standalone HTML preview bundle:

```bash
pnpm sitespec preview [file.sitespec.yaml|json] [--port 4173] [--out preview.html]
```

### 3. Compute or Update Content Hash

Computes the deterministic SHA-256 digest (`sha256:<64-hex>`) of a specification, excluding volatile audit fields (`metadata.contentHash`, `metadata.updatedAt`, `metadata.approval.approvedAt`):

```bash
# Print canonical content hash to stdout
pnpm sitespec hash src/templates/professional-services.sitespec.yaml

# Update metadata.contentHash in-place
pnpm sitespec hash src/templates/professional-services.sitespec.yaml --write
```

### 4. Adapter Capability Pre-Flight Check

Evaluates whether a validated SiteSpec v1 document is 100% compatible with a target adapter's capability manifest before artefact generation begins:

```bash
pnpm sitespec check-compat src/templates/professional-services.sitespec.yaml \
  --manifest tests/fixtures/manifests/stack-astro-wp.json

pnpm sitespec check-compat src/templates/professional-services.sitespec.yaml \
  --manifest tests/fixtures/manifests/stack-nextjs-sanity.json
```

### 5. Export Canonical JSON Schema

Deterministically generates the JSON Schema (Draft 2020-12) artifact from the canonical Zod schema definitions:

```bash
pnpm sitespec export-schema --out schemas/v1/sitespec.schema.json
```

---

## Building a Standalone CLI / Library

Day to day, `pnpm sitespec ...` and `pnpm studio` run straight from TypeScript source via `tsx` (see `tsconfig.dev.json`'s path aliases) — that's what every command above uses, and it's the fastest loop for development.

`pnpm build` instead produces a real, standalone, dependency-free `sitespec` binary and a publishable library, with no `tsx` and no dev-time aliasing involved:

```bash
pnpm build
node dist/cli/sitespec.js --help          # works from this one file, nothing else needed
```

This repository has ~30 internal `@sitespec/*` workspace packages that `src/` imports from directly, and none of them have ever had their own compiled `dist/` — they're only ever consumed via TypeScript source, whether through `tsconfig.dev.json`'s dev-time path aliases or (for the build) `tsup.config.ts`'s matching esbuild alias map, which points every internal package name straight at its own `src/index.ts` and lets `tsup`/esbuild inline what's actually used into `dist/index.js` (the library) and `dist/cli/sitespec.js` (the CLI). `packages/create-sitespec` — a separately published product (`npx create-sitespec`) — has its own `tsup.config.ts` doing the same thing for its own two internal dependencies, since it has to work standalone with no sibling workspace packages present.

`pnpm typecheck` runs `tsc --noEmit` across `src/` and every live package under `packages/*` (the same set `tsconfig.dev.json` aliases), without emitting anything — useful as a fast correctness check since `tsup`/esbuild do not type-check.

---

## Programmatic TypeScript API

`@sitespec/core` exposes pure, deterministic functions with zero dependencies on frontend frameworks, CMS SDKs, or LLM providers:

```typescript
import fs from "node:fs";
import {
  validateSiteSpec,
  computeContentHash,
  formatSiteSpec,
  checkAdapterCompatibility,
  migrateSpec,
  exportJsonSchema,
  type SiteSpecV1,
  type AdapterCapabilityManifest,
} from "@sitespec/core";

// 1. Validate a YAML or JSON specification
const rawYaml = fs.readFileSync("src/templates/professional-services.sitespec.yaml", "utf8");
const result = validateSiteSpec(rawYaml, { verifyContentHash: true });

if (!result.valid) {
  for (const err of result.errors) {
    console.error(`[${err.stage}] [${err.code}] ${err.path}: ${err.message}`);
  }
  process.exit(1);
}

console.log("Ready for generation:", result.readyForGeneration);
console.log("Canonical hash:", result.computedContentHash);

// 2. Run Adapter Capability Pre-Flight Check
const manifest: AdapterCapabilityManifest = JSON.parse(
  fs.readFileSync("tests/fixtures/manifests/stack-astro-wp.json", "utf8")
);
const compatibility = checkAdapterCompatibility(result.document!, manifest);
console.log("Stack compatible:", compatibility.compatible);

// 3. Forward-migrate a specification across minor schema revisions
const migrated = migrateSpec(result.document as unknown as Record<string, unknown>, "1.1.0");
console.log("Migrated to:", migrated.toVersion, "Hash:", migrated.contentHash);

// 4. Canonical serialization (YAML or JSON)
const canonicalYaml = formatSiteSpec(result.document!, "yaml");
```

---

## Specification Architecture & Domain Model

### Top-Level Document Structure

A SiteSpec v1 document is a UTF-8 encoded YAML or canonical JSON document with **9 mandatory** and **4 optional** top-level sections:

```yaml
$schema: "https://schemas.sitespec.org/v1/sitespec.schema.json"
specVersion: "1.0.0"

metadata:            # MANDATORY — Document identity, revision, lifecycle status, contentHash, and audit trail
site:                # MANDATORY — Website-level configuration, locales, audiences, goals, compliance, and global SEO
business:            # MANDATORY — Business identity, value proposition, brand voice, contacts, and trust signals
designSystem:        # MANDATORY — Brand settings, semantic colour, typography, spacing, layout, and effect tokens
contentModel:        # MANDATORY — Content types, fields, taxonomies, relationships, and optional seedEntries
pageTemplates:       # MANDATORY — Reusable page layout archetypes, regions, chrome flags, and pinned components
pages:               # MANDATORY — Routable static and dynamic pages with ordered component compositions
navigation:          # MANDATORY — Named navigation menus and hierarchical link structures
forms:               # OPTIONAL  — Declarative conversion forms, consent rules, and submission contracts
assets:              # OPTIONAL  — Logical registry of media/brand asset descriptors and mandatory alt-text contracts
deploymentProfiles:  # OPTIONAL  — Vendor-neutral rendering, redirect, security posture, and capability profiles
extensions:          # OPTIONAL  — Namespaced extension envelope (x-*) for experimental or adapter-specific metadata
```

### The 14 Core Domain Entities

```mermaid
erDiagram
    SITESPEC ||--|| METADATA : "governed by"
    SITESPEC ||--|| SITE : "defines"
    SITESPEC ||--|| BUSINESS : "contextualizes"
    SITESPEC ||--|| DESIGN_SYSTEM : "styled by"
    SITESPEC ||--|| CONTENT_MODEL : "structures data via"
    SITESPEC ||--o{ PAGE_TEMPLATE : "standardizes layouts via"
    SITESPEC ||--|{ PAGE : "publishes"
    SITESPEC ||--|{ NAVIGATION : "organizes links in"
    SITESPEC ||--o{ FORM : "captures input via"
    SITESPEC ||--o{ DEPLOYMENT_PROFILE : "declares delivery targets in"

    CONTENT_MODEL ||--o{ CONTENT_TYPE : "contains"
    CONTENT_MODEL ||--o{ TAXONOMY : "classifies via"
    CONTENT_MODEL ||--o{ RELATIONSHIP : "connects via"

    CONTENT_TYPE ||--|{ FIELD : "composed of"
    PAGE ||--o| PAGE_TEMPLATE : "inherits from"
    PAGE ||--|{ COMPONENT_INSTANCE : "renders ordered"
    COMPONENT_INSTANCE ||--o{ DATA_BINDING : "binds content via"
    NAVIGATION ||--|{ NAVIGATION_ITEM : "contains"
    NAVIGATION_ITEM }o--o| PAGE : "targets"
```

1. **Specification Metadata (`metadata`)**: Tracks document `id`, blueprint `version`, lifecycle `status` (`draft`, `in_review`, `approved`, `archived`), `contentHash`, `authors`, and `approval` provenance.
2. **Site (`site`)**: Defines website identity, `primaryDomain`, `locales` (`default` + `supported` BCP-47 tags), `audiences`, conversion `goals`, global `seo`, and `compliance` (`WCAG-2.1-AA` / `WCAG-2.1-AAA`).
3. **Business (`business`)**: Captures `legalName`, `brandName`, `industry`, `summary`, `valueProposition`, `brandVoice`, `contacts`, `socialProfiles`, and `trustSignals`.
4. **Design System (`designSystem`)**: Expresses W3C-aligned semantic colour tokens, typography scales, spacing units, responsive grid breakpoints, elevation/radii, and reduced-motion rules.
5. **Content Type (`contentModel.contentTypes`)**: Defines structured domain entities (`collection` or `singleton`), routing eligibility (`routeable`), `identifierField`, `slugField`, and `publishingPolicy`.
6. **Field (`contentType.fields`)**: Defines typed attributes (` camelCase` IDs) with declarative `validation` rules, `localized` flags, and default values.
7. **Taxonomy (`contentModel.taxonomies`)**: Defines hierarchical (tree) or flat (tag) classification schemes attached to one or more Content Types.
8. **Relationship (`contentModel.relationships`)**: First-class associations between Content Types with explicit `cardinality` (`oneToOne`, `oneToMany`, `manyToOne`, `manyToMany`), optional `inverseFieldId`, and `onDelete` integrity (`restrict`, `setNull`, `cascade`).
9. **Page Template (`pageTemplates`)**: Reusable layout archetypes defining structural `regions` (`header`, `hero`, `main`, `sidebar`, `beforeFooter`, `footer`), `chrome` visibility flags, and `pinnedComponents`.
10. **Page (`pages`)**: Represents `static`, `collectionIndex`, `collectionDetail`, `taxonomyArchive`, or `system` views with normalized `path`/`routePattern`, `seo` metadata, and ordered `sections`.
11. **Component Instance (`pages[].sections`)**: Semantic UI building blocks defined by `componentType`, `intent`, `variant`, `region`, closed per-component `props`, declarative `dataBindings`, nested `slots`, and `emptyState` behavior.
12. **Navigation (`navigation`)**: Named menus (`primaryHeader`, `utilityHeader`, `footerColumns`, `mobileDrawer`, `legalFooter`) composed of hierarchical `NavigationItem` nodes.
13. **Form (`forms`)**: Declarative lead-capture, contact, booking, or newsletter schemas with field validations, `consent` contracts, and `submissionPolicy`.
14. **Deployment Profile (`deploymentProfiles`)**: Vendor-neutral declaration of `renderingMode` (`static`, `staticWithIncrementalRebuild`, `hybrid`, `server`), `requiredCapabilities`, `redirects`, and `securityPosture`.

### Canonical Field Types

SiteSpec v1 standardizes **19 platform-neutral field types** across 6 categories:

| Category | Field Types | Notes |
|----------|-------------|-------|
| **Textual** | `shortText`, `longText`, `richText`, `slug`, `email`, `url`, `phone` | `richText` uses restricted CommonMark Markdown (raw HTML tags and `<script>` blocks are rejected by `VAL-SYN-005`). |
| **Numeric & Temporal** | `integer`, `decimal`, `boolean`, `date`, `dateTime`, `time` | Supports `min`, `max`, `step`, and ISO-8601 date/time strings. |
| **Selection** | `enum` | Requires non-empty `options: [{ value, label }]`; supports `multiple: boolean`. |
| **Media & Assets** | `media` | References `assets[].id` with `allowedMediaKinds` (`image`, `vector`, `video`, `document`) and mandatory alt-text enforcement. |
| **Structural / Composite** | `object`, `repeater`, `flexibleBlocks` | Maximum composite nesting depth of `1` (`subFields` and `blocks[].fields` cannot nest further composite types) to guarantee cross-CMS portability. |
| **Geospatial** | `locationPoint` | Structured postal address and/or latitude/longitude coordinates (`lat`, `lng`). |

### Canonical Component Vocabulary

SiteSpec v1 defines **20 semantic component types** across 6 functional categories, each enforcing a strict, closed schema for its allowed `props` and `dataBindings` at Stage 1 (`VAL-SYN-004`):

| Category | Canonical `componentType` Values | Semantic Purpose |
|----------|----------------------------------|------------------|
| **1. Hero & Header** | `hero-banner`, `page-header` | Above-the-fold value proposition with headline, copy, media, and CTAs; or interior page header with breadcrumbs. |
| **2. Value & Feature Presentation** | `feature-grid`, `split-content`, `stats-band`, `process-steps` | Value propositions, media-plus-narrative splits, quantifiable business metrics, or step-by-step workflows. |
| **3. Dynamic Collection Views** | `collection-grid`, `collection-featured`, `collection-detail-view` | Cards, featured highlights, or detail views bound to a `contentTypeId` with filtering, sorting, and field mapping. |
| **4. Trust & Social Proof** | `testimonial-showcase`, `logo-cloud`, `trust-badges` | Client quotes/ratings, partner/client logos, or industry certifications and accreditations. |
| **5. Conversion & Interaction** | `cta-banner`, `form-section`, `faq-accordion`, `location-directory` | High-contrast call-to-action blocks, bound declarative `forms`, collapsible Q&A sets, or branch location directories. |
| **6. Narrative & Editorial** | `rich-text-block`, `media-gallery`, `pricing-table`, `comparison-matrix` | Long-form editorial content, curated media showcases, service tier breakdowns, or feature comparison matrices. |

### Design System & Accessibility Tokens

`designSystem` captures visual identity without CSS selectors or utility classes:
- **Brand Settings (`brand`)**: `personality`, `visualDensity` (`spacious`, `balanced`, `compact`), `surfaceStyle` (`flat`, `subtle-elevation`, `bordered`, `glass`), `cornerStyle` (`sharp`, `rounded`, `pill`), and logo asset references.
- **Colour System (`colors`)**: Palette primitives (`#RRGGBB` or `oklch(...)`) and mandatory semantic light-mode tokens (`backgroundPrimary`, `surfaceCard`, `textPrimary`, `actionPrimary`, `textOnBrand`, etc.) with mathematical WCAG 2.1 contrast verification (`WCAG-AA` ≥ 4.5:1 or `WCAG-AAA` ≥ 7.0:1).
- **Typography (`typography`)**: Logical `fontFamilies` (`heading`, `body`, `mono`, `accent`) and typographic `scale` tokens (`display`, `h1`–`h4`, `lead`, `body`, `caption`, `button`, etc.).
- **Spacing, Layout & Effects (`spacing`, `layout`, `effects`)**: Spatial rhythm tokens, container width, 12-column grid, responsive breakpoints (`sm`–`2xl`), corner `radii`, structured `elevation` shadows, and `motion` durations with mandatory `respectReducedMotion: true`.

---

## Three-Stage Deterministic Validation Pipeline

Every SiteSpec v1 document passes through three sequential validation stages. Zero `error` diagnostics are required for a document to be valid; `warning` diagnostics surface non-fatal quality advisories.

### Stage 1: Structural & Syntactic Validation (`VAL-SYN`)
- **`VAL-SYN-001` (Required Root Sections)**: Enforces presence of all 9 mandatory root sections.
- **`VAL-SYN-002` (Schema Version Compatibility)**: Verifies `specVersion` matches `^1.0.0`.
- **`VAL-SYN-003` (Identifier Format)**: Enforces `kebab-case` (`^[a-z][a-z0-9-]{1,62}[a-z0-9]$`) on entity IDs and `camelCase` (`^[a-z][a-zA-Z0-9]{1,63}$`) on field IDs.
- **`VAL-SYN-004` (Strict Enumerations, Composite Depth & Closed Component Contracts)**: Validates all enums, enforces composite field depth ≤ 1, validates closed per-component `props` and `dataBindings`, and rejects unknown keys outside `extensions`.
- **`VAL-SYN-005` (Prohibited Implementation Leakage & Raw HTML)**: Rejects framework/CMS/cloud-coupled keys or values (`astro_*`, `acf_*`, `wp_*`, `graphql_*`, `tailwind_*`, `client:load`, `use client`, `className`, `field_*`, `group_*`) and raw HTML/`<script>` tags in text or `richText` fields.

### Stage 2: Referential Integrity Validation (`VAL-REF`)
- **`VAL-REF-001` (Global & Scoped ID Uniqueness)**: Enforces unique IDs across all top-level collections and scoped child collections (`fields`, `sections`, `terms`).
- **`VAL-REF-002` (Cross-Entity Reference Resolution)**: Verifies that every `templateId`, `parentId`, `contentTypeId`, `taxonomyId`, `pageId`, `formId`, and `assetId` resolves to an existing entity.
- **`VAL-REF-003` (Field Mapping Resolution)**: Verifies that all fields referenced in `dataBindings.*.fieldMapping`, `filter.field`, `sort[].field`, `identifierField`, and `slugField` exist on the bound Content Type or its declared relationships.
- **`VAL-REF-004` (Acyclic Graph Enforcement)**: Detects and rejects cycles in `page.parentId` chains, `navigation.items` trees, and hierarchical `taxonomy.terms`.

### Stage 3: Domain Consistency & Semantic Validation (`VAL-CON`)
- **`VAL-CON-001` (Single Homepage Invariant)**: Requires exactly one `static` page with `isHome: true` and `path: "/"`.
- **`VAL-CON-002` (Route Uniqueness & Disambiguation)**: Rejects duplicate static paths, overlapping dynamic route patterns, and static-vs-dynamic route collisions (e.g., `/services/consulting` vs. `/services/{slug}`).
- **`VAL-CON-003` (Routeable Content Type Completeness)**: Ensures every `routeable: true` Content Type defines a valid `slugField` and has a bound `collectionDetail` page.
- **`VAL-CON-004` (Locale Consistency)**: Verifies `site.locales.default` is a valid BCP-47 tag included in `site.locales.supported`.
- **`VAL-CON-005` (Design Token Completeness & Accessibility)**: Mathematically verifies WCAG 2.1 relative luminance contrast ratios across semantic foreground/surface pairs (`textPrimary` on `backgroundPrimary`, `textPrimary` on `surfaceCard`, `textOnBrand` on `actionPrimary`, `textInverse` on `backgroundInverse`).
- **`VAL-CON-006` (Seed Entry Conformance)**: Validates all `contentModel.seedEntries` against their Content Type's required fields, types, relationship cardinalities, and uniqueness constraints, plus `metadata.contentHash` integrity when `--verify-hash` is enabled.
- **`VAL-CON-007` (Advisory Quality Warnings)**: Emits non-blocking `warning` diagnostics for unreferenced `assets`, `collection` Content Types with zero `seedEntries`, and page `seo.description` lengths outside 50–160 characters.

---

## Generator Boundaries & Multi-Stack Portability

SiteSpec v1 enforces a strict boundary between **what exists** (the canonical specification) and **how it is implemented** (target adapters across four decoupled roles):

| Adapter Role | Reads from SiteSpec v1 | Emits (Target Implementation) |
|--------------|------------------------|-------------------------------|
| **1. `CMSAdapter`** | `site.locales`, `business`, `contentModel` (`contentTypes`, `fields`, `taxonomies`, `relationships`, `seedEntries`), `assets` | WordPress Custom Post Types & deterministic ACF JSON, Sanity schemas, Directus/Strapi collections, Contentful migrations, and idempotent seed importers. |
| **2. `DataLayerAdapter`** | `contentModel` + `pages[].sections[].dataBindings` + `forms` | WPGraphQL queries, GROQ queries, REST clients, and typed data-fetcher modules (`fetchPageData(pageId, params)`). |
| **3. `FrontendAdapter`** | `site`, `business`, `designSystem`, `pageTemplates`, `pages`, `navigation`, `forms`, `assets` | Astro, Next.js, SvelteKit, or 11ty project scaffolding, file-system routes, UI components for the 20 canonical `componentType`s, CSS custom properties, and SEO/JSON-LD `<head>` tags. |
| **4. `DeploymentAdapter`** | `site`, `deploymentProfiles` | Cloudflare Workers/Pages (`wrangler.toml`), Vercel (`vercel.json`), Netlify, or Docker/Nginx configs, edge redirects, and HTTP security headers. |

---

## Versioning, Content Hashing & Extensibility

- **Semantic Meta-Schema Versioning (`specVersion`)**: Follows `MAJOR.MINOR.PATCH` (`1.0.0`). Any `1.0.0` specification remains valid across all `1.x` minor releases and can be deterministically upgraded via `migrateSpec()`.
- **Content-Addressed Snapshot Integrity (`metadata.contentHash`)**: Canonical recursive key sorting and SHA-256 hashing (`sha256:<64-hex>`) ensure that formatting differences, key reordering, or volatile audit timestamps (`updatedAt`, `approvedAt`) never alter the specification's cryptographic identity.
- **Namespaced Extension Envelopes (`extensions`)**: Major entities support optional `extensions` maps keyed by `x-<namespace>` (e.g., `x-analytics`, `x-commerce`). Generators that strip all `extensions` still produce a complete, valid, functional website.

---

## Repository Structure

```text
.
├── archive/packages/                         # Parked subsystems (marketplace, accelerators, collaboration, …) — see ROADMAP.md
├── fixtures/reference-project/               # Complete approved sample project (tests and demos use it)
├── tsup.config.ts                            # Bundles src/ + every live packages/* into dist/ (see "Building a Standalone CLI / Library")
├── src/templates/
│   ├── research-first.sitespec.yaml          # Blank starter with the research layer scaffolded (init default)
│   └── professional-services.sitespec.yaml   # Complete reference B2B sample specification
├── schemas/
│   └── v1/
│       └── sitespec.schema.json              # Generated JSON Schema (Draft 2020-12)
├── specs/
│   └── 001-define-sitespec-v1/               # Architectural specification, data model, contracts & tasks
├── src/
│   ├── canonical/
│   │   ├── hash.ts                           # Deterministic canonicalization & SHA-256 content hashing
│   │   └── serializer.ts                     # YAML/JSON parser & canonical formatter
│   ├── cli/
│   │   └── sitespec.ts                       # CLI entry point (validate, hash, check-compat, export-schema)
│   ├── governance/
│   │   ├── capabilities.ts                   # Adapter capability manifest pre-flight checker
│   │   └── migration.ts                      # Forward-compatible schema migration runner (1.0.0 -> 1.1.0)
│   ├── preview/
│   │   └── server.ts                         # Zero-dependency Studio Preview server & HTML renderer
│   ├── schema/
│   │   ├── primitives.ts                     # Regex patterns, IDs, SemVer, BCP-47, and colour primitives
│   │   ├── metadata.ts                       # Metadata & audit provenance Zod schemas
│   │   ├── site-business.ts                  # Site, Business, Asset, and DeploymentProfile schemas
│   │   ├── design-system.ts                  # DesignSystem token schemas
│   │   ├── content-model.ts                  # ContentModel, ContentType, Field, Taxonomy, Relationship schemas
│   │   ├── components.ts                     # Closed per-component props & dataBindings schemas (20 types)
│   │   ├── pages-navigation.ts               # PageTemplate, Page, Navigation, and Form schemas
│   │   └── index.ts                          # Root SiteSpecV1Schema & JSON Schema exporter
│   ├── types/
│   │   └── sitespec.ts                       # Canonical TypeScript domain interfaces & types
│   ├── validator/
│   │   ├── stage1-syntactic.ts               # Stage 1: VAL-SYN-001 .. VAL-SYN-005
│   │   ├── stage2-referential.ts             # Stage 2: VAL-REF-001 .. VAL-REF-004
│   │   ├── stage3-consistency.ts             # Stage 3: VAL-CON-001 .. VAL-CON-007
│   │   ├── wcag-contrast.ts                  # WCAG 2.1 sRGB & oklch relative luminance contrast calculator
│   │   └── index.ts                          # Unified validateSiteSpec() pipeline
│   └── index.ts                              # Public package exports
└── tests/
    ├── contract/                             # JSON Schema export & adapter capability contract tests
    ├── fixtures/manifests/                   # Reference Stack A (Astro/WP) & Stack B (Next.js/Sanity) manifests
    ├── integration/                          # Reference blueprint & validation rule test suites
    └── unit/                                 # Canonical hash, WCAG contrast, and migration unit tests
```

