# SiteSpec Beta v1 Testing & Onboarding Guide

Welcome to the **SiteSpec Beta v1** testing cycle! SiteSpec is a framework-agnostic, CMS-agnostic platform that translates high-level website specifications into production-grade frontends (Astro) and headless CMS architectures (Payload CMS).

---

## 1. Prerequisites & Working Directory

> [!IMPORTANT]
> **Working Directory**: Unless explicitly stated otherwise, **all commands in this guide must be run from the repository root directory**:
> ```bash
> cd path/to/SiteSpec   # your local clone root
> ```

- **Node.js**: `v20.0.0` or higher (`node -v`)
- **Package Manager**: `pnpm` (recommended, `pnpm -v`) or standard `npm`
- **Install**: no build step is needed; all commands run from source via `tsx`.
  ```bash
  pnpm install
  ```
  If pnpm 10+ reports ignored build scripts for esbuild, the repo's `pnpm-workspace.yaml` already approves it (`allowBuilds`).

---

## 2. Testing Pathways

You can test SiteSpec across three distinct pathways depending on your focus:

---

### Pathway A: Visual Discovery & Studio Wizard (No Code)
*Best for*: Testing the guided questionnaire UI and interactive specification builder.

1. **Working directory**: Repository root (your local clone)
2. **Launch the Studio server**:
   ```bash
   # Option 1 (via npm/pnpm script from root):
   pnpm studio --port 3456

   # Option 2 (direct node invocation from root):
   pnpm sitespec studio --port 3456
   ```
3. **Open in browser**:
   Navigate to [`http://localhost:3456`](http://localhost:3456).
4. **Step-by-step discovery walkthrough**:
   - Enter your company name and tagline (e.g., *"Apex Advisory"*, *"Transforming Energy Systems"*).
   - Select an **Industry Archetype** (e.g., *Professional Services*, *Digital & SaaS*, *Local Business*).
   - Select a **Color Theme** & **Typography mood**.
   - Check desired interactive modules (*Project Cost Estimator*, *Instant Search*, *Client Portal*).
   - Click **"Build Website"**.
5. **Verify output**:
   Studio compiles the specification and emits the full Astro project into `./dist` (or `--out <dir>`), including `sitespec.yaml` and responsive `.astro` components.

---

### Pathway B: Direct Project Scaffolding (`create-sitespec`)
*Best for*: Testing CLI scaffolding and immediate static website compilation.

1. **Working directory**: Repository root (your local clone)
2. **Execute scaffolder**:

   **Interactive mode** (prompts for project name and archetype):
   ```bash
   pnpm create my-beta-site
   # or: node ./packages/create-sitespec/bin/create-sitespec.js my-beta-site
   ```

   **Non-interactive one-liner** (instant scaffolding with defaults):
   ```bash
   pnpm create my-saas-platform --template saas -y
   # or: node ./packages/create-sitespec/bin/create-sitespec.js my-saas-platform --template saas -y
   ```

3. **Navigate to the created project and launch**:
   ```bash
   cd my-saas-platform
   pnpm install
   pnpm dev
   ```
4. **View your site**:
   Open [`http://localhost:4321`](http://localhost:4321). Verify navigation, responsive layouts, design tokens, and hydrated mock data.

---

### Pathway C: Unified Headless Monorepo (`sitespec spin`)
*Best for*: Testing dual-app full-stack architecture (Astro frontend + Payload CMS admin backend).

1. **Working directory**: Repository root (your local clone)
2. **Spin the monorepo**:
   ```bash
   # From repository root:
   pnpm sitespec spin my-headless-corp --archetype professional-services --cms payload
   ```

3. **Inspect the generated monorepo structure**:
   ```text
   my-headless-corp/
   ├── sitespec.yaml              # The single canonical specification
   ├── pnpm-workspace.yaml        # Monorepo configuration
   ├── package.json               # Concurrent workspace scripts (dev, dev:web, dev:cms)
   └── apps/
       ├── web/                   # Astro frontend pre-configured with CMS client
       └── cms/                   # Payload CMS backend (collections generated from spec)
   ```

4. **Navigate to project directory and start both servers**:
   ```bash
   cd my-headless-corp
   pnpm install
   pnpm dev
   ```
5. **Verify live endpoints**:
   - **Frontend (Astro)**: [`http://localhost:4321`](http://localhost:4321)
   - **Headless CMS Admin (Payload)**: [`http://localhost:3000/admin`](http://localhost:3000/admin)

---

## 3. Pre-Packaged Sample Specifications

These are complete sample sites for fictional businesses. They show what a finished spec looks like. For a real project, start from the blank research-first starter instead: `pnpm sitespec init --name "Your Client"` (see `docs/research-to-spec.md`).

**All sample commands below are run from repository root (your local clone)**:

| Sector | Example File Path | Description |
| :--- | :--- | :--- |
| **Professional Services** | `src/templates/professional-services.sitespec.yaml` | Industrial Net-Zero consultancy (7 routes, case studies, lead capture). |
| **Digital Products** | `src/templates/saas.sitespec.yaml` | Cloud observability platform (3-tier pricing, SOC2 compliance). |
| **Local Business** | `src/templates/local-business.sitespec.yaml` | Veterinary hospital (patient onboarding, services index). |
| **Complex Enterprise** | `src/templates/enterprise.sitespec.yaml` | Global logistics & supply chain (13 routes, multi-tier navigation). |

### 1. Validate a spec (3-stage validation gate: syntactic, referential, contrast):
```bash
pnpm sitespec validate src/templates/professional-services.sitespec.yaml --verify-hash
```

### 2. Preview a spec design system without compiling:
```bash
pnpm sitespec preview src/templates/professional-services.sitespec.yaml --port 4173
```
Open [`http://localhost:4173`](http://localhost:4173) to preview typography, color tokens, and route trees.

### 3. Compile a spec directly into clean Astro code:
```bash
pnpm sitespec generate src/templates/professional-services.sitespec.yaml --out ./tmp/my-compiled-site --clean
```

---

## 4. Where to Provide Feedback

Please log test feedback, issues, or suggestions using the template in [BETA-FEEDBACK-TEMPLATE.md](./BETA-FEEDBACK-TEMPLATE.md). Key feedback areas:
1. **Schema & Configuration**: Was anything missing for your website's use-case?
2. **Generated Frontend Quality**: Code readability, CSS tokens, responsive layout behavior.
3. **Studio Experience**: Was the visual discovery intuitive and fast?
4. **Monorepo / CMS Experience**: Ease of local dev setup and CMS schema synchronization.
