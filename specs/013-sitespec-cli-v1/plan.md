# Implementation Plan: SiteSpec Unified CLI v1

**Branch**: `siteSpec-cli-v1` | **Status**: Complete Plan | **Created**: 2026-11-01

## 1. Executive Summary

This plan outlines the architecture, package structure, command design, orchestration state machine, review interfaces, and phased delivery milestones for **SiteSpec CLI v1**. The CLI is the reference implementation of the complete platform workflow (`Business Discovery -> Architecture -> Content -> Design -> SiteSpec -> Generation -> Deployment`). It operates as a pure orchestration layer, orchestrating the existing monorepo engine packages (`@sitespec/business-discovery`, `@sitespec/information-architecture`, `@sitespec/content-model`, `@sitespec/design-system`, `@sitespec/sitespec-generator`, `@sitespec/core`, `@sitespec/astro-generator`, `@sitespec/wordpress-adapter`, `@sitespec/build-pipeline`, etc.) while ensuring that artefacts remain first-class, portable, and versionable, and that canonical `site.spec.yaml` remains the sole source of truth before code generation.

---

## 2. Technical Context & Engine Integration

### Existing Capabilities Reused:
- **Business Discovery**: `@sitespec/business-discovery` (`DiscoveryEngine`, `BusinessProfileExtractor`)
- **Information Architecture**: `@sitespec/information-architecture` (`IAEngine`, `PagePlanner`, `NavigationPlanner`)
- **Content Model**: `@sitespec/content-model` (`ContentModelEngine`, `ContentArchetypeRegistry`)
- **Design System**: `@sitespec/design-system` (`DesignSystemEngine`, design token presets)
- **SiteSpec Assembly & Synthesis**: `@sitespec/sitespec-generator` (`GeneratorService`, `ApprovalService`)
- **Validation Engine**: `@sitespec/core` (`validateSiteSpec`, `computeContentHash`, canonical serializer)
- **Target Code Generation**: `@sitespec/astro-generator` (`generateAstroSite`) & `@sitespec/wordpress-adapter` (`compileWordPressAdapter`)
- **Build & Packaging**: `@sitespec/build-pipeline` (`BuildOrchestrator`, `StageRunner`)
- **Deployment**: `@sitespec/deployment-adapter` & `@sitespec/cloudflare-adapter`

### New CLI Modules to Create:
1. `packages/cli`: Executable binary entry point, global option parsing, exit code handling, and sub-command routing.
2. `packages/cli-commands`: Command action handlers (`init`, `discover`, `architecture`, `content`, `design`, `synthesize`, `validate`, `generate`, `build`, `deploy`).
3. `packages/cli-orchestration`: Pipeline coordinator for `sitespec run`, managing stage transitions, progress bars/spinners, error recovery, and resume points (`--from`).
4. `packages/cli-review`: Terminal formatters and interactive approval prompts (`sitespec review`, `--review`).

---

## 3. Constitution Check

*Gates evaluated against SiteSpec Constitution v1.0.0:*

| Principle | Assessment | Compliance |
|---|---|:---:|
| **I. The Specification Is The Product** | The CLI never bypasses the specification; generation is always strictly derived from `site.spec.yaml`. | PASS |
| **II. Specification First** | All blueprint commands emit explicit, portable YAML artefacts (`business-profile.yaml`, `architecture-blueprint.yaml`, etc.) before synthesis. | PASS |
| **III. Single Source Of Truth** | The CLI uses canonical `site.spec.yaml` as the sole input to target generators. Post-generation file editing is treated as derived output. | PASS |
| **IV. Framework-Agnostic Design** | CLI commands and configuration remain agnostic of Astro or WordPress specifics, using generic `--target` flags. | PASS |
| **V. CMS-Agnostic Design** | Content model blueprints and generation flags remain decoupled from WordPress post types or CMS tables. | PASS |
| **VI. Deterministic Generation** | Generative adapters are pure compilers; AI is strictly restricted to upstream discovery/strategy prompts. | PASS |
| **VII. Human Review Before Generation** | Generative commands support `--review` and `--approve` gates; `sitespec review` provides human inspection. | PASS |
| **VIII. Replaceable Adapters** | Generators and deployment providers are invoked via standard modular adapter interfaces. | PASS |
| **IX. Versionable Specifications** | All artefacts are saved as clean, human-readable YAML/JSON with content hashing and semantic versioning. | PASS |
| **X. Regenerable Websites** | Any project can be regenerated at any time by running `sitespec generate` or `sitespec run --from generate`. | PASS |
| **XI. Separation Of Concerns** | Clear package boundaries: `cli` (entry) -> `cli-commands` (actions) -> `cli-orchestration` (pipeline) -> Core Engines. | PASS |
| **XIV. Automation With Human Oversight** | Mandatory approval flags or interactive review gates prevent silent automated production mutations. | PASS |

---

## 4. Architecture & Package Structure

