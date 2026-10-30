# Implementation Plan: Business Discovery Engine v1

**Branch**: `business-discovery-engine-v1` | **Date**: 2026-10-30 | **Spec**: [specs/008-business-discovery-engine-v1/spec.md](./spec.md)

**Input**: Feature specification from `specs/008-business-discovery-engine-v1/spec.md`

## Summary

Design and implement Business Discovery Engine v1 in `packages/business-discovery`. The engine guides users from an unstructured business description in natural language toward a structured, canonical `BusinessProfile` through a staged conversational discovery process, progressive gap detection, AI question generation, and mandatory human review and sign-off. The output is strictly a `BusinessProfile` that serves as the upstream input for future Information Architecture and Content Modelling engines, without generating SiteSpec, website code, or design tokens in this phase.

## Technical Context

**Language/Version**: TypeScript 5.5+, Node.js >= 20.0.0  
**Primary Dependencies**: `zod` (^3.23.8) for schema definition, runtime validation, and structured output typing  
**Storage**: In-memory session store with repository interface for persistence; versioned JSON documents for profile serialization  
**Testing**: `vitest` (^2.1.0) with offline deterministic mocks via `MockAIProvider` (zero network dependency during tests)  
**Target Platform**: Node.js runtime / Next.js platform server action context  
**Project Type**: Monorepo workspace package (`packages/business-discovery`)  
**Performance Goals**: Turn extraction and confidence evaluation < 250ms with local mock provider; zero blocking operations  
**Constraints**: Zero technical website jargon leakage; strictly decoupled from Astro, WordPress, and SiteSpec; 100% provider-agnostic AI layer; human approval required before profile locking  
**Scale/Scope**: Supports multi-turn sessions (6 standard stages), arbitrary business domains (B2B, B2C, professional services, retail, nonprofit), and extensible question prioritization  

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I (The Specification Is The Product)**: PASSED. Discovery produces a formal, structured business domain specification (`BusinessProfile`). No raw HTML, code, or unstructured chat logs become authoritative.
- **Principle II (Specification First)**: PASSED. Formal schema and contracts are defined before implementation.
- **Principle VI (Deterministic Generation Over AI Code Generation)**: PASSED. AI is confined to unstructured text extraction and question generation. It does not generate code, templates, or infrastructure.
- **Principle VII (Human Review Before Generation)**: PASSED. The core flow enforces human review, manual field mutation, and explicit sign-off before the profile can be used downstream.
- **Principle XI (Separation Of Concerns)**: PASSED. Implemented in Layer 1 (AI-Assisted Authoring & Discovery). Does not pollute `@sitespec/core` or target adapters.
- **Non-Negotiable Constraints 1, 2, 3, 4, 5, 7, 8**: PASSED. Zero coupling to Astro, WordPress, ACF, WPGraphQL, Cloudflare, or specific LLM SDKs.

## Project Structure

### Documentation (this feature)

```text
specs/008-business-discovery-engine-v1/
├── spec.md              # Feature specification
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── discovery-engine.contract.ts
└── checklists/
    └── requirements.md  # Spec quality checklist
```

### Source Code (repository root)

```text
packages/business-discovery/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts
│   ├── types/
│   │   ├── business-profile.ts
│   │   ├── discovery-session.ts
│   │   └── confidence.ts
│   ├── schemas/
│   │   ├── business-profile.schema.ts
│   │   ├── discovery-session.schema.ts
│   │   └── confidence.schema.ts
│   ├── providers/
│   │   ├── ai-provider.interface.ts
│   │   └── mock-ai-provider.ts
│   ├── prompts/
│   │   ├── extraction.prompts.ts
│   │   └── question-generation.prompts.ts
│   ├── engine/
│   │   ├── profile-extractor.ts
│   │   ├── confidence-evaluator.ts
│   │   ├── question-generator.ts
│   │   ├── discovery-engine.ts
│   │   └── stages.ts
│   └── review/
│       └── review-manager.ts
└── tests/
    ├── fixtures/
    │   ├── wealth-management-profile.json
    │   └── sample-conversations.ts
    ├── schemas/
    │   └── business-profile.schema.test.ts
    ├── engine/
    │   ├── profile-extractor.test.ts
    │   ├── confidence-evaluator.test.ts
    │   ├── question-generator.test.ts
    │   └── discovery-engine.test.ts
    └── review/
        └── review-manager.test.ts
```

## Implementation Milestones & Incremental Delivery

Prioritize end-to-end outcomes over complex orchestration so a usable business profile is generated and reviewable as early as Milestone 1.

### Milestone 1: Canonical Business Profile Model & Direct Extraction
- Implement `packages/business-discovery` package scaffolding.
- Implement `BusinessProfile` Zod schemas and TypeScript interfaces in `src/schemas/business-profile.schema.ts`.
- Implement `AICompletionProvider` abstraction and `MockAIProvider`.
- Implement `ProfileExtractor` capable of parsing an unstructured business narrative into a valid `BusinessProfile`.
- **Demonstrable Value**: User enters a business description; system extracts a fully validated `BusinessProfile` JSON object.

### Milestone 2: Confidence Evaluation & Gap Detection
- Implement `ConfidenceEvaluator` scoring completeness (0–100%) and tagging elements as `HIGH_CONFIDENCE`, `LOW_CONFIDENCE_ASSUMPTION`, or `MISSING`.
- Identify critical blocking gaps vs. optional enrichment gaps.
- Unit tests verifying accurate gap detection across varied business types.
- **Demonstrable Value**: System accurately highlights which parts of the profile are known, assumed, or missing.

### Milestone 3: AI Question Generation & Multi-Turn Discovery
- Implement `QuestionGenerator` producing up to 3 prioritized, targeted, non-repetitive follow-up questions for identified gaps.
- Implement `DiscoveryEngine` orchestrating multi-stage conversational turns (Business Basics → Audience → Offerings → Goals & CTAs → Content Priorities → Review).
- **Demonstrable Value**: System guides the user through targeted clarification turns without asking redundant or technical questions.

### Milestone 4: Human Review & Profile Mutation Experience
- Implement `ProfileReviewManager` providing field-level edits, assumption confirmation/rejection, and confidence recalibration.
- Track human verification metadata on edited fields.
- **Demonstrable Value**: Stakeholders can inspect, correct, and enrich the extracted profile before approval.

### Milestone 5: Sign-Off, Approval Gating & Serialization
- Implement approval preconditions (zero critical missing fields, verified mandatory identity/offerings).
- Implement status transition to `'approved'` with immutable locking, timestamping, and reviewer attribution.
- Provide export helpers for serialization to disk/registry for downstream consumption.
- Comprehensive end-to-end integration tests and quickstart verification.
- **Demonstrable Value**: An approved, canonical `BusinessProfile` ready for consumption by future Information Architecture and Content Modelling engines.
