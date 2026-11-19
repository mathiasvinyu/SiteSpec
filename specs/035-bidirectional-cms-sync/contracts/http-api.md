# Contract: Studio CMS Sync & Drift HTTP API

## Base Path
All endpoints are hosted on the Studio server (`http://localhost:8979/api/studio/cms/...`).

---

## 1. POST `/api/studio/cms/drift`
Runs on-demand schema comparison between `sitespec.yaml` and the configured headless CMS instance.

### Request
```json
{
  "workspaceDir": "/path/to/project"
}
```

### Response (200 OK - Drift Detected)
```json
{
  "success": true,
  "cmsConnected": true,
  "cmsType": "payload",
  "cmsUrl": "http://localhost:3000",
  "lastChecked": "2026-11-19T09:20:00.000Z",
  "overallStatus": "drift_detected",
  "totalDriftedFields": 2,
  "collections": [
    {
      "collectionSlug": "services",
      "collectionName": "Services",
      "inSync": false,
      "driftedFields": [
        {
          "fieldName": "pricingStartingAt",
          "collectionSlug": "services",
          "driftType": "ADDED_IN_CMS",
          "cmsType": "number",
          "details": "Field defined in Payload collection but missing from sitespec.yaml",
          "breaking": false
        },
        {
          "fieldName": "durationMinutes",
          "collectionSlug": "services",
          "driftType": "TYPE_MISMATCH",
          "specType": "text",
          "cmsType": "number",
          "details": "Type mismatch: spec expects text, CMS provides number",
          "breaking": true
        }
      ]
    }
  ]
}
```

---

## 2. POST `/api/studio/cms/reconcile`
Applies chosen reconciliation actions to update `sitespec.yaml` with drifted CMS fields.

### Request
```json
{
  "workspaceDir": "/path/to/project",
  "actions": [
    {
      "collectionSlug": "services",
      "fieldName": "pricingStartingAt",
      "action": "accept_cms",
      "fieldDefinition": {
        "name": "pricingStartingAt",
        "label": "Pricing Starting At",
        "type": "number",
        "required": false
      }
    }
  ]
}
```

### Response (200 OK)
```json
{
  "success": true,
  "appliedCount": 1,
  "updatedCollections": ["services"],
  "contentHash": "f4c94d80...91a2"
}
```

---

## 3. POST `/api/studio/cms/sync`
Webhook endpoint receiving live notification from CMS hooks when content or schemas update.

### Request
```json
{
  "event": "update",
  "collection": "services",
  "id": "srv_123",
  "timestamp": 1795033200000
}
```

### Response (200 OK)
```json
{
  "success": true,
  "acknowledged": true,
  "action": "preview_reload_triggered"
}
```
