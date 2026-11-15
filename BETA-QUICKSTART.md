# SiteSpec Beta v1 Testing & Onboarding Guide

Welcome to the **SiteSpec Beta v1** testing cycle! SiteSpec is a framework-agnostic, CMS-agnostic platform that translates high-level website specifications into production-grade frontends (Astro) and headless CMS architectures (Payload CMS).

---

## 1. Quick Requirements

- **Node.js**: `v20.0.0` or higher
- **Package Manager**: `pnpm` (preferred) or `npm` / `npx`

---

## 2. Testing Pathways

You can test SiteSpec in three different ways depending on your focus:

### Pathway A: Visual Discovery & Studio Wizard (No Code)
If you want to create a site through an interactive guided UI:

1. Launch SiteSpec Studio:
   ```bash
   pnpm sitespec studio --port 3456
   ```
2. Open your browser at `http://localhost:3456`.
3. Answer discovery prompts:
   - Select your industry archetype (e.g. *Professional Services*, *SaaS*, *Healthcare*).
   - Choose your typography and color theme.
   - Toggle interactive components (Cost Estimator Wizard, Instant Search, Client Portal).
4. Click **"Build Website"** to export the validated `sitespec.yaml` and compiled Astro project into `./dist`.

---

### Pathway B: Direct Project Scaffolding (`create-sitespec`)
To test creating a production-ready website from scratch:

```bash
# Interactive mode
node packages/create-sitespec/bin/create-sitespec.js my-beta-site

# Non-interactive quickstart (SaaS archetype)
node packages/create-sitespec/bin/create-sitespec.js my-saas-platform --template saas -y
```

Then run your generated site:
```bash
cd my-saas-platform
pnpm install
pnpm dev
```

---

### Pathway C: Unified Headless Monorepo (`sitespec spin`)
To test our dual-app monorepo generation (Astro frontend + Payload Headless CMS backend):

```bash
node ./dist/cli/sitespec.js spin my-headless-corp --archetype professional-services --cms payload
```

This creates:
```
my-headless-corp/
├── sitespec.yaml              # The single canonical specification
├── pnpm-workspace.yaml        # Monorepo configuration
├── apps/
│   ├── web/                   # Astro frontend pre-wired to CMS
│   └── cms/                   # Payload CMS admin & schema
```

Launch both applications concurrently:
```bash
cd my-headless-corp
pnpm install
pnpm dev
```
- Astro Frontend: `http://localhost:4321`
- Payload CMS Admin: `http://localhost:3000/admin`

---

## 3. Pre-Packaged Starter Specifications

To inspect and test generation on pre-built enterprise specs without creating your own:

| Sector | Example File | Description |
| :--- | :--- | :--- |
| **Professional Services** | `examples/veridian-peak-advisory.sitespec.yaml` | Industrial Net-Zero engineering consultancy (7 routes, case studies, lead capture). |
| **Digital Products** | `examples/validation-matrix/saas-cloudpulse.sitespec.yaml` | Cloud observability platform (3-tier pricing, SOC2 compliance). |
| **Local Business** | `examples/validation-matrix/vet-paws-care.sitespec.yaml` | Veterinary hospital (patient onboarding, services index). |
| **Complex Enterprise** | `examples/validation-matrix/enterprise-omnicorp.sitespec.yaml` | Global logistics & supply chain (13 routes, multi-tier navigation). |

### Validating a spec:
```bash
node ./dist/cli/sitespec.js validate examples/veridian-peak-advisory.sitespec.yaml --verify-hash
```

### Compiling a spec to Astro code:
```bash
node ./dist/cli/sitespec.js generate examples/veridian-peak-advisory.sitespec.yaml --out ./tmp/my-compiled-site --clean
```

---

## 4. Where to Provide Feedback

Please log test feedback, issues, or suggestions using the template in [BETA-FEEDBACK-TEMPLATE.md](./BETA-FEEDBACK-TEMPLATE.md). Key feedback areas:
1. **Schema & Configuration**: Was anything missing for your website's use-case?
2. **Generated Frontend Quality**: Code readability, CSS tokens, responsive layout behavior.
3. **Studio Experience**: Was the visual discovery intuitive and fast?
4. **Monorepo / CMS Experience**: Ease of local dev setup and CMS schema synchronization.
