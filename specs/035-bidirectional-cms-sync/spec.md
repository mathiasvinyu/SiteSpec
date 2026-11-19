# Feature Specification: Bidirectional Headless CMS Sync & Drift Detection

**Feature Branch**: `035-bidirectional-cms-sync`

**Created**: 2026-11-19

**Status**: Draft

**Input**: User description: "Create specs for Feature 035: Bidirectional Headless CMS Sync & Drift Detection. Keep sitespec.yaml and headless CMS instances (Payload v3 / WordPress ACF) in sync. Detect when content authors add/modify fields in the CMS vs when developers modify canonical spec, provide webhook/schema change listener in Studio, visual drift detector with three-way diff inspection, and one-click accept & re-synthesize spec."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Headless CMS Drift Detection & Audit (Priority: P1)

As a developer or content architect, I want SiteSpec Studio to automatically detect differences (drift) between the collections defined in `sitespec.yaml` and the live schema/collections inside an active headless CMS (such as Payload CMS v3 or WordPress ACF), so that I am immediately aware when content editors or developers have modified data models out-of-band.

**Why this priority**: Without drift detection, content schemas in headless CMS and specifications diverge silently, leading to broken builds, missing fields in frontend components, and loss of specification truth.

**Independent Test**: Can be tested independently by changing a collection schema or adding a new field in Payload CMS, clicking "Check CMS Drift" in Studio, and verifying that Studio lists the drifted collection, newly added fields, and changed field types in a clear comparison table.

**Acceptance Scenarios**:

1. **Given** an active project running Payload CMS and a corresponding `sitespec.yaml`, **When** the developer opens the CMS Sync tab or clicks "Check CMS Drift", **Then** the system queries the live CMS schema endpoint and compares it against `sitespec.yaml` content models.
2. **Given** schema parity between CMS and spec, **When** drift detection runs, **Then** Studio displays a green badge: `In Sync: 0 drifted fields`.
3. **Given** a new field or modified field type in CMS that is absent from `sitespec.yaml`, **When** drift detection runs, **Then** Studio flags the entity with an amber warning badge (`Drift Detected: 2 fields out of sync`) and highlights the differences.

---

### User Story 2 - One-Click Spec Reconciliation & Re-synthesis (Priority: P2)

As a project owner, when schema drift is detected from the CMS, I want to review a three-way structural diff in Studio and click "Accept & Re-synthesize Spec" to safely update `sitespec.yaml` with the new CMS fields while preserving existing business logic, validation rules, and formatting.

**Why this priority**: Eliminates manual, error-prone manual copy-pasting of schema definitions between CMS config files and YAML specifications.

**Independent Test**: Can be tested by generating a drifted field in CMS, clicking "Accept & Re-synthesize" in Studio, confirming the reconciliation dialog, and verifying that `sitespec.yaml` is updated on disk with the new field while the drift badge returns to "In Sync".

**Acceptance Scenarios**:

1. **Given** detected drift with new fields in the CMS, **When** the user clicks "Review & Accept Changes", **Then** a diff viewer displays the proposed additions to `sitespec.yaml`.
2. **Given** the user confirms "Accept & Re-synthesize", **Then** Studio writes the merged collection models back into `sitespec.yaml` and regenerates the schema hash.
3. **Given** the spec update completes, **Then** a success toast confirms the sync and the UI updates to show 100% synchronization.

---

### User Story 3 - Real-Time Webhook / Polling Sync Daemon (Priority: P3)

As a content author working in Payload CMS admin, I want changes made in the CMS to notify SiteSpec Studio in real time via an HTTP sync webhook (`/api/cms/sync`) so that Studio updates its status indicator and live preview without requiring manual refresh.

**Why this priority**: Provides a seamless live authoring feedback loop between the CMS editor and the Studio canvas preview.

**Independent Test**: Can be tested by sending a POST request to `/api/cms/sync` simulating a CMS hook event, and verifying that Studio updates its sync timestamp and signals the preview canvas to reload.

**Acceptance Scenarios**:

1. **Given** a running Studio server, **When** the CMS sends a POST event to `/api/cms/sync` with entity metadata, **Then** Studio receives the payload, logs the sync event in the activity feed, and marks the drift status for background re-evaluation.
2. **Given** an active live preview in Studio, **When** a content update hook is received, **Then** Studio broadcasts a soft reload to the preview iframe.

---

### Edge Cases

- **CMS Unreachable or Stopped**: When the CMS dev server is stopped, Studio displays `CMS Offline: Unable to verify schema parity` without blocking other Studio features.
- **Breaking Type Conflicts**: If a field exists as a `string` in `sitespec.yaml` but was changed to an `array` in CMS, Studio highlights it with a red "Breaking Type Conflict" warning and prevents automated one-click overwrite without explicit confirmation.
- **Unknown CMS Providers**: If a project does not declare a supported headless CMS adapter, the CMS Sync tab clearly indicates that no CMS adapter is configured for the active project.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Studio MUST provide an introspection service that inspects live CMS schemas (Payload CMS v3 collections or WordPress REST/GraphQL endpoints).
- **FR-002**: Studio MUST provide a comparator engine that compares CMS collection fields against `sitespec.yaml` entities and classifies differences into `added`, `removed`, `modified`, and `conflict`.
- **FR-003**: Studio MUST provide an HTTP endpoint `POST /api/studio/cms/sync` to receive webhook notifications from CMS instances.
- **FR-004**: Studio MUST provide an HTTP endpoint `POST /api/studio/cms/drift` to run on-demand schema comparisons and return detailed drift reports.
- **FR-005**: Studio MUST provide an HTTP endpoint `POST /api/studio/cms/reconcile` that accepts a list of drifted fields and reconciles them back into `sitespec.yaml` preserving file integrity.
- **FR-006**: Studio UI MUST feature a dedicated **CMS Sync** drawer/tab displaying the sync status, last synced timestamp, drifted entities, and one-click reconciliation controls.

### Key Entities *(include if feature involves data)*

- **CMS Schema Snapshot**: A normalized representation of collections and field definitions retrieved from the headless CMS.
- **Drift Report**: An evaluation record containing drifted entity names, list of drifted fields, drift classification (`added`, `type_mismatch`, `missing`), and suggested resolutions.
- **Reconciliation Action**: A mutation directive describing how to update `sitespec.yaml` (e.g. `add_field`, `update_field_type`, `ignore_drift`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Drift detection between active CMS and `sitespec.yaml` computes and displays in $< 200\text{ ms}$.
- **SC-002**: 100% of standard field types (text, textarea, number, boolean, select, relationship, upload/media) are accurately mapped between CMS and SiteSpec entities.
- **SC-003**: Accepting schema drift updates `sitespec.yaml` on disk without losing existing comments or formatting.
- **SC-004**: Zero false-positive drift warnings for identical schema structures.

## Assumptions

- The active project has a configured headless CMS (e.g. Payload CMS v3 in `apps/cms` or WordPress ACF).
- Local CMS instances run on standard local development ports (e.g. `http://localhost:3000` or port configured in `orchestrator`).
- Network access between Studio and local CMS is local HTTP loopback (`localhost`).
