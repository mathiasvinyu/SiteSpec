# Feature Specification: Visual Variant Engine & Dynamic Multi-Variant Dispatcher

**Feature Branch**: `feature/026-visual-variant-engine`  
**Feature Number**: `026`  
**Created**: 2026-11-15  
**Status**: In Progress  
**Focus Roadmap Sequence**:
1. ✅ **Item 1**: Block Pattern Catalog Package (`packages/pattern-library`) [COMPLETED].
2. ✅ **Item 2**: Flagship Starter Kits & Pre-Assembled Page Blueprints (`b2b-saas`, `professional-services`) [COMPLETED].
3. 🎯 **[CURRENT] Item 3**: Visual Variant Engine & Dynamic Multi-Variant Astro Component Dispatcher.

---

## 1. Executive Summary

Now that SiteSpec has a catalog of block patterns with variant options (`hero: split | centered | lead-capture`, `features: grid | bento | list`, `cta: banner | card | split`), frontend components must cleanly adapt their visual HTML layouts based on the `variant` property passed from the CMS or starter kit.

**Feature 026** delivers the **Visual Variant Engine**:
1. **Multi-Variant Astro Templates**: Updates registry components (such as `Hero.astro`, `FeatureGrid.astro`, and `CTA.astro`) to natively respond to the `variant` prop without breaking backwards compatibility.
2. **Variant CSS Classes & Token Theming**: Applies responsive layout classes (`variant-split`, `variant-centered`, `variant-bento`) that respect SiteSpec design tokens.
3. **Dispatcher Integration**: Ensures `BlockRenderer.astro` passes `variant` directly to instantiated components and gracefully defaults when an unspecified variant is passed.

---

## 2. User Scenarios & Acceptance Criteria *(mandatory)*

### User Story 1 - Dynamic Visual Rendering by Block Variant (Priority: P1) 🎯 MVP

As a content author or site designer,  
I want to toggle the `variant` field of a Hero or Feature block in the CMS from `split` to `centered` (or `bento`),  
So that the website immediately switches its visual layout structure without altering the underlying content.

**Acceptance Criteria**:
1. When `Hero.astro` receives `variant="centered"`, it renders centered typography and layout containers.
2. When `Hero.astro` receives `variant="split"`, it renders a 2-column grid layout with media on the right.
3. When `CTA.astro` receives `variant="card"`, it renders a floating card layout with rounded borders instead of a full-width banner.

---

### User Story 2 - Backwards Compatibility & Graceful Defaults (Priority: P2)

As an existing SiteSpec user with blocks that lack an explicit `variant` prop,  
I want the components to automatically default to their primary layout variant,  
So that no existing sites break or require schema migrations.

**Acceptance Criteria**:
1. When a block is rendered without `variant`, it automatically defaults to its primary canonical variant (`split` for Hero, `grid` for Features, `banner` for CTA).

---

## 3. Requirements

### Functional Requirements
- **FR-001**: `Hero.astro` MUST support `variant`: `'split' | 'centered' | 'lead-capture'`.
- **FR-002**: `FeatureGrid.astro` MUST support `variant`: `'grid' | 'bento' | 'list'`.
- **FR-003**: `CTA.astro` MUST support `variant`: `'banner' | 'card' | 'split'`.
- **FR-004**: `BlockRenderer.astro` MUST pass the resolved `variant` to target components.
- **FR-005**: All variants MUST strictly consume SiteSpec CSS custom properties (`--color-primary`, `--space-section-y`, `--font-heading`, etc.).

### Non-Functional Requirements
- **NFR-001**: Zero runtime client JavaScript required for variant switching.
- **NFR-002**: 100% green test pass across all monorepo test suites.
