# Implementation Plan: Visual Variant Engine & Dynamic Multi-Variant Dispatcher

**Branch**: `feature/026-visual-variant-engine` | **Date**: 2026-11-15 | **Spec**: [specs/026-visual-variant-engine/spec.md](file:///Volumes/Sandbox/SiteSpec/specs/026-visual-variant-engine/spec.md)

---

## 1. Summary

This plan completes the 3-part block pattern roadmap by upgrading Astro registry components to dynamically adapt their HTML markup and CSS grid structures to block `variant` values (`split`, `centered`, `bento`, `card`, `banner`).

---

## 2. Technical Context

- **Target Package**: `packages/astro-generator`
- **Testing Framework**: Vitest
- **Components to Upgrade**:
  - `packages/astro-generator/src/registry/templates/Hero.astro`
  - `packages/astro-generator/src/registry/templates/FeatureGrid.astro`
  - `packages/astro-generator/src/registry/templates/CTA.astro`
  - `packages/astro-generator/src/registry/templates/BlockRenderer.astro`

---

## 3. Constitution Check

| Principle | Check | Status | Notes |
| :--- | :--- | :---: | :--- |
| **I. The Specification Is The Product** | Is the variant a canonical specification property? | **PASS** | `variant` is declared in `@sitespec/pattern-library`. |
| **IV. Framework-Agnostic Design** | Can other frontends implement the same variants? | **PASS** | Variants are plain string tokens (`split`, `bento`, etc.). |
| **VI. Deterministic Generation** | Is HTML rendering deterministic? | **PASS** | Pure server-rendered templates. |

---

## 4. Proposed Codebase Changes
1. **`Hero.astro`**:
   - Add `variant?: 'split' | 'centered' | 'lead-capture'` to Props interface.
   - Render centered container when `variant === 'centered'`.
2. **`FeatureGrid.astro`**:
   - Add `variant?: 'grid' | 'bento' | 'list'` to Props interface.
   - Render asymmetrical CSS grid when `variant === 'bento'`.
3. **`CTA.astro`**:
   - Add `variant?: 'banner' | 'card' | 'split'` to Props interface.
   - Render floating rounded container when `variant === 'card'`.
4. **`packages/astro-generator/tests/visual-variants.test.ts`**:
   - Unit tests verifying variant prop propagation and CSS class presence.
