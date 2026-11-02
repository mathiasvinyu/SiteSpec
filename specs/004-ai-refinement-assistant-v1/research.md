# Research & Technical Decisions: AI Refinement Assistant v1

**Branch**: `ai-refinement-assistant-v1` | **Date**: 2026-11-01  
**Feature**: AI Refinement Assistant v1 (`specs/004-ai-refinement-assistant-v1`)

---

## 1. Context & Objectives

The SiteSpec platform's foundational doctrine dictates:
- **The Specification Is The Product**: All digital experiences originate from and are defined by canonical specifications.
- **Specification First**: Implementation code and websites are generated downstream from specifications.
- **Human Review Before Generation**: No changes to approved specifications or production sites occur without human approval.
- **AI Usage Principle**: AI acts as an advisor, planner, and structured synthesizer; it **never directly edits approved production specifications or acts as an unconstrained writer**.

To address the question *"What if I want something different?"*, the **AI Refinement Assistant v1** defines an advisory workflow:
$$\text{Natural Language Request} \longrightarrow \text{Intent Analysis} \longrightarrow \text{Change Planning} \longrightarrow \text{Impact Analysis} \longrightarrow \text{Semantic Diff} \longrightarrow \text{Human Review} \longrightarrow \text{Apply Revision}$$

---

## 2. Technical Investigation & Architecture Decisions

### Decision 1: Monorepo Package Partitioning

The deliverable specifies 5 key packages:
1. `packages/refinement-assistant`: Orchestrates the end-to-end refinement workflow, session state, review lifecycle (`Review`, `Reject`, `Approve`, `Request Changes`), and CLI adapters.
2. `packages/change-planner`: Translates classified intent into staged, discrete, atomic proposed changes (`ADD`, `MODIFY`, `REMOVE`, `MOVE`, `RENAME`) across blueprints and SiteSpec without mutating live state.
3. `packages/impact-analysis` (enhance existing package): Expands on existing downstream adapter rules (`ACF`, `WPGraphQL`, `Astro`) to evaluate blueprint-level blast radius (`BusinessProfile`, `Architecture`, `ContentModel`, `DesignSystem`, `SiteSpec`) and breaking change severity.
4. `packages/refinement-prompts`: Encapsulates system instructions, schema definition prompts, few-shot contextual examples, and deterministic fallback heuristic adapters.
5. `packages/change-rationale`: Evaluates proposed operations and generates clear, human-understandable justifications tied to business goals and architectural patterns.

### Decision 2: AI Provider Strategy & Deterministic Offline Fallbacks

**Requirement**: The platform must run deterministically in automated test suites and offline environments, while supporting modern LLM providers (e.g. Gemini, OpenAI, Claude, or local Ollama) when API credentials are provided.

**Architecture**:
- Create an `LLMProvider` interface in `packages/refinement-prompts` (or `packages/refinement-assistant`):
  ```typescript
  export interface LLMProvider {
    completePrompt(prompt: string, options?: PromptOptions): Promise<string>;
  }
  ```
- Implement `RuleBasedRefinementPlanner` / `MockLLMProvider` as a built-in deterministic fallback that handles key benchmark cases (`Add Careers`, `Add Locations`, `Make Design Premium`, `Add FAQ`, `Remove Blog`, `Reduce Nav Complexity`) with zero network dependencies.
- Provide adapters for external providers (e.g. Google Gemini 1.5/2.0 API, Ollama) configured via environment variables (e.g., `GEMINI_API_KEY`, `SITESPEC_LLM_PROVIDER`).

### Decision 3: Atomic Staged Changes vs. Canonical Mutability

**Constitutional Constraint**: Approved specifications MUST NEVER be modified in-place by AI.

