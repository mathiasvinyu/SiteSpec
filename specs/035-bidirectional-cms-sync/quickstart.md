# Quickstart Validation Guide: Headless CMS Sync & Drift Detection (Feature 035)

This guide walks through verifying the CMS drift detector and reconciliation workflow in SiteSpec Studio.

## Prerequisites
1. Running Studio server (`pnpm start:studio` or port 8979).
2. A project workspace containing a `sitespec.yaml` and a headless CMS setup (e.g. `my-headless-corp` with Payload v3).

## Validation Scenarios

### Scenario 1: On-Demand Drift Detection (P1)
1. Open SiteSpec Studio at `http://localhost:8979/`.
2. Navigate to the "CMS Sync" drawer or click "Check CMS Drift".
3. Add a new field `estimatedHours: number` to `apps/cms/src/collections/services.ts` (or mock Payload schema).
4. Click "Check CMS Drift" again.
   - **Verification**: Notice an amber badge indicating `1 drifted field detected`.
   - **Verification**: The table lists `services > estimatedHours`, highlighting status as `ADDED_IN_CMS`.

### Scenario 2: One-Click Spec Reconciliation (P2)
1. On the drifted field `estimatedHours`, click the "Accept into Spec" button.
2. Confirm the reconciliation modal.
   - **Verification 1**: Toast notification confirms `"Reconciled 1 field into sitespec.yaml"`.
   - **Verification 2**: Check `sitespec.yaml` on disk: `collections.services.schema.properties.estimatedHours` is added, with comments and other structure intact.
   - **Verification 3**: The drift status immediately clears to green: `In Sync: 0 drifted fields`.

### Scenario 3: Real-Time Webhook / Content Reload (P3)
1. In Payload CMS Admin, save an update to a document.
2. Observe SiteSpec Studio:
   - **Verification**: Studio receives `POST /api/studio/cms/sync` and triggers a soft reload in the preview iframe, showing the updated content without a full dev restart.

## Automated Test Execution

```bash
./node_modules/.bin/vitest run tests/unit/cms-drift-detector.test.ts
```
