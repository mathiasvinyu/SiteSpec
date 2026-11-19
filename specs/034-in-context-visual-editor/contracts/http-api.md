# Contract: Studio Spec Node Mutation HTTP API

## Base Path
All endpoints are hosted on the Studio server (`http://localhost:8979/api/studio/...`).

---

## 1. POST `/api/studio/spec-node/get`
Retrieves a specific node and its editable fields from `sitespec.yaml`.

### Request
```json
{
  "path": ["pages", "home", "sections", 0],
  "workspaceDir": "/path/to/project"
}
```

### Response (200 OK)
```json
{
  "success": true,
  "node": {
    "pointer": {
      "path": ["pages", "home", "sections", 0],
      "id": "hero-1",
      "type": "Hero",
      "variant": "split-image-right",
      "pageSlug": "home"
    },
    "title": "Hero Section",
    "fields": [
      {
        "key": "content.headline",
        "label": "Headline",
        "type": "text",
        "value": "Transform Your Digital Infrastructure"
      },
      {
        "key": "content.subheadline",
        "label": "Subheadline",
        "type": "textarea",
        "value": "Autonomous edge operations built for modern enterprises."
      },
      {
        "key": "content.cta.label",
        "label": "Button Label",
        "type": "text",
        "value": "Get Started"
      },
      {
        "key": "variant",
        "label": "Visual Variant",
        "type": "select",
        "value": "split-image-right",
        "options": [
          { "label": "Centered Minimal", "value": "centered-minimal" },
          { "label": "Split Image Right", "value": "split-image-right" },
          { "label": "Background Video/Media", "value": "background-media" }
        ],
        "isVariant": true
      }
    ],
    "canMoveUp": false,
    "canMoveDown": true
  }
}
```

---

## 2. POST `/api/studio/spec-node/update`
Atomically patches a target property within `sitespec.yaml` while preserving formatting and comments.

### Request
```json
{
  "path": ["pages", "home", "sections", 0, "content", "headline"],
  "value": "Next-Gen Autonomous Infrastructure",
  "workspaceDir": "/path/to/project"
}
```

### Response (200 OK)
```json
{
  "success": true,
  "updatedPath": "pages.home.sections.0.content.headline",
  "contentHash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
}
```

### Error Response (400 Bad Request)
```json
{
  "success": false,
  "error": "Target node path does not exist in sitespec.yaml"
}
```

---

## 3. POST `/api/studio/spec-node/reorder`
Reorders sibling sections within a specified page in `sitespec.yaml`.

### Request
```json
{
  "pageSlug": "home",
  "fromIndex": 0,
  "toIndex": 1,
  "workspaceDir": "/path/to/project"
}
```

### Response (200 OK)
```json
{
  "success": true,
  "pageSlug": "home",
  "newOrder": ["stats-1", "hero-1", "features-1"],
  "contentHash": "..."
}
```
