# Feature Specification: Portable Block Pattern Catalog & Registry Package

**Feature Branch**: `feature/024-block-pattern-catalog`  
**Feature Number**: `024`  
**Created**: 2026-11-15  
**Status**: In Progress  
**Focus Roadmap Sequence**:
1. **[CURRENT] Item 1**: Block Pattern Catalog Package (`packages/pattern-library` / `@sitespec/pattern-library`) - Canonical catalog of atomic blocks, field schemas, visual variant metadata, and taxonomy.
2. **[QUEUED] Item 2**: Flagship Starter Kits & Pre-Assembled Page Blueprints (B2B SaaS & Professional Services).
3. **[QUEUED] Item 3**: Visual Variant Engine & Dynamic Multi-Variant Astro Component Dispatcher.

---

## 1. Executive Summary

SiteSpec requires a first-class, centralized **Pattern Library & Block Catalog** (`@sitespec/pattern-library`) that provides a structured, searchable registry of reusable block patterns across standard categories (Hero, Feature Showcase, Social Proof, Pricing, Team, FAQ, CTA, etc.).

By defining blocks as portable specifications rather than framework-locked templates, every pattern in the catalog can:
1. Provide a **canonical field schema** (compilable to Payload 3.x, Sanity Studio v3, ACF WordPress, and future CMS engines).
2. Specify **visual variant metadata** (e.g., `split`, `centered`, `bento`, `minimal`).
3. Offer **default dummy copy & preview tokens** so authors can immediately preview and instantiate complete page layouts.

---

## 2. User Scenarios & Acceptance Criteria *(mandatory)*

### User Story 1 - Discover and Query Available Block Patterns (Priority: P1) 🎯 MVP

As an architect or developer designing a website blueprint,  
I want to query `@sitespec/pattern-library` for all available block definitions, categories, and their supported variants,  
So that I can compose pages with confidence that every block has a valid, supported schema and design variant.

**Acceptance Criteria**:
1. **Given** a query for a category (e.g. `'hero'`), **When** calling `getBlocksByCategory('hero')`, **Then** the catalog returns all hero definitions with their supported variant options (`split`, `centered`, `lead-form`, etc.).
2. **Given** a block slug (e.g. `'pricing'`), **When** calling `getBlockDefinition('pricing')`, **Then** it returns the typed field schema, category, labels, and variant definitions.

---

### User Story 2 - Automated Sample Data & Preview Payloads (Priority: P2)

As a content author or visual editor,  
I want each block pattern to provide realistic sample mock data and preview properties,  
So that I can immediately visualize the pattern in CMS live preview and studio canvases without having to type manual placeholder text.

**Acceptance Criteria**:
1. **Given** any registered block pattern, **When** calling `getBlockSampleData(slug, variant)`, **Then** it returns a complete, schema-valid `SiteSpecBlock` payload with high-quality sample copy.

---

### User Story 3 - CMS Schema Compatibility Compilation (Priority: P3)

As a CMS adapter author,  
I want the catalog block definitions to be directly mappable to Payload, Sanity, and WordPress ACF configurations,  
So that any new block added to `@sitespec/pattern-library` automatically becomes available in all supported CMS platforms.

---

## 3. Requirements

### Functional Requirements
- **FR-001**: Monorepo package `packages/pattern-library` (`@sitespec/pattern-library`) MUST be established and integrated into monorepo workspace configuration (`pnpm-workspace.yaml`).
- **FR-002**: The catalog MUST define a rich taxonomy of at least 10 core categories:
  - `hero`
  - `features`
  - `social-proof`
  - `pricing`
  - `testimonials`
  - `team`
  - `faq`
  - `process`
  - `cta`
  - `rich-text`
- **FR-003**: The catalog MUST export query functions: `getBlockCatalog()`, `getBlockDefinition(slug)`, `getBlocksByCategory(category)`, and `getBlockSampleData(slug, variant)`.
- **FR-004**: Each block definition MUST declare supported variants with label and description.

### Non-Functional Requirements
- **NFR-001 (Zero External Dependencies)**: Pure TypeScript library with zero external runtime dependencies.
- **NFR-002 (Type Safety)**: 100% strict TypeScript types and comprehensive unit test coverage.

---

## 4. Success Criteria

- **SC-001**: `@sitespec/pattern-library` compiles cleanly with `tsc`.
- **SC-002**: Unit tests verify all block schemas, category queries, and sample data generators.
- **SC-003**: Full monorepo test suite passes with 100% green tests.
