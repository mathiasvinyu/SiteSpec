# SiteSpec Beta v1 Testing & Onboarding Guide

Welcome to the **SiteSpec Beta v1** testing cycle! SiteSpec is a specification-first, framework-agnostic website platform built around one workflow: **Brief → Research → Structure → Design → Build → Review & approve → Publish**, where `sitespec.yaml` is the single source of truth and Astro (+ optional Payload CMS) is compiled output.

---

## 1. Prerequisites & Setup

> [!IMPORTANT]
> Run the workspace setup commands from the repository root (`cd path/to/SiteSpec`).

- **Node.js**: `v20.0.0` or higher (`node -v`)
- **Package Manager**: `pnpm` (`pnpm -v`)
- **Install**:
  ```bash
  pnpm install
  ```

### Development loop vs. Standalone built CLI
- **Day-to-day dev (no build needed)**: `pnpm studio` and `pnpm sitespec ...` run directly from TypeScript source via `tsx`.
- **Standalone CLI build**: run `pnpm build` once to compile `dist/cli/sitespec.js` and `dist/index.js`, then run `node dist/cli/sitespec.js ...` from **any directory** without `tsx`:
  ```bash
  pnpm build
  node dist/cli/sitespec.js --help
  ```

---

## 2. Testing Pathways

Choose the pathway that matches what you want to evaluate.

---

### Pathway A: Guided Project in SiteSpec Studio *(Recommended)*
*Best for*: Walking a real project from blank research-first starter to an approved, generated Astro site without hand-editing YAML.

1. **Launch Studio** against a new empty folder (or an existing project folder):
   ```bash
   mkdir -p /tmp/my-sitespec-project
   pnpm studio --port 3456 --dir /tmp/my-sitespec-project
   # Or using the built standalone CLI:
   node dist/cli/sitespec.js studio --port 3456 --dir /tmp/my-sitespec-project
   ```
