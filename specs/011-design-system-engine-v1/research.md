# Research & Architectural Decisions: Design System Engine v1

**Branch**: `design-system-engine-v1` | **Date**: 2026-10-31 | **Spec**: [spec.md](./spec.md)

## 1. Design Token Standard & Representation

### Decision
Adopt the core semantic principles of the W3C Design Tokens Community Group (DTCG) specification format while adapting it into a strongly-typed Zod/JSON schema native to the SiteSpec ecosystem. Every token defines `$value`, `$type`, optional `$description`, and a semantic role.

### Rationale
- The DTCG format is emerging as the universal industry standard for design tokens, ensuring maximum interoperability across tools (Figma, Style Dictionary, Tailwind, CSS variables).
- Keeping tokens abstract with primitive and semantic tiers allows downstream SiteSpec generators to compile them cleanly into CSS custom properties, Tailwind theme extensions, or native mobile styles without polluting the domain blueprint.

### Alternatives Considered
- *Tailwind-specific theme object*: Rejected because it tightly couples the platform to Tailwind CSS, violating Constitution Principle IV (Framework-Agnostic Design).
- *Flat key-value dictionary (`primary-color: #0055ff`)*: Rejected because it lacks semantic role declarations, color space metadata, contrast pairing hints, and versionable descriptions.

---

## 2. Package Architecture & Boundaries

### Decision
Partition the Design System Engine into three dedicated monorepo packages:
1. `packages/design-blueprint`: Contains the canonical Zod schemas, TypeScript types, syntactic validation, and semantic validation (contrast calculation and referential consistency).
2. `packages/design-strategy`: Encapsulates heuristic algorithms, archetype mappings, color harmonization, typography scales, and component guidance strategies.
3. `packages/design-system`: The top-level orchestrator service, review/approval workflow, and preset catalog.

### Rationale
- Enforces strict separation of concerns (Constitution Principle XI).
- Allows `packages/design-blueprint` to be imported by downstream generators (such as the SiteSpec Generator) without pulling in AI strategy heuristics or orchestration dependencies.
- Parallels the proven architecture of `content-blueprint` / `content-model` and `architecture-blueprint` / `information-architecture`.

### Alternatives Considered
- *Single unified `packages/design-system` package*: Rejected because it mixes canonical data definitions with procedural generation heuristics, making schema reuse heavier.
- *Four packages (splitting tokens into `packages/design-tokens`)*: Rejected as over-engineering for v1; tokens are integral to the blueprint schema and strategy engines.

---

## 3. Brand Personality & Visual Direction Heuristics

### Decision
Use a two-tier strategy engine:
1. **Deterministic Industry & Archetype Rules**: Core mapping tables that correlate business category (e.g., Legal, Healthcare, B2B SaaS, Luxury) and audience attributes to default personality traits (Authoritative, Professional, Trustworthy, Innovative) and visual directions (Corporate Clean, Editorial, Bold/Modern, Minimalist).
2. **Schema-Constrained LLM Enhancement (Optional/Extensible)**: When creative tone refinement is requested, LLMs operate under strict Zod output schemas to suggest nuanced rationales and voice descriptions without generating code or unconstrained JSON.

### Rationale
- Guarantees 100% offline deterministic testability (Constitution Principle VI & X).
- Avoids brittle runtime dependencies on external AI endpoints for standard test suites and CI runs.

### Alternatives Considered
- *Pure LLM generation without rule-based fallback*: Rejected because non-deterministic generation fails repeatability tests and violates Constitution Principle VI.

---

## 4. Accessibility & Contrast Calculation Algorithm

### Decision
Implement the WCAG 2.1 relative luminance formula in pure TypeScript within `packages/design-blueprint/src/validation/contrast-validator.ts`:
- Relative luminance calculation: $L = 0.2126 \times R + 0.7152 \times G + 0.0722 \times B$, with sRGB gamma expansion.
- Contrast ratio: $(L_1 + 0.05) / (L_2 + 0.05)$.
- Validate all default text-on-surface and foreground-on-background pairings against WCAG AA standards: $\ge 4.5:1$ for regular text, $\ge 3:1$ for large text and UI components.

### Rationale
- Built-in, zero-dependency contrast math ensures that accessibility is verified deterministically at the specification layer without external API calls or headless browsers.
- Satisfies Requirement FR-008 and Success Criterion SC-002 directly.

### Alternatives Considered
- *APCA (Advanced Perceptual Contrast Algorithm)*: Considered for future v2 upgrade; deferred in v1 to adhere strictly to the universally ratified WCAG 2.1 AA/AAA compliance benchmarks.
- *Third-party npm contrast library*: Rejected to keep the core blueprint package lightweight and free from external dependency vulnerabilities.

---

## 5. Review & Approval State Machine

### Decision
Model the blueprint lifecycle as an explicit state machine:
`draft` $\rightarrow$ `in-review` $\rightarrow$ `changes-requested` $\rightarrow$ `approved`.
Mutations are performed through a strongly-typed `DesignReviewService` that records reviewer provenance, modification timestamps, override diffs, and computes a SHA-256 hash upon approval.

### Rationale
- Enforces Constitution Principle VII (Human Review Before Generation) and Principle IX (Versionable Specifications).
- Only blueprints in `approved` state are eligible for consumption by downstream generators.

