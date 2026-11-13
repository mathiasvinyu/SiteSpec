# Research: Unified Headless Monorepo Architecture

**Feature**: `018-unified-headless-monorepo`  
**Date**: 2026-11-13  
**Status**: Completed

---

## 1. Monorepo Workspace Conventions

To provide an intuitive, modern developer experience, the generated monorepo should follow standard workspace patterns:

```text
<project-root>/
├── sitespec.yaml               # Canonical Source of Truth
├── package.json                # Root package & concurrent scripts
├── pnpm-workspace.yaml         # PNPM workspace definition
├── .gitignore                  # Unified ignore list
├── README.md                   # Quickstart documentation
└── apps/
    ├── web/                    # Astro Frontend (Port 4321)
    │   ├── .env                # PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000
    │   ├── package.json        # name: "web"
    │   └── src/
    └── cms/                    # Payload CMS Backend (Port 3000)
        ├── .env                # DATABASE_URI=file:./payload.db
        ├── package.json        # name: "cms"
        └── src/
```

### Key Technical Findings:

1. **Root `package.json` Scripts**:
   Using `pnpm --filter` allows unified top-level execution without requiring heavy third-party monorepo tools (Turborepo/Nx):
   ```json
   {
     "name": "my-headless-site",
     "private": true,
     "scripts": {
       "dev": "pnpm --parallel --filter ./apps/* dev",
       "dev:web": "pnpm --filter web dev",
       "dev:cms": "pnpm --filter cms dev",
       "build": "pnpm --recursive build",
       "start": "pnpm --parallel --filter ./apps/* start"
     }
   }
   ```

2. **Cross-App Port Alignment**:
   - Astro default dev port: `4321`.
   - Next.js / Payload default dev port: `3000`.
   - No port clash occurs by default.
   - The orchestrator writes `apps/web/.env` with `PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000`.
   - The orchestrator writes `apps/cms/.env` with `FRONTEND_URL=http://localhost:4321` and `DATABASE_URI=file:./payload.db`.

3. **Orchestrator Location**:
   - Belongs in `src/cli/spin-orchestrator.ts` inside `@sitespec/core`.
   - Can be invoked from the CLI command `sitespec spin <directory>`.
   - Invokes `@sitespec/astro-generator` and `@sitespec/payload-adapter` sequentially and synchronously to assemble the complete tree.

---

## 2. Decision Log

- **Decision 1: Native PNPM Workspaces**: Keep root workspace configuration lightweight (`pnpm-workspace.yaml`) with zero external monorepo dependencies.
- **Decision 2: Automatic `.env` Instantiation**: Do not leave developers with only `.env.example`. The orchestrator writes ready-to-run `.env` files in both `apps/web` and `apps/cms` so `pnpm dev` immediately works on first clone.
- **Decision 3: Keep Flat Emission for `--cms none`**: When `--cms none` is selected, the output remains a flat Astro project directly inside `outDir` without `apps/` subdirectories.
