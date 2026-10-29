# Quickstart Validation Guide: Astro Generator v1

This guide provides end-to-end instructions for generating, inspecting, and verifying a working Astro website from a SiteSpec document.

---

## Prerequisites

- Node.js >= 20.0.0
- npm / npx installed
- Repository root: `@sitespec/core` built (`npm run build`)

---

## 1. Automated Test Verification

Run the generator unit, snapshot, and golden tests:

```bash
# Run all tests in the repository
npm run test

# Run generator-specific tests
npx vitest run tests/golden/veridian-peak-build.test.ts
```

The golden test automatically:
1. Loads `examples/veridian-peak-advisory.sitespec.yaml`.
2. Validates it via `@sitespec/validator`.
3. Runs the Astro generator to emit a full Astro project in a temporary test directory.
4. Executes `npm run build` (or `npx astro build`) inside the generated project.
5. Asserts static HTML outputs exist (`index.html`, `about/index.html`, etc.) and the build succeeds with code 0.

---

## 2. Manual CLI Generation & Run Workflow

### Step 1: Generate the Astro Project

From the repository root, run the CLI command:

```bash
node ./dist/cli/sitespec.js generate examples/veridian-peak-advisory.sitespec.yaml \
  --target astro \
  --out-dir ./dist/generated-veridian-site
```

### Step 2: Inspect Emitted Project Structure

Verify the generated project layout:

```bash
ls -la ./dist/generated-veridian-site

# Expected layout:
# ├── src/
# │   ├── pages/
# │   │   ├── index.astro
# │   │   ├── about.astro
# │   │   ├── services.astro
# │   │   └── contact.astro
# │   ├── layouts/
# │   │   ├── DefaultLayout.astro
# │   │   └── LandingLayout.astro
# │   ├── components/
# │   │   ├── navigation/
# │   │   │   ├── Header.astro
# │   │   │   └── Footer.astro
# │   │   └── registry/
# │   │       ├── Hero.astro
# │   │       ├── FeatureGrid.astro
# │   │       └── ...
# │   └── styles/
# │       ├── tokens.css
# │       └── global.css
# ├── public/
# ├── astro.config.mjs
# ├── package.json
# └── tsconfig.json
```

### Step 3: Install Dependencies & Build

```bash
cd ./dist/generated-veridian-site
npm install
npm run build
```

Expected output:
```text
▶ astro build
...
[build] 4 page(s) built in XXms
[build] Complete!
```

### Step 4: Preview Generated Website

```bash
npm run preview
```

Open `http://localhost:4321` in your browser. Verify that:
- Header and footer navigation links work.
- Design tokens (colors, fonts, spacing) reflect the specification.
- Sections (Hero, Features, Testimonials, Contact) render with intentional styling.

