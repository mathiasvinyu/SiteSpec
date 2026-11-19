# Research: AI Specification Co-Pilot within Studio (Feature 036)

## Problem Statement
While Studio enables visual component inspection (Feature 034) and CMS synchronization (Feature 035), creating or restructuring entire pages or adding complex components (e.g., pricing tables, testimonial carousels, lead capture forms) currently requires either manual YAML editing or running the CLI refinement assistant outside the browser. An embedded conversational Copilot inside Studio allows rapid, guided evolution with human review gates.

## Key Technical Decisions & Rationale

### 1. Hybrid AI Execution Architecture (Deterministic + LLM Option)
- **Decision**: Multi-tier refinement pipeline:
  1. *Deterministic Synthesis Engine* (`@sitespec/refinement-assistant` + component pattern library): maps natural language intent (e.g. "add pricing table", "make dark mode", "add contact form") directly to valid SiteSpec AST nodes with 0 network latency and 0 hallucination.
  2. *LLM Context Provider* (optional when API keys like `GEMINI_API_KEY` or `OPENAI_API_KEY` are provided): can handle custom copy requests and nuanced layout restructuring.
- **Rationale**:
  - SiteSpec must function 100% offline and in air-gapped development environments without breaking if an API key is missing.
  - Deterministic synthesis guarantees 100% compliance with SiteSpec validation rules.

### 2. Proposal-First Human Review Gate
- **Decision**: Never apply AI suggestions directly to disk without an explicit "Accept / Apply" user interaction.
- **Rationale**:
  - Enforces SiteSpec Constitution Principle VII (*Human Review Before Generation*).
  - Generates unified text/HTML diffs that highlight exactly which lines or properties in `sitespec.yaml` will be added (green) or modified/removed (red).

### 3. Non-Destructive AST Patching
- **Decision**: Apply accepted proposals via `NodeMutator` using `yaml.parseDocument`.
- **Rationale**:
  - Avoids overwriting or wiping user-written YAML comments, custom ordering, or whitespace.

### 4. Live Preview Canvas Bridge
- **Decision**: Trigger iframe soft reload (`sitespec:studio:reload`) immediately after proposal application.
- **Rationale**:
  - Users immediately see their AI-prompted change reflected in the live preview canvas without refreshing their browser.

## Summary of Chosen Technologies
- **Runtime**: Node.js 20+, TypeScript 5+
- **Refinement Core**: `@sitespec/refinement-assistant`, `NodeMutator`
- **Diff Rendering**: Lightweight unified text diff generator with syntax highlighting
- **Testing**: Vitest for copilot response generation, proposal schema validation, and atomic patch application