```text
packages/
├── cli/                        # Binary entrypoint ('sitespec')
│   ├── bin/sitespec.ts
│   └── src/index.ts
├── cli-commands/               # Command handlers
│   ├── src/
│   │   ├── init.ts
│   │   ├── discover.ts
│   │   ├── architecture.ts
│   │   ├── content.ts
│   │   ├── design.ts
│   │   ├── synthesize.ts
│   │   ├── validate.ts
│   │   ├── generate.ts
│   │   ├── build.ts
│   │   └── deploy.ts
├── cli-orchestration/          # Pipeline coordinator for `sitespec run`
│   ├── src/
│   │   ├── pipeline-runner.ts
│   │   ├── stage-registry.ts
│   │   ├── execution-context.ts
│   │   └── recovery.ts
└── cli-review/                 # Formatters and terminal review screens
    ├── src/
    │   ├── review-manager.ts
    │   ├── renderers/
    │   │   ├── architecture-renderer.ts
    │   │   ├── content-renderer.ts
    │   │   ├── design-renderer.ts
    │   │   └── spec-renderer.ts
    │   └── prompt.ts
```

### Command Flow & Artefact Lifecycle:
```text
                     sitespec discover
                             │
                             ▼
                    business-profile.yaml
                             │
                             ▼ sitespec architecture
                 architecture-blueprint.yaml
                             │
                             ▼ sitespec content
                      content-model.yaml
                             │
                             ▼ sitespec design
                      design-system.yaml
                             │
                             ▼ sitespec synthesize
                       site.spec.yaml
                             │
                             ▼ sitespec validate
                        [VALIDATED]
                             │
                             ▼ sitespec generate --target astro
                     generated/astro/
                             │
                             ▼ sitespec build
                       dist/astro/
                             │
                             ▼ sitespec deploy
                      [Live Deployment]
```

---

## 5. Implementation Milestones

### Milestone 1: CLI Foundation & Project Scaffolding
- Establish `packages/cli`, `packages/cli-commands`, `packages/cli-orchestration`, `packages/cli-review` in monorepo.
- Configure `sitespec` executable binary, argument parsing (`commander`), `--help`, global options (`--verbose`, `--quiet`, `--json`, `--cwd`).
- Implement project configuration loader (`sitespec.config.yaml`).

### Milestone 2: Project Management (`sitespec init`)
- Implement `sitespec init <project-name> [--target <target>]`.
- Scaffolds clean project workspace with `sitespec.config.yaml` and starter layout.
- Unit and integration tests for project initialization.

### Milestone 3: Discovery & Strategy Commands (`discover`, `architecture`, `content`, `design`)
- Implement `sitespec discover --input <path>` wrapping `@sitespec/business-discovery`.
- Implement `sitespec architecture` wrapping `@sitespec/information-architecture`.
- Implement `sitespec content` wrapping `@sitespec/content-model`.
- Implement `sitespec design` wrapping `@sitespec/design-system`.
- Ensure each command accepts `--review` and `--approve` and saves standard YAML artefacts.

### Milestone 4: Canonical Synthesis & Validation (`synthesize`, `validate`)
- Implement `sitespec synthesize` orchestrating `@sitespec/sitespec-generator` across the four blueprint artefacts to emit `site.spec.yaml`.
- Implement `sitespec validate [path] [--verify-hash] [--strict-warnings]` connecting to `@sitespec/core` validator.

### Milestone 5: Target Generation, Build & Deploy (`generate`, `build`, `deploy`)
- Implement `sitespec generate --target <astro|wordpress> [--clean] [--out-dir <path>]`.
- Implement `sitespec build` orchestrating `@sitespec/build-pipeline`.
- Implement `sitespec deploy [--provider cloudflare] [--dry-run]` orchestrating deployment adapters.

### Milestone 6: Artefact Review & Terminal Inspection (`sitespec review`)
- Implement `sitespec review <artefact>` in `packages/cli-review`.
- Render sitemap trees, page hierarchies, content schema tables, design token summaries, and approval statuses.
- Support interactive approval prompts during generative commands.

### Milestone 7: End-to-End Unified Run Command (`sitespec run`)
- Implement `sitespec run --input <business.md> [--target astro] [--build] [--approve <name>] [--from <stage>]`.
- Orchestrates the complete pipeline seamlessly:
  `Discovery -> Architecture -> Content -> Design -> SiteSpec -> Validation -> Generation -> (Build)`.
- Validates end-to-end execution from raw business markdown to a functioning Astro website and WordPress plugin.

---

## 6. Testing & Quality Strategy

1. **Unit Tests**:
   - Argument parsing and option normalization.
   - Command validation for missing inputs and invalid flags.
   - Terminal renderer formatting for blueprints and specifications.
2. **Integration Tests**:
   - Discrete sequential execution: `init` -> `discover` -> `architecture` -> `content` -> `design` -> `synthesize` -> `validate` -> `generate`.
   - Verification of generated YAML schemas against `@sitespec/core` and engine schemas.
3. **End-to-End Tests**:
   - `sitespec run --input test-business.md` in temporary test sandboxes.
   - Assertion of emitted Astro project files (`index.astro`, `layout.astro`, components).
   - Assertion of zero-touch deterministic rebuilds.

---

## 7. Deliverables Generated

- **Plan**: `specs/013-sitespec-cli-v1/plan.md`
- **Research**: `specs/013-sitespec-cli-v1/research.md`
- **Data Model**: `specs/013-sitespec-cli-v1/data-model.md`
- **Contracts**: `specs/013-sitespec-cli-v1/contracts/cli-contract.md`
- **Quickstart Guide**: `specs/013-sitespec-cli-v1/quickstart.md`

