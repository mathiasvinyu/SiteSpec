# Implementation Plan: AI Project Analyst v1

**Branch**: `ai-project-analyst-v1` | **Date**: 2026-11-02 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/007-ai-project-analyst-v1/spec.md`

## Summary

Design and implement **AI Project Analyst v1**, a higher-order project intelligence layer capable of reasoning over structured project data (Specifications, Diffs, Approvals, Comments, Timeline, and History) to answer strategic, architectural, and operational inquiries:
1. *Why is this project structured this way?* (Architecture & Rationale)
2. *What changed recently?* (Change Intelligence & Milestone Summarization)
3. *Which business objectives remain unsupported?* (Objective Coverage Audit)
4. *Which approvals are blocked?* (Governance & Review Blocker Detection)
5. *What entities are unused?* (Data Hygiene & Orphan Model/Field Detection)
6. *What areas are high risk?* (Risk Assessment & Complexity Scoring)

The architecture follows a **Deterministic Grounding + LLM Synthesis** pattern, providing instant, verifiable, zero-hallucination deterministic audits complemented by natural language synthesis with direct source citations.

---

## Technical Context

**Language/Version**: TypeScript 5.5.4, Node.js >= 20.0.0 (ES Modules)  
**Primary Dependencies**: Vitest 2.1.0, Zod (schema validation), `@sitespec/canonical`, `@sitespec/diff-engine`, `@sitespec/blueprint-diff`, `@sitespec/review-workflow`, `@sitespec/review-comments`, `@sitespec/timeline-engine`, `@sitespec/audit-trail`, `@sitespec/refinement-prompts`  
**Storage**: Read-only ingestion from `.sitespec/versions/`, `.sitespec/governance/`, `.sitespec/proposals/`, and specification files. Zero unnecessary disk writes.  
**Testing**: Vitest unit and integration test suites covering deterministic analyzers (orphan detection, blocker detection, objective coverage, risk scoring) and query routing/synthesis.  
**Target Platform**: Node.js CLI runtime (`sitespec analyst ...`) + service layer ready for web visualizers.  
**Performance Goals**: Deterministic audits execute in < 100ms; full context bundling in < 250ms; interactive analyst responses generated in < 5s.  
**Constraints**: Read-only analysis; 100% testable; verified against SiteSpec Constitution (Principle VI: deterministic generation over direct AI code generation; Section 5: analytical responsibilities only).

---

## Constitution Check

*GATE: Verified against SiteSpec Constitution.*

- **Principle I (The Specification Is The Product)**: PASSED. All analysis operates on canonical specifications, blueprints, and governance metadata, treating the specification as the primary asset.
- **Principle VI (Deterministic Generation Over AI Code Generation)**: PASSED. The analyst is strictly an analytical, queryable tool. It does NOT generate production website source code or bypass specifications.
- **Principle VII (Human Review Before Generation)**: PASSED. The analyst surfaces blocked approval gates and unresolved review comments to empower human reviewers and uphold human governance.
- **Principle XI (Separation Of Concerns)**: PASSED. Clear separation between deterministic analytical engines (`packages/project-analyst-core`), CLI presentation (`packages/cli-analyst`), and existing data repositories.
- **Section 5 (AI Usage Principles)**: PASSED. Confines AI to permitted upstream analytical and structuring tasks (requirements traceability, rationale explanation, change summarization) and routes through provider-agnostic abstractions.

---

## Project Structure

### Documentation (this feature)

```text
specs/007-ai-project-analyst-v1/
├── spec.md              # Feature specification
├── plan.md              # Implementation plan (this file)
├── research.md          # Phase 0 technical research & architecture decisions
├── data-model.md        # Phase 1 data models & entity definitions
├── quickstart.md        # Phase 1 quickstart & CLI validation scenarios
├── contracts/           # Phase 1 service interface definitions
│   └── analyst-services.ts
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 tasks (to be created by /speckit-tasks)
```

### Source Code (repository root)

```text
packages/project-analyst-core/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts
│   ├── types.ts
│   ├── analyzers/
│   │   ├── unused-entity-analyzer.ts
│   │   ├── blocked-approval-analyzer.ts
│   │   ├── objective-coverage-analyzer.ts
│   │   ├── risk-assessment-analyzer.ts
│   │   └── recent-changes-analyzer.ts
│   ├── context/
│   │   ├── context-bundler.ts
│   │   └── citation-builder.ts
│   └── services/
│       ├── deterministic-analyzer.ts
│       └── project-analyst-service.ts
└── tests/
    ├── unused-entity-analyzer.test.ts
    ├── blocked-approval-analyzer.test.ts
    ├── objective-coverage-analyzer.test.ts
    ├── risk-assessment-analyzer.test.ts
    └── project-analyst-service.test.ts

packages/cli-analyst/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts
│   ├── formatters/
│   │   └── terminal-formatter.ts
│   └── commands/
│       └── analyst-command.ts
└── tests/
    └── analyst-command.test.ts
```

---

## Phase 0 & Phase 1 Outputs

- **Phase 0 Research**: [`specs/007-ai-project-analyst-v1/research.md`](./research.md) (All technical patterns and decisions resolved)
- **Phase 1 Data Model**: [`specs/007-ai-project-analyst-v1/data-model.md`](./data-model.md) (Domain types, query intents, reports, and citations)
- **Phase 1 Contracts**: [`specs/007-ai-project-analyst-v1/contracts/analyst-services.ts`](./contracts/analyst-services.ts) (Deterministic & AI analyst interfaces)
- **Phase 1 Quickstart**: [`specs/007-ai-project-analyst-v1/quickstart.md`](./quickstart.md) (CLI usage patterns and testable scenarios)
