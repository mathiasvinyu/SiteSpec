# SiteSpec CLI Reference Guide

The `sitespec` CLI is the unified command-line interface and reference implementation of the SiteSpec platform workflow:
`Business Discovery -> Architecture -> Content -> Design -> SiteSpec -> Generation -> Deployment`.

## Global Options
- `--cwd <path>`: Working directory (defaults to current working directory)
- `--config <path>`: Custom configuration path for `sitespec.config.yaml`
- `--verbose`: Enable detailed debug logging
- `--quiet`: Suppress non-essential messages
- `--json`: Format command output as JSON

---

## Flagship Command: `sitespec run`
Executes the complete platform pipeline end-to-end:
```bash
sitespec run --input business.md --target astro
```
**Options**:
- `-i, --input <path>`: (Required) Input business description file (markdown or text)
- `-t, --target <astro|wordpress>`: Compilation target (default: `astro`)
- `--build`: Run the production build pipeline upon generation
- `--clean`: Clean target directory before generation
- `--from <stage>`: Resume pipeline from a specific stage (`discovery`, `architecture`, `content`, `design`, `synthesis`, `validation`, `generation`)
- `--approve [name]`: Automatically sign off on generated artefacts

---

## Granular Lifecycle Commands

### `sitespec init <project-name>`
Bootstrap a new project workspace.
```bash
sitespec init my-new-site
```

### `sitespec discover --input <path>`
Generate `business-profile.yaml` from business description.
```bash
sitespec discover --input business.md
```

### `sitespec architecture`
Generate `architecture-blueprint.yaml` from business profile.
```bash
sitespec architecture
```

### `sitespec content`
Generate `content-model.yaml` from business and architecture blueprints.
```bash
sitespec content
```

### `sitespec design`
Generate `design-system.yaml` from business, architecture, and content blueprints.
```bash
sitespec design
```

### `sitespec synthesize`
Synthesize canonical `site.spec.yaml` from all blueprint artefacts.
```bash
sitespec synthesize
```

### `sitespec validate [path]`
Validate specification against schema and referential rules.
```bash
sitespec validate site.spec.yaml
```

### `sitespec generate`
Compile target application code (Astro or WordPress).
```bash
sitespec generate --target astro
```

### `sitespec build`
Build and package the generated target site.
```bash
sitespec build
```

### `sitespec deploy`
Deploy package to cloud provider (e.g. Cloudflare).
```bash
sitespec deploy --provider cloudflare
```

### `sitespec review <artefact>`
Inspect terminal summary of an artefact (`business`, `architecture`, `content`, `design`, `spec`).
```bash
sitespec review architecture
```

