# Phase 0 Research: Define SiteSpec v1 (`001-define-sitespec-v1`)

**Branch**: `001-define-sitespec-v1` | **Date**: 2026-10-28 | **Spec**: [spec.md](./spec.md)

## Overview

This document records the technical research and architectural decisions required to implement **SiteSpec v1 (`1.0.0`)**—the canonical, framework-agnostic, CMS-agnostic website specification model, JSON Schema, canonical serializer, content hasher, capability pre-flight verifier, and three-stage deterministic validator.

---

## Decision 1: Single-Source Schema & Type Architecture (TypeScript + Zod + JSON Schema Draft 2020-12)

- **Decision**: Implement the canonical SiteSpec v1 schema in TypeScript (Node.js LTS / ES2022) using **Zod** as the programmatic schema definition and deterministically emit **JSON Schema Draft 2020-12** (`sitespec.schema.json`) from the same definition.
- **Rationale**:
  - The platform frontend/control plane is built in Next.js/TypeScript (`Constitution Section 2`), while `Constitution Section 4.2` mandates that the inner Specification Model & Validator layer have zero dependencies on outer layers (Next.js, Astro, WordPress, ACF, WPGraphQL, Cloudflare, or LLM SDKs).
  - Authoring the schema in strict Zod schemas guarantees 100% synchronization between static TypeScript types (`SiteSpecV1`), Stage 1 structural validation (`VAL-SYN`), per-component closed `props` schemas (`VAL-SYN-004`), and the exported machine-readable JSON Schema (`schemas/v1/sitespec.schema.json`) required by `Constitution Principle XIII (Open Architecture)` and `Section 5.3 (Schema-Constrained AI Output)`.
- **Alternatives Considered**:
  - *Hand-maintained JSON Schema + generated TypeScript types (`json-schema-to-typescript`)*: Rejected because discriminated unions across the 16 canonical `componentType` contracts and custom refinement messages are verbose to maintain in raw JSON and lose ergonomic TypeScript type inference.
  - *TypeBox*: Strong alternative, but Zod provides richer path-addressed custom error formatting for `VAL-SYN` diagnostics and first-class integration with structured LLM output tooling in upstream layers.

---

## Decision 2: YAML/JSON Serialization & Deterministic Content Hashing (`metadata.contentHash`)

- **Decision**: Use the `yaml` (`v2.x`) package configured with YAML 1.2 Core Schema (disallowing custom tags, anchors/aliases cycles, and duplicate keys) alongside a deterministic RFC 8785 (JCS-style) canonical JSON serializer and Node `node:crypto` SHA-256 hashing.
- **Rationale**:
  - `Constitution Principle IX` and `Section 6.2` require that specifications be serializable as clean, line-diffable YAML/JSON and verified via deterministic `metadata.contentHash` digests.
  - By recursively sorting object keys lexicographically, normalizing strings to Unicode NFC, stripping volatile metadata fields (`metadata.contentHash`, `metadata.updatedAt`, `metadata.approval.approvedAt`), and serializing to canonical UTF-8 JSON before computing `sha256:<hex>`, identical specifications written in YAML or JSON produce the exact same `contentHash` across all OS platforms.
- **Alternatives Considered**:
  - *Hashing raw YAML file bytes*: Rejected because whitespace, comment changes, or YAML vs. JSON formatting differences would alter the hash despite identical domain semantics.

---

## Decision 3: Three-Stage Validation Pipeline (`VAL-SYN` → `VAL-REF` → `VAL-CON`)

- **Decision**: Structure validation as a pure, three-stage pipeline (`validateSiteSpec(input): ValidationResult`) returning structured, JSONPath-addressed diagnostics (`path`, `code`, `stage`, `severity: "error" | "warning"`, `message`, `suggestion`):
  1. **Stage 1 (`VAL-SYN`)**: Structural schema parsing, identifier regex checks (`VAL-SYN-003`), closed per-component `props` and `dataBindings` contract validation (`VAL-SYN-004`), composite field nesting depth enforcement (`max depth = 1`), and implementation-leakage / raw-HTML scanning (`VAL-SYN-005`).
  2. **Stage 2 (`VAL-REF`)**: Symbol table construction indexing all entity IDs (`contentTypes`, `taxonomies`, `relationships`, `pageTemplates`, `pages`, `navigation`, `forms`, `assets`), cross-reference resolution (`VAL-REF-002`), data-binding `fieldMapping` / `filter` / `sort` existence checks (`VAL-REF-003`), and 3-color Depth-First Search (DFS) cycle detection (`VAL-REF-004`).
  3. **Stage 3 (`VAL-CON`)**: Domain invariant checks including single homepage verification (`VAL-CON-001`), segment-trie static/dynamic route collision detection (`VAL-CON-002`), routeable content type completeness (`VAL-CON-003`), BCP-47 locale validation (`VAL-CON-004`), WCAG contrast ratio verification (`VAL-CON-005`), `seedEntries` schema conformance (`VAL-CON-006`), and non-blocking `warning` advisories (`VAL-CON-007`).
- **Rationale**:
  - Running `VAL-REF` and `VAL-CON` over a typed AST (and collecting all errors per stage rather than aborting on the first error) gives authors and AI discovery agents complete, actionable feedback in a single pass (`< 50ms` per document).
