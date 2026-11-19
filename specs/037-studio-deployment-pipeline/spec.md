# Feature Specification: Automated Deployment & Edge Production Pipeline within Studio

**Feature Branch**: `037-studio-deployment-pipeline`

**Created**: 2026-11-19

**Status**: Draft

**Input**: User description: "Feature 037: Automated Deployment & Edge Production Pipeline. A dedicated 'Publish & Deploy' dashboard in SiteSpec Studio with pre-flight WCAG AA / contrast audits, build validation, git commit tracking, and one-click edge deployment targets (Cloudflare Pages, Vercel, Netlify) with live deployment status and rollbacks."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pre-Flight Quality & Accessibility Release Gating (Priority: P1)

As a site author or release manager preparing to deploy a website, I want SiteSpec Studio to perform an automated pre-flight audit—checking WCAG AA color contrast, SEO meta completeness, and Astro/Next.js production build viability—so that broken, inaccessible, or incomplete builds are prevented from deploying to edge production environments.

**Why this priority**: Enforces quality budgets and constitution governance rules before releasing to the public. Catches contrast violations and missing SEO metadata before customers or clients encounter them.

**Independent Test**: Can be tested independently by clicking "Run Pre-Flight Audit" in the Studio Deploy tab, verifying that tests execute against `sitespec.yaml` (contrast, required metadata, clean compile check), and confirming that pre-flight results display pass/fail status with actionable guidance.

**Acceptance Scenarios**:

1. **Given** a valid `sitespec.yaml`, **When** the user clicks "Run Pre-Flight Audit" in Studio, **Then** the system audits WCAG AA color contrast, canonical URLs, and schema integrity, returning a passing score indicator.
2. **Given** a design token with insufficient contrast (e.g. #777 on #888), **When** pre-flight auditing runs, **Then** Studio flags the contrast failure as a deployment blocker, displays the offending color values, and disables the "Deploy to Production" button until resolved.

---

### User Story 2 - One-Click Edge Deployment Configuration & Execution (Priority: P2)

As a DevOps engineer or project creator, I want to select a target cloud hosting platform (Cloudflare Pages, Vercel, or Netlify), configure build parameters, and click "Deploy to Edge" from Studio to generate production adapter configurations and trigger the release pipeline.

**Why this priority**: Removes the complexity of manually writing `wrangler.toml`, `vercel.json`, or `netlify.toml` files and running separate CLI tools outside Studio.

**Independent Test**: Can be tested by selecting an edge provider (e.g. Cloudflare Pages or Vercel), clicking "Deploy Now", and observing Studio generate the deployment configuration, initiate the production build adapter, and display the live deployment status with target URL.

**Acceptance Scenarios**:

1. **Given** a passed pre-flight audit, **When** the user selects "Cloudflare Pages" and clicks "Deploy", **Then** Studio generates `wrangler.toml`, `_headers`, and `_redirects` via `@sitespec/cloudflare-adapter` and executes the build script.
2. **Given** a deployment process initiated, **When** the build and deployment run, **Then** Studio streams live build logs to a dedicated Deploy Log terminal and updates deployment status from `building` to `live`.

---

### User Story 3 - Deployment History & Environment Status Overview (Priority: P3)

As a team lead managing multiple environments, I want to see a history of previous deployments (timestamp, git commit hash, edge provider, status, production URL) and have the ability to inspect past release builds.

**Why this priority**: Provides traceability and auditability for deployed sites across team iterations.

**Independent Test**: Can be tested by completing a deployment, verifying that the deployment entry is logged in the "Recent Releases" table with status, commit hash, and timestamp, and confirming the production URL links work.

**Acceptance Scenarios**:

1. **Given** a completed deployment, **When** the Deploy dashboard is refreshed, **Then** the deployment appears in the Deployment History list with a green "Live" badge, timestamp, and clickable live URL.
2. **Given** a failed deployment, **When** reviewing history, **Then** the entry shows a red "Failed" badge with an expandable log snippet explaining the failure.

---

### Edge Cases

- **Missing Provider Credentials / CLI**: When deploying via API or CLI (e.g. `wrangler` or `vercel`) and credentials are not present in the environment, Studio offers to run in "Export Bundle Mode", generating all production artifacts ready for manual drag-and-drop or git-push CI/CD without crashing.
- **Dirty Git Working Tree**: If the workspace contains uncommitted changes, Studio warns the user and provides an option to create an auto-commit or proceed with an uncommitted tag.
- **Network / Edge Timeouts**: If the edge provider API fails to respond within timeout limits, Studio marks the job as `failed` with clear error diagnostics and retry options.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Studio UI MUST include a dedicated **Publish & Deploy** tab/dashboard.
- **FR-002**: Studio backend MUST provide an endpoint `POST /api/studio/deploy/preflight` that executes WCAG AA contrast validation, SEO checks, and compilation health checks.
- **FR-003**: Studio backend MUST provide an endpoint `POST /api/studio/deploy/trigger` to execute provider adapter generation (Cloudflare, Vercel, Netlify) and initiate production export.
- **FR-004**: Studio backend MUST provide an endpoint `GET /api/studio/deploy/history` returning past deployments and status.
- **FR-005**: Pre-flight violations that fail WCAG AA contrast or schema validation MUST disable production release buttons.
- **FR-006**: The system MUST stream or buffer build and deployment terminal logs for display in the Studio Deploy Log console.

### Key Entities *(include if feature involves data)*

- **Preflight Audit Result**: A verification record containing contrast scores, SEO validation status, schema check results, and pass/fail gate determination.
- **Deployment Record**: An entry tracking `deploymentId`, `provider` (`cloudflare` | `vercel` | `netlify` | `static-export`), `status` (`pending` | `building` | `live` | `failed`), `productionUrl`, `gitCommit`, `timestamp`, and `buildLogs`.
- **Provider Target Config**: Options specifying edge provider, custom domain, branch, and environment variables.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Pre-flight audit evaluates all pages, tokens, and contrast ratios in $< 300\text{ ms}$.
- **SC-002**: Production deployment bundle with edge headers and redirects generated in $< 1.5\text{ s}$.
- **SC-003**: 100% of contrast failures correctly gate and block production deployment.
- **SC-004**: Deployment history persists across Studio server restarts in `.sitespec/deployments.json`.

## Assumptions

- Target deployment targets are supported by existing adapter packages (`@sitespec/cloudflare-adapter`, `@sitespec/vercel-adapter`, `@sitespec/netlify-adapter`).
- Local deployments can output to `dist/`, `studio-site/`, or provider build directories.
