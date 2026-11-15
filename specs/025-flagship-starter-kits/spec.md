# Feature Specification: Flagship Starter Kits & Pre-Assembled Page Blueprints

**Feature Branch**: `feature/025-flagship-starter-kits`  
**Feature Number**: `025`  
**Created**: 2026-11-15  
**Status**: In Progress  
**Focus Roadmap Sequence**:
1. ✅ **Item 1**: Block Pattern Catalog Package (`packages/pattern-library`) [COMPLETED].
2. 🎯 **[CURRENT] Item 2**: Flagship Starter Kits & Pre-Assembled Page Blueprints (`saas` & `agency` / `professional-services`).
3. ⏳ **[QUEUED] Item 3**: Visual Variant Engine & Dynamic Multi-Variant Astro Component Dispatcher.

---

## 1. Executive Summary

Having established `@sitespec/pattern-library` with core block definitions, users now need ready-to-run **Flagship Starter Kits** that combine these modular blocks into complete multi-page website blueprints.

**Feature 025** delivers two flagship turnkey starter kits:
1. **B2B SaaS Starter Kit (`starter-b2b-saas`)**:
   - High-conversion landing page (Split Hero, Logo Ticker, Bento Features, Testimonials, Tiered Pricing Cards, Accordion FAQ, Accent Banner CTA).
   - About / Company page (Story prose, Metrics stats, Leadership grid).
   - Pricing comparison page (Interactive cards + feature matrix).
2. **Professional Services & Agency Kit (`starter-professional-services`)**:
   - Authority Homepage (Authority hero, Service grid, Client case study highlights, Process steps, Consultation CTA).
   - Practice Areas / Services detail page.
   - Contact & Discovery booking page.

These kits provide instant, turnkey starter specifications that can be scaffolded via CLI or SiteSpec Studio in one command.

---

## 2. User Scenarios & Acceptance Criteria *(mandatory)*

### User Story 1 - Scaffold a B2B SaaS Website in Seconds (Priority: P1) 🎯 MVP

As a developer launching a new software venture,  
I want to select the `b2b-saas` starter kit,  
So that I get a pre-assembled, multi-page website blueprint with realistic copy, design tokens, and block layouts ready to run.

**Acceptance Criteria**:
1. Calling `getStarterKit('b2b-saas')` returns a complete `StarterKit` containing `siteSpec`, `pages`, and `metadata`.
2. The homepage contains valid, ordered blocks (`hero`, `social-proof`, `features`, `testimonials`, `pricing`, `faq`, `cta`).

---

### User Story 2 - Scaffold a Professional Services Website (Priority: P2)

As a digital agency building a site for a law firm or management consultancy,  
I want to select the `professional-services` starter kit,  
So that I get practice area blocks, team bios, process steps, and inquiry flows out of the box.

**Acceptance Criteria**:
1. Calling `getStarterKit('professional-services')` returns a valid kit with corporate design tokens, authority copy, and consulting page layouts.

---

## 3. Requirements

### Functional Requirements
- **FR-001**: `@sitespec/pattern-library` MUST export `StarterKit` definitions and query functions:
  - `listStarterKits()`: returns summary list of available kits.
  - `getStarterKit(id)`: returns the complete starter kit definition including pages, blocks, and design tokens.
- **FR-002**: Starter kits MUST use valid blocks from `@sitespec/pattern-library` with coherent, realistic sample data.
- **FR-003**: Starter kits MUST define standard brand design tokens (`colors`, `typography`, `spacing`) matching each vertical archetype.

### Non-Functional Requirements
- **NFR-001**: Strict TypeScript type safety with zero external runtime dependencies.
- **NFR-002**: 100% test coverage with all monorepo test suites passing green.
