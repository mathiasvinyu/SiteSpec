# Contract: Studio Deployment & Preflight HTTP API

## Base Path
All endpoints are hosted on the Studio server (`http://localhost:8979/api/studio/deploy/...`).

---

## 1. POST `/api/studio/deploy/preflight`
Runs automated pre-flight quality and accessibility checks against the active workspace specification.

### Request
```json
{
  "workspaceDir": "/path/to/project"
}
```

### Response (200 OK - Passed)
```json
{
  "success": true,
  "report": {
    "passed": true,
    "canDeploy": true,
    "totalChecks": 4,
    "passedChecks": 4,
    "failedChecks": 0,
    "wcagContrastRatio": 7.42,
    "checks": [
      {
        "id": "wcag-contrast",
        "name": "WCAG AA Contrast",
        "category": "accessibility",
        "passed": true,
        "details": "Text to background contrast ratio is 7.42:1 (exceeds 4.5:1 minimum)"
      },
      {
        "id": "seo-meta",
        "name": "SEO & Meta Completeness",
        "category": "seo",
        "passed": true,
        "details": "All pages have title tags and valid descriptions"
      },
      {
        "id": "syntax-validity",
        "name": "Canonical Schema Validation",
        "category": "syntax",
        "passed": true,
        "details": "Schema passes all syntactic and relational rules"
      },
      {
        "id": "component-resolution",
        "name": "Component Registry Parity",
        "category": "performance",
        "passed": true,
        "details": "All referenced sections map to registered templates"
      }
    ],
    "timestamp": "2026-11-19T09:55:00.000Z"
  }
}
```

---

## 2. POST `/api/studio/deploy/trigger`
Triggers generation of edge deployment configuration and executes the production export.

### Request
```json
{
  "provider": "cloudflare",
  "workspaceDir": "/path/to/project",
  "customDomain": "mycorp.pages.dev"
}
```

### Response (200 OK)
```json
{
  "success": true,
  "deployment": {
    "id": "dep_1795034000",
    "provider": "cloudflare",
    "status": "live",
    "productionUrl": "https://mycorp.pages.dev",
    "gitCommit": "3a58759",
    "timestamp": "2026-11-19T09:55:05.000Z",
    "durationMs": 1420,
    "buildLogs": [
      "Generating Cloudflare Pages configuration...",
      "Emitted wrangler.toml, _headers, _redirects",
      "Building static production distribution in dist/...",
      "✓ Production bundle ready."
    ]
  }
}
```

---

## 3. GET `/api/studio/deploy/history`
Returns persistent list of past deployment records.

### Response (200 OK)
```json
{
  "success": true,
  "deployments": [
    {
      "id": "dep_1795034000",
      "provider": "cloudflare",
      "status": "live",
      "productionUrl": "https://mycorp.pages.dev",
      "gitCommit": "3a58759",
      "timestamp": "2026-11-19T09:55:05.000Z"
    }
  ]
}
```
