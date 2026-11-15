# Implementation Plan: Flagship Starter Kits & Pre-Assembled Page Blueprints

**Branch**: `feature/025-flagship-starter-kits` | **Date**: 2026-11-15 | **Spec**: [specs/025-flagship-starter-kits/spec.md](file:///Volumes/Sandbox/SiteSpec/specs/025-flagship-starter-kits/spec.md)

---

## 1. Summary

This plan implements **Feature 025: Flagship Starter Kits & Pre-Assembled Page Blueprints**. It expands `@sitespec/pattern-library` by adding turnkey, multi-page site blueprints for **B2B SaaS** and **Professional Services**, enabling instant scaffolding of complete websites with coordinated design tokens, navigation, and block arrangements.

---

## 2. Technical Context

- **Target Package**: `packages/pattern-library`
- **Testing Framework**: Vitest
- **Dependencies**: `@sitespec/adapter-framework`

---

## 3. Constitution Check

| Principle | Check | Status | Notes |
| :--- | :--- | :---: | :--- |
| **I. The Specification Is The Product** | Are kits represented as canonical specifications? | **PASS** | Kits are pure declarative data objects. |
| **III. Single Source of Truth** | Are blocks drawn from canonical catalog? | **PASS** | Kits assemble blocks from `@sitespec/pattern-library`. |
| **VI. Deterministic Generation** | Is kit scaffolding reproducible? | **PASS** | Pure data lookup without nondeterministic AI artifacts. |

---

## 4. Proposed Codebase Changes
1. **`packages/pattern-library/src/types.ts`**:
   - Add `StarterKit`, `StarterKitPage`, and `StarterKitSummary` types.
2. **`packages/pattern-library/src/kits/`**:
   - `saas.ts`: B2B SaaS blueprint (Home, Features, Pricing, About).
   - `professional-services.ts`: Professional Services & Agency blueprint (Home, Services, Process, Contact).
   - `index.ts`: Aggregator and query engine (`listStarterKits()`, `getStarterKit(id)`).
3. **`packages/pattern-library/src/index.ts`**:
   - Export starter kit APIs and types.
4. **`packages/pattern-library/tests/kits.test.ts`**:
   - Test kit retrieval, page block validation, and design token integrity.