2. **Open [`http://localhost:3456`](http://localhost:3456)**.
3. **Walk the 7 stages in the Project tab**:
   - **Start**: Name your project and click **Create project** to scaffold from the research-first starter.
   - **Brief & Research**: Follow the **Next step** card at the top. On the **Research** stage, you can optionally paste interview notes/transcripts and supply your own Anthropic API key (kept in memory only, never written to disk) to propose quote-verified findings.
   - **Structure**: Ensure every page names its audience, goals, and supporting research findings.
   - **Design**: Edit brand colours, fonts, and corner radius directly in the **Design tokens** card (WCAG contrast ratio updates live, and `textOnBrand` stays readable automatically).
   - **Build & Live Preview**:
     - Click **Start live preview** in the header to embed the real Astro preview inline, and click any section on the page to edit its text (including list items like features, FAQs, and pricing tiers).
     - Or use the **Pages & sections** outline in the **Build** stage to edit, reorder (`↑`/`↓`), or remove sections directly.
   - **Review & approve**: Once all checks pass and zero `TODO:` placeholders remain, enter a name/role and click **Record sign-off**. (Any later edit prompts before withdrawing approval.)
   - **Publish**: Click **Generate approved site** (or **Build a draft preview** before sign-off). You can also switch to **Release & Edge Config** to run the full pre-flight audit and package a local Astro release bundle + `wrangler.toml` / `vercel.json` / `netlify.toml`.

---

### Pathway B: Research-First CLI Workflow (`sitespec init` → `dev` → `generate`)
*Best for*: Spec-in-Git workflows and terminal-first teams.

1. **Initialize a research-first project** in a clean folder:
   ```bash
   pnpm sitespec init --name "Northwind Advisory" --out /tmp/northwind
   ```
2. **Validate & inspect**:
   ```bash
   pnpm sitespec validate /tmp/northwind/sitespec.yaml --verify-hash
   ```
3. **Run the live preview** (rebuilds the real Astro site automatically on every save):
   ```bash
   pnpm sitespec dev /tmp/northwind/sitespec.yaml --port 4400
   ```
4. **Generation gate**:
   - Unapproved drafts with `TODO:` placeholders are refused by default:
     ```bash
     pnpm sitespec generate /tmp/northwind/sitespec.yaml --out /tmp/northwind/site --draft
     ```
   - Once approved and hash-verified (or using the included approved reference fixture), production generation runs without `--draft`:
     ```bash
     pnpm sitespec generate fixtures/reference-project/sitespec.yaml --out /tmp/reference-site --clean
     ```

---

### Pathway C: Instant Project Scaffolding (`create-sitespec`)
*Best for*: Testing the standalone scaffolder against industry archetypes.

1. **Build `create-sitespec`** (if not already built):
   ```bash
   pnpm --dir packages/create-sitespec build
   ```
2. **Scaffold a site** into a fresh folder:
   ```bash
   # Non-interactive one-liner:
   pnpm run create my-saas-platform -- --template saas -y
   # Or invoke the binary directly from any directory:
   node ./packages/create-sitespec/bin/create-sitespec.js my-saas-platform --template saas -y
   ```
3. **Run the generated Astro site**:
   ```bash
   cd my-saas-platform
   pnpm install
   pnpm dev
   ```
   Open [`http://localhost:4321`](http://localhost:4321).

---

### Pathway D: Unified Headless Monorepo (`sitespec spin`)
*Best for*: Testing dual-app full-stack generation (Astro frontend + Payload CMS backend).

1. **Spin the monorepo**:
   ```bash
   pnpm sitespec spin my-headless-corp --archetype professional-services --cms payload
   ```
2. **Start both apps** (`apps/web` Astro on `:4321` and `apps/cms` Payload on `:3000/admin`):
   ```bash
   cd demo-sites/my-headless-corp
   pnpm install
   pnpm dev
   ```

---

## 3. Reference Fixture & Sample Specifications

The tracked, approved, hash-verified reference project lives at `fixtures/reference-project/sitespec.yaml` (see `docs/research-to-spec.md` for the full walkthrough).

| Spec | File Path | Notes |
| :--- | :--- | :--- |
| **Approved Reference Project** | `fixtures/reference-project/sitespec.yaml` | Complete research, traceability, URL migration, and sign-off (passes generation gate without `--draft`). |
| **Research-First Blank Starter** | `src/templates/research-first.sitespec.yaml` | Default starter for `sitespec init` and Studio **Create project**. |
| **Professional Services Sample** | `src/templates/professional-services.sitespec.yaml` | Industrial Net-Zero consultancy (7 routes, case studies, lead capture). |
| **Digital / SaaS Sample** | `src/templates/saas.sitespec.yaml` | Cloud observability platform (pricing, security, features). |
| **Local Business Sample** | `src/templates/local-business.sitespec.yaml` | Veterinary hospital (services, patient onboarding). |
| **Complex Enterprise Sample** | `src/templates/enterprise.sitespec.yaml` | Global logistics (13 nested routes, multi-tier navigation). |

### Verification Commands (from repo root)
```bash
pnpm validate:example   # Validates fixtures/reference-project/sitespec.yaml with --verify-hash
pnpm typecheck          # Full TypeScript check across src/ and all live packages/*
pnpm build              # Builds standalone dist/cli/sitespec.js and dist/index.js
pnpm test               # Runs the Vitest suite (including standalone CLI smoke tests)
pnpm test:browser       # Runs real-browser Playwright Studio E2E tests in Chromium
```

---

## 4. Providing Feedback

Log test feedback, bugs, or suggestions using [BETA-FEEDBACK-TEMPLATE.md](./BETA-FEEDBACK-TEMPLATE.md). Key areas we want signal on:
1. **Research → Spec → Approval Flow**: Was the 7-stage Project screen clear and helpful?
2. **Studio Authoring & Click-to-Edit**: Editing copy/list items, reordering sections, and adjusting design tokens without touching YAML.
3. **Generated Site Quality**: Astro output cleanliness, CSS tokens, accessibility, and responsive layout.
4. **Standalone CLI & Scaffolding**: Smoothness of `sitespec` and `create-sitespec` outside the repo.