**Design**:
- `ChangeProposal` represents an isolated, staged artifact stored under `.sitespec/proposals/<proposalId>.json`.
- A proposal contains an array of `ProposedOperation`:
  ```typescript
  export type ProposalOperationType = 'ADD' | 'MODIFY' | 'REMOVE' | 'MOVE' | 'RENAME';
  export type BlueprintTarget = 'BUSINESS_PROFILE' | 'ARCHITECTURE' | 'CONTENT_MODEL' | 'DESIGN_SYSTEM' | 'SITESPEC';

  export interface ProposedOperation {
    id: string;
    op: ProposalOperationType;
    targetBlueprint: BlueprintTarget;
    targetPath: string; // e.g. "pages", "entities.JobListing", "designTokens.colors"
    oldValue?: unknown;
    newValue?: unknown;
    rationale: string;
  }
  ```
- To render diffs and impact analyses before approval, the assistant computes a virtual `ProposedSiteSpec` in memory by applying `ProposedOperation[]` to a clone of the baseline specification.
- Only when `sitespec proposals apply <proposalId>` or interactive `Approve` is executed, the changes are applied deterministically to create a new revision (e.g. `v1.0.0` -> `v1.1.0`) recorded in `packages/version-history`.

### Decision 4: Lineage Traceability & Audit Trail

**Requirement**: Every applied change must be traceable back to the user's natural language request.

**Design**:
- Every `ChangeProposal` records `provenance`:
  - `requestId`: UUID
  - `prompt`: Original user prompt (e.g. *"Add a Careers page and job listings"*)
  - `classifiedIntent`: Category, detected entities, confidence score
  - `timestamp`: ISO-8601 string
  - `baselineRevision`: ID/hash of the revision against which it was proposed
  - `status`: `DRAFT` | `PENDING_REVIEW` | `APPROVED` | `REJECTED` | `SUPERSEDED`
  - `reviewFeedback`?: User feedback if changes were requested
- When applied, the resulting revision's manifest records the `proposalId` and `provenance`, guaranteeing complete bidirectional lineage.

---

## 3. Review of Existing Platform Integrations

1. **`@sitespec/diff-engine`**: Structural comparison engine already supports entity matching, field tracking, and token diffs. The refinement assistant can directly feed the `CurrentSiteSpec` and virtual `ProposedSiteSpec` to `diff-engine` to produce a `ChangeSet`.
2. **`@sitespec/impact-analysis`**: Already has rule-based downstream impact evaluations (`ACF_FIELD_GROUP`, `WPGRAPHQL_SCHEMA`, `ASTRO_PAGE_TEMPLATE`, etc.). We will extend it with a high-level `BlueprintImpactAnalyzer` that computes blueprint-level changes (`Architecture: MODIFIED`, `ContentModel: MODIFIED`, `DesignSystem: UNCHANGED`).
3. **`@sitespec/blueprint-diff`**: Generates visual side-by-side terminal & HTML diffs. The Refinement Assistant CLI can seamlessly invoke `blueprint-diff` to visualize proposed revisions before prompting for approval.
4. **`@sitespec/version-history`**: Manages timeline revisions (`v1.0.0`, `v1.1.0`). We will integrate revision creation upon proposal approval.

---

## 4. Verification & Testing Strategy

- **Intent Analysis Accuracy Tests**: Verify intent classification across standard domain queries (`Add Careers`, `Add Locations`, `Make Design Premium`, `Add FAQ`, `Remove Blog`, `Improve Lead Generation`).
- **Proposal Generation Tests**: Validate that proposed operations produce valid schemas and strictly preserve the byte-level integrity of the baseline specification until approval.
- **Impact & Rationale Tests**: Verify that 100% of proposed operations have non-empty, sensible rationales, and that downstream impacts are correctly flagged (e.g. Astro template and ACF group needed for new entity).
- **Governance & Rejection Tests**: Verify that rejecting a proposal leaves the baseline specification completely untouched and records rejection notes.
- **Application & Revision Tests**: Verify that applying an approved proposal produces the expected new revision with complete lineage metadata.

