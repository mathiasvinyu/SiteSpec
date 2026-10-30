# Research & Technical Decisions: Business Discovery Engine v1

**Feature**: Business Discovery Engine v1 (`specs/008-business-discovery-engine-v1`)  
**Status**: Completed  
**Date**: 2026-10-30  

---

## 1. Package Architecture & Boundaries

### Decision
Implement three focused modules under `packages/business-discovery`:
1. `packages/business-discovery` as the unified engine and workspace package containing:
   - `models/` / `schemas/`: Canonical `BusinessProfile` schema and Zod validators (re-exportable for downstream engines).
   - `prompts/`: Structured, versioned prompts for natural language extraction and question generation.
   - `engine/`: Core discovery orchestrator, confidence evaluator, question generator, and review manager.
   - `providers/`: Provider-agnostic AI interface (`AICompletionProvider`) with mock and pluggable LLM bindings.

### Rationale
- While splitting into 3 micro-packages (`packages/business-profile`, `packages/discovery-prompts`, `packages/business-discovery`) was considered, keeping them in a cohesive `packages/business-discovery` package with clean internal subpath exports (`@sitespec/business-discovery`, `@sitespec/business-discovery/schemas`) avoids monorepo overhead while maintaining strict internal layering.
- As the Business Profile evolves to feed downstream engines (Information Architecture Engine, Content Model Engine), `@sitespec/business-discovery/schemas` can be cleanly imported or later elevated into its own package without breaking callers.

### Alternatives Considered
- *Separate npm packages for prompts, models, and engine*: Adds unnecessary pnpm/npm workspace linking overhead during early v1 validation.
- *Putting everything in `@sitespec/core`*: Violates Constitution Principle XI (Separation of Concerns: Discovery belongs in Layer 1, while `@sitespec/core` is Layer 2).

---

## 2. Business Profile Schema & Semantic Structure

### Decision
Define `BusinessProfile` as a strictly typed TypeScript interface and Zod schema with semantic versioning (`schemaVersion: "1.0.0"`).
Key sections include:
- `id`: Unique identifier (UUID).
- `schemaVersion`: `"1.0.0"`.
- `metadata`: Creation date, updated date, status (`"draft"` | `"under_review"` | `"approved"`), human approval record (`approvedBy`, `approvedAt`, `notes`).
- `overview`: Business name, tagline, summary, industry, business model (`b2b` | `b2c` | `b2b2c` | `nonprofit` | `marketplace` | `other`).
- `audience`: Primary and secondary personas, pains, motivations, qualification criteria.
- `offerings`: Services and products (name, description, target segment, value proposition, pricing indicator).
- `locations`: Physical/service areas, digital-only flags, regional headquarters.
- `positioning`: Unique value proposition (UVP), key differentiators, competitor context.
- `goals`: Primary and secondary website goals, lead generation mechanisms, target conversion actions.
- `contentPriorities`: Key messaging pillars, mandatory topics, customer concerns to answer.
- `trustSignals`: Accreditations, testimonials, case study indicators, guarantees, certifications.
- `confidence`: Confidence evaluation report detailing overall score (0–100%), per-section scores, explicit assumptions, and identified gaps.

### Rationale
- Completely technology-agnostic; zero mention of Astro, WordPress, CMS schemas, templates, or HTML.
- Provides all semantic inputs required by future Information Architecture (sitemap, page hierarchy), Content Model (custom post types, ACF fields), and Design System engines.

### Alternatives Considered
- *Freeform JSON / key-value dictionary*: Unverifiable, impossible to validate deterministically, degrades downstream engines.
- *Direct mapping to SiteSpec pages/sections*: Violates constitutional non-goals (Discovery output is the business domain, not web pages).

---

## 3. AI Orchestration & Provider Agnosticism

### Decision
Define a minimal, provider-agnostic `AICompletionProvider` interface:
```typescript
export interface AICompletionProvider {
  generateStructured<T>(options: {
    systemPrompt: string;
    userPrompt: string;
    schema: ZodType<T>;
    temperature?: number;
  }): Promise<T>;
}
```
Provide:
1. `MockAIProvider`: Fixture-based and programmatic provider for 100% deterministic, instant unit and integration testing without network calls or API keys.
2. `GenericOpenAICompatibleProvider` / `GenericLLMProvider`: Flexible adapter supporting JSON Schema structured outputs for production / live development.

### Rationale
- Enforces Constitution Principle V.4 & Non-Negotiable Constraint 7: "Model Agnosticism - All AI interactions MUST route through a provider-agnostic abstraction layer supporting model swapping, prompt versioning, structured output validation, and deterministic test mocking."
- CI and regression tests run in milliseconds offline.

### Alternatives Considered
- *Directly importing OpenAI or Anthropic SDKs into discovery logic*: Strongly prohibited by Constitution Non-Negotiable Constraint 7.
- *Using LangChain or LlamaIndex*: Introduces massive dependency bloat, fragile abstractions, and leaky runtime environments for simple structured JSON transformations.

---

## 4. Question Generation & Gap Detection Strategy

### Decision
Implement a deterministic gap detection layer paired with targeted AI prompt enrichment:
1. **Deterministic Rule Evaluator**: Scans the draft `BusinessProfile` for mandatory foundational elements (e.g., empty offerings, undefined target audience, missing website goals).
2. **Confidence Scorer**: Calculates completeness and assumption confidence:
   - `HIGH_CONFIDENCE`: Directly asserted by user or explicitly approved.
   - `LOW_CONFIDENCE_ASSUMPTION`: Inferred by AI from indirect context.
   - `MISSING`: Required domain attribute completely absent.
3. **Question Prioritization**:
   - Generates at most 3 questions per conversational round.
   - Ordered by business impact: (1) Offerings/Value Prop > (2) Target Audience > (3) Goals/Conversion > (4) Positioning > (5) Trust signals.
   - Never asks for technical web specifications (e.g., "Do you want a contact form plugin?"). Asks purely business questions (e.g., "How do new clients typically reach out to you?").

### Rationale
- Prevents user fatigue and endless conversational loops.
- Avoids asking redundant questions if the business description already provided the answers.

### Alternatives Considered
- *Unconstrained LLM chat loop*: Leads to hallucinated requirements, repetitive loops, and unfocused questioning.

---

## 5. Review & Approval Workflow

### Decision
Implement a programmatic `ProfileReviewManager`:
- Allows direct mutations to fields: `updateField(path, value)`.
- Updates mutated fields to `confidence: 1.0` and marks them as `humanVerified: true`.
- Evaluates transition readiness:
  - If blocking gaps exist, `approve()` returns a structured diagnostic error detailing what required information is missing.
  - If valid, `approve(reviewerId, notes)` transitions the status to `"approved"`, records the timestamp and signature, and emits an immutable snapshot.

### Rationale
- Directly implements Constitution Principle VII ("Human Review Before Generation") and XIV ("Automation With Human Oversight").
- Guarantees downstream engines only consume signed-off profiles.

