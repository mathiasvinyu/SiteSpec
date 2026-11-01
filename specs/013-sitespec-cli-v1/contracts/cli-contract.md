# CLI Interface Contracts: SiteSpec CLI v1

## Global CLI Conventions

- **Binary Name**: `sitespec`
- **Exit Codes**:
  - `0`: Success
  - `1`: Validation, user input, or business rule failure
  - `2`: Internal/unexpected system exception or environment error
- **Global Options**:
  - `--cwd <path>`: Set working directory (defaults to current process directory)
  - `--config <path>`: Explicit path to `sitespec.config.yaml`
  - `--verbose`: Enable detailed debug logging
  - `--quiet`: Suppress all non-error output
  - `--json`: Format command output as machine-readable JSON
  - `--non-interactive`: Disable interactive terminal prompts (fail if input required)

---

## Command Signatures

### 1. `sitespec init`
Bootstraps a new SiteSpec project directory.
- **Usage**: `sitespec init <project-name> [options]`
- **Options**:
  - `--target <astro|wordpress>`: Default generator target (default: `astro`)
- **Output**:
  - Directory `<project-name>/` containing `sitespec.config.yaml` and starter directory structure.

### 2. `sitespec discover`
Extracts business intent and produces `business-profile.yaml`.
- **Usage**: `sitespec discover [options]`
- **Options**:
  - `--input <path>`: (Required) Path to business description markdown/text file.
  - `--out <path>`: Target output path (default: `./business-profile.yaml`)
  - `--review`: Prompt for review before saving
  - `--approve [name]`: Automatically sign off on the extracted profile
- **Output**: `business-profile.yaml`

### 3. `sitespec architecture`
Generates information architecture from business profile.
- **Usage**: `sitespec architecture [options]`
- **Options**:
  - `--input <path>`: Source business profile (default: `./business-profile.yaml`)
  - `--out <path>`: Target output path (default: `./architecture-blueprint.yaml`)
  - `--review`: Prompt for review before saving
  - `--approve [name]`: Approve architecture blueprint
- **Output**: `architecture-blueprint.yaml`

### 4. `sitespec content`
Generates content model blueprint.
- **Usage**: `sitespec content [options]`
- **Options**:
  - `--business <path>`: Source business profile (default: `./business-profile.yaml`)
  - `--architecture <path>`: Source architecture blueprint (default: `./architecture-blueprint.yaml`)
  - `--out <path>`: Target output path (default: `./content-model.yaml`)
  - `--review`: Prompt for review before saving
  - `--approve [name]`: Approve content model
- **Output**: `content-model.yaml`

### 5. `sitespec design`
Generates design system blueprint.
- **Usage**: `sitespec design [options]`
- **Options**:
  - `--business <path>`: Source business profile (default: `./business-profile.yaml`)
  - `--architecture <path>`: Source architecture blueprint (default: `./architecture-blueprint.yaml`)
  - `--content <path>`: Source content model (default: `./content-model.yaml`)
  - `--out <path>`: Target output path (default: `./design-system.yaml`)
  - `--review`: Prompt for review before saving
  - `--approve [name]`: Approve design system
- **Output**: `design-system.yaml`

### 6. `sitespec synthesize`
Synthesizes all blueprint artefacts into the canonical `site.spec.yaml`.
- **Usage**: `sitespec synthesize [options]`
- **Options**:
  - `--dir <path>`: Input directory containing all 4 blueprints (default: `./`)
  - `--out <path>`: Output specification file (default: `./site.spec.yaml`)
  - `--approve [name]`: Sign off on the synthesized specification
- **Output**: `site.spec.yaml`

### 7. `sitespec validate`
Validates a SiteSpec or blueprint against schemas and referential rules.
- **Usage**: `sitespec validate [path] [options]`
- **Arguments**:
  - `path`: Target file to validate (default: `./site.spec.yaml`)
- **Options**:
  - `--verify-hash`: Ensure content hash matches specification content
  - `--strict-warnings`: Treat warnings as fatal errors
- **Output**: Detailed diagnostic report and exit code 0 or 1.

### 8. `sitespec generate`
Compiles an approved `site.spec.yaml` into target framework source code.
- **Usage**: `sitespec generate [options]`
- **Options**:
  - `--spec <path>`: Path to canonical spec (default: `./site.spec.yaml`)
  - `--target <astro|wordpress>`: Compilation target (default from config or `astro`)
  - `--out-dir <path>`: Target output directory (default: `./generated/<target>`)
  - `--clean`: Clean output directory before emission
- **Output**: Emitted source code directory and generation manifest.

### 9. `sitespec build`
Builds and verifies the generated target application.
- **Usage**: `sitespec build [options]`
- **Options**:
  - `--target <astro|wordpress>`: Target to build (default: `astro`)
  - `--dir <path>`: Generated project directory (default: `./generated/<target>`)
- **Output**: Production build artefacts in `./dist/<target>`.

### 10. `sitespec deploy`
Deploys built package using configured deployment adapter.
- **Usage**: `sitespec deploy [options]`
- **Options**:
  - `--provider <cloudflare>`: Deployment provider (default: `cloudflare`)
  - `--dir <path>`: Built package directory (default: `./dist/astro`)
  - `--dry-run`: Validate credentials and manifest without uploading
- **Output**: Deployment status and URL.

### 11. `sitespec run`
Executes complete end-to-end orchestration pipeline from business intent to code.
- **Usage**: `sitespec run [options]`
- **Options**:
  - `--input <path>`: (Required) Business description input file
  - `--target <astro|wordpress>`: Generation target (default: `astro`)
  - `--build`: Also execute `build` stage upon successful generation
  - `--approve [name]`: Auto-approve each intermediate blueprint
  - `--from <stage>`: Resume pipeline from a specific stage (`discover`, `architecture`, `content`, `design`, `synthesize`, `validate`, `generate`)
- **Output**: All intermediate YAML artefacts, canonical `site.spec.yaml`, and generated code bundle.

### 12. `sitespec review`
Renders an inspection view for an artefact.
- **Usage**: `sitespec review <artefact>`
- **Arguments**:
  - `artefact`: One of `business-profile`, `architecture`, `content`, `design`, `spec`
- **Options**:
  - `--file <path>`: Custom file path to review
- **Output**: Terminal formatted tables, trees, and summary metrics.