- **Alternatives Considered**:
  - *Single-pass JSON Schema validation only*: Rejected because JSON Schema cannot express graph cycle detection (`VAL-REF-004`), cross-entity relational field resolution (`VAL-REF-003`), route pattern collision detection (`VAL-CON-002`), or WCAG luminance contrast math (`VAL-CON-005`).

---

## Decision 4: Strict Per-Component Contract Registry (16 Canonical Component Types)

- **Decision**: Encode each of the 16 canonical `componentType`s (`hero-banner`, `page-header`, `feature-grid`, `split-content`, `stats-band`, `process-steps`, `collection-grid`, `collection-featured`, `collection-detail-view`, `testimonial-showcase`, `logo-cloud`, `trust-badges`, `cta-banner`, `form-section`, `faq-accordion`, `location-directory`, `rich-text-block`, `media-gallery`, `pricing-table`, `comparison-matrix`) in a declarative `ComponentContractRegistry` specifying:
  - Allowed `variant` values
  - Strict `props` schema (using `.strict()` so unrecognized keys outside `extensions` fail `VAL-SYN-004`)
  - Allowed `dataBindings` slot names (`items`, `item`, `form`, etc.), required binding `source` kinds, and valid `fieldMapping` keys
- **Rationale**:
  - Satisfies the clarification decision in `spec.md` (`Session 2026-10-28`) and `FR-006`: generators can compile any component deterministically without defensive fallback guessing.
- **Alternatives Considered**:
  - *Open `Record<string, unknown>` props*: Rejected in specification clarification because open props force downstream generators to guess prop types or silently drop misspelled fields.

---

## Decision 5: Implementation-Leakage Scanner & Restricted CommonMark Validator (`VAL-SYN-005`)

- **Decision**: Implement a dedicated AST/key-value scanner that:
  1. Inspects all object keys across the specification (including `extensions`) against prohibited technology prefixes (`^(astro|acf|wordpress|wp|graphql|cloudflare|tailwind|nextjs|svelte|strapi|sanity|contentful|directus)_` and ACF key patterns `^(field|group)_[a-f0-9]+$`).
  2. Inspects string values for prohibited framework directives (`client:load`, `client:idle`, `client:visible`, `client:only`, `use client`, `use server`, `v-if`, `v-for`, `className=`) and GraphQL query syntax (`query {`, `mutation {`, `fragment `).
  3. Validates `richText` values against a restricted CommonMark rule set: permits headings, paragraphs, lists, blockquotes, emphasis, strong, inline code, and standard `[label](url)` links, while rejecting raw HTML tags (`<script>`, `<iframe>`, `<div>`, `<style>`, `<svg>`, inline `on*=` attributes) and CMS shortcodes (`[shortcode]`).
- **Rationale**:
  - Mechanically enforces `Constitution Section 11 (Non-Negotiable Constraints)` and `SC-001` so implementation leakage is impossible to merge or approve.
- **Alternatives Considered**:
  - *Manual code review only*: Rejected because automated gatekeeping is required for AI-authored specifications (`Constitution Section 5.3`).

---

## Decision 6: Mathematical WCAG 2.1 Contrast Verification (`VAL-CON-005`)

- **Decision**: Implement a pure colour-math utility supporting both canonical sRGB hex (`#RRGGBB`) and `oklch(L C H)` notation that converts colours to linear sRGB, computes W3C relative luminance $L = 0.2126 R + 0.7152 G + 0.0722 B$, and verifies contrast ratio $CR = (L_{\text{lighter}} + 0.05) / (L_{\text{darker}} + 0.05)$ for required foreground/background token pairs (`textPrimary` / `backgroundPrimary`, `textSecondary` / `backgroundPrimary`, `textPrimary` / `surfaceCard`, `textInverse` / `backgroundInverse`, `textOnBrand` / `actionPrimary`) against `WCAG-AA` ($\ge 4.5:1$) or `WCAG-AAA` ($\ge 7.0:1$).
- **Rationale**:
  - Guarantees accessibility compliance at the specification layer (`Constitution Section 10.2` and `VAL-CON-005`) before any CSS is emitted.
- **Alternatives Considered**:
  - *Deferring contrast checks to Lighthouse post-build*: Rejected because catching contrast errors in `VAL-CON-005` takes `< 1ms` and prevents approving inaccessible design systems.

---

## Decision 7: Adapter Capability Pre-Flight & Schema Migration Contracts

- **Decision**: Provide two first-class governance functions in the core library:
  1. `checkAdapterCompatibility(spec: SiteSpecV1, manifest: AdapterCapabilityManifest): CompatibilityReport` — compares the features used by a specification (`specVersion`, active `componentType`s, active `field.type`s, `deploymentProfiles[].renderingMode`, and `requiredCapabilities`) against a target adapter's declared manifest (`Constitution Section 4.4 & 7.4`).
  2. `migrateSpec(rawSpec: unknown, targetVersion: string): MigrationResult` — deterministic registry of pure forward-migration transforms (`v1.0.0 -> v1.x.y`) with hash verification (`Constitution Section 6.1`).
- **Rationale**:
  - Completes `User Story 3` (multi-adapter compilation pre-flight) and `User Story 4` (5–10 year schema evolution).
- **Alternatives Considered**:
  - *Ad-hoc capability checks inside individual generators*: Rejected because pre-flight compatibility must be verifiable uniformly across all adapters before code emission starts.

