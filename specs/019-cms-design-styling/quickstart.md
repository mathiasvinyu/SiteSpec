# Quickstart & Verification: CMS Design & Admin Styling Synchronization

**Feature Branch**: `feature/019-cms-styling`  
**Target Applications**: Payload CMS 3.x, Sanity Studio, WordPress

---

## 1. Overview
When SiteSpec generates or spins up a headless monorepo or CMS app, the CMS admin interface is deterministically styled to match the canonical brand identity declared in `sitespec.yaml`.

This includes:
- **Admin CSS Custom Properties**: Injected via `src/app/(payload)/custom.scss` to style buttons (`--theme-elevation-500`, `--theme-primary`), borders, and active accents.
- **Dynamic WCAG AA Contrast**: Automatically determines text color (`#ffffff` vs `#0f172a`) based on relative luminance of the brand primary color.
- **Branded Graphics**: Generates React components `BrandLogo.tsx` and `BrandIcon.tsx` displaying the brand name, monogram, and primary color.
- **Admin Metadata**: Custom `titleSuffix` and `favicon` in `payload.config.ts`.

---

## 2. Live Verification in `my-headless-corp`

If your dev servers are running or you start them:

```bash
cd /Volumes/Sandbox/SiteSpec/my-headless-corp
pnpm dev
```

1. Navigate in your browser to:
   ```
   http://localhost:3000/admin
   ```
2. Log in with your credentials (`admin@myheadlesscorp.com` / `adminpassword123`).
3. Notice:
   - **Header & Navigation**: The custom monogram (`MH`) and brand name (`My Headless Corp`) are displayed in `BrandLogo`.
   - **Accent Buttons & Borders**: Buttons use the corporate primary color (`#1e3a8a`) with high-contrast text and hover states.
   - **Browser Tab**: Displays `Dashboard - My Headless Corp`.

---

## 3. Automated Verification via Vitest

Run the CMS styling test suite:
```bash
npx vitest run packages/adapter-framework/tests/cms-theme-compiler.test.ts
npx vitest run packages/payload-adapter/tests/app-scaffolding.test.ts
```

Run full test suite:
```bash
pnpm test
```
All 144 test files and 295 tests should pass with 100% green status.
