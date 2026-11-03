# Research: AI Project Analyst v1

## Technical Context & Decisions

### 1. Project Analyst Architecture & Scope

- **Decision**: Architect the AI Project Analyst across two complementary packages:
  1. `packages/project-analyst-core`: The analytical reasoning, structured data indexing, heuristic rule evaluators (orphan detection, objective coverage mapping, risk calculation, blocked approval detection), and prompt context bundler.
  2. `packages/cli-analyst`: Interactive CLI interface (`sitespec analyst ask "..."`, `sitespec analyst audit`, `sitespec analyst summarize`), interactive conversational loop, and JSON/markdown report outputs.
- **Rationale**:
  - Follows monorepo separation of concerns (Constitution Principle XI).
  - Keeps analytical logic, rule-based deterministic audits, and context bundling testable in isolation without depending on CLI UI or terminal rendering.
  - Enables future web/IDE visualizer integration by keeping core logic framework-agnostic.
- **Alternatives considered**:
  - Embedding everything into `packages/cli`: Rejected because analytical reasoning and audit heuristics should be reusable across UI/API/IDE contexts.
  - Relying exclusively on unstructured LLM prompting without deterministic pre-computation: Rejected because Constitution Principle VI & XV require deterministic, verifiable data structures, verifiable citations, and zero-hallucination guarantees for facts (e.g. orphan entity detection, blocked approval status).

---

### 2. Analytical Reasoning & Deterministic vs LLM Hybrid Pattern

- **Decision**: Implement a **Deterministic Grounding + LLM Synthesis** hybrid architecture:
  - **Deterministic Pre-Analyzers**: Compute hard facts deterministically before prompting the model:
    - *Unused Entity Analyzer*: Graph traversal of all Content Models against Page blueprints, Section dynamic bindings, and Route parameters. Computes 100% accurate orphan lists.
    - *Governance & Approval Analyzer*: Reads active cycle states, required role signatures, pending votes, and unresolved comment threads directly from `@sitespec/review-workflow` and `@sitespec/review-comments`. Computes exact blockers.
    - *Recent Change Analyzer*: Aggregates version diffs and timeline milestones within a time window from `@sitespec/timeline-engine` and `@sitespec/version-history`.
    - *Objective Coverage Matrix*: Traverses business objectives defined in the specification against information architecture and page blueprint components.
    - *Multi-Factor Risk Scorer*: Scores risk based on change churn rate, unresolved comment density, pending approvals, and graph complexity.
  - **LLM Synthesis Layer**: Ingests the pre-computed analysis bundle + relevant specification excerpts, using a provider-agnostic LLM interface (compatible with `@sitespec/refinement-prompts` / AI abstraction) to formulate natural language explanations, answer questions, and cite specific data points.
- **Rationale**:
  - Prevents AI hallucinations on critical operational questions (e.g. "Is Model X unused?", "Who is blocking approval?").
  - Complies with Constitution Section 5 (AI Usage Principles: confined to analytical synthesis; all outputs verifiable against structured data).
  - Ensures queries execute fast (sub-second for deterministic audits, fast synthesis for text generation).
- **Alternatives considered**:
  - Pure LLM prompting over raw YAML/JSON files: High token cost, unpredictable hallucinations, difficulty referencing exact node IDs.

---

### 3. Structured Data Ingestion Sources

- **Decision**: Ingest structured project context from established SiteSpec subsystems:
  1. **Specifications**: Canonical specifications and blueprint snapshots from `.sitespec/versions/` and root specification files via `@sitespec/canonical`.
  2. **Diffs**: Structural and semantic diffs from `@sitespec/diff-engine` and `@sitespec/blueprint-diff`.
  3. **Approvals**: Review cycles, votes, and sign-offs from `@sitespec/review-workflow` and `@sitespec/approval-engine`.
  4. **Comments**: Discussion threads, resolution status, and critique notes from `@sitespec/review-comments`.
  5. **Timeline**: Event streams and milestones from `@sitespec/timeline-engine`.
  6. **History & Provenance**: Audit trails and rationale from `@sitespec/audit-trail` and `@sitespec/timeline-engine` (provenance service).
- **Rationale**:
  - Maximizes reuse of features 001 through 006 without duplicating schemas or storage.
  - All data is read-only; analysis causes zero side-effects on disk.

---

### 4. Query Intent Routing & Quick Prompts

- **Decision**: Provide structured question intents for common queries:
  - `ARCHITECTURE_RATIONALE`: "Why is this project structured this way?", "Why does component X exist?"
  - `RECENT_CHANGES`: "What changed recently?", "Summarize release 2 vs release 1"
  - `OBJECTIVE_COVERAGE`: "Which business objectives remain unsupported?"
  - `BLOCKED_APPROVALS`: "Which approvals are blocked?", "What is holding up review?"
  - `UNUSED_ENTITIES`: "What entities are unused?", "Are there orphan fields?"
  - `RISK_ASSESSMENT`: "What areas are high risk?", "Where are the complexity hotspots?"
  - `CUSTOM_INQUIRY`: Freeform conversational question leveraging the full context bundle.
- **Rationale**:
  - Guarantees fast, highly optimized deterministic responses for standard operational questions while allowing arbitrary exploration.

