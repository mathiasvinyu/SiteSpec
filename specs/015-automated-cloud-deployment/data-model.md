# Data Model: Phase 7 Automated Deployment & Cloud Infrastructure

This document details canonical data schemas and entity relationships for cloud deployment profiles, provider configurations, and automated quality budget audits.

---

## 1. Deployment Profile Entities

### 1.1 `DeploymentProfileSpec`
Declares deployment target and execution parameters in canonical SiteSpec.

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `string` | Yes | Unique identifier (e.g. `cloudflare-production`, `vercel-preview`) |
| `provider` | `'cloudflare-pages' \| 'vercel' \| 'netlify'` | Yes | Target cloud edge provider |
| `environment` | `'development' \| 'preview' \| 'production'` | Yes | Environment stage |
| `outputDir` | `string` | Yes | Build artifact directory (default: `dist`) |
| `customDomains` | `string[]` | No | Custom domains bound to deployment |
| `headers` | `HeaderRule[]` | No | Security and caching header rules |
| `redirects` | `RedirectRule[]` | No | URL redirects and rewrites |
| `secretBindings` | `SecretBinding[]` | No | References to required environment secrets |
| `qualityBudget` | `QualityBudgetSpec` | No | Quality audit thresholds |

### 1.2 `HeaderRule` & `RedirectRule`
| Field | Type | Required | Description |
|---|---|---|---|
| `path` | `string` | Yes | Route glob or path match pattern (e.g. `/*`, `/api/*`) |
| `headers` | `Record<string, string>` | Yes (for headers) | Key-value pairs (e.g. `X-Frame-Options: DENY`) |
| `from` | `string` | Yes (for redirects) | Source URL pattern |
| `to` | `string` | Yes (for redirects) | Destination URL |
| `status` | `number` | No (default: 301) | HTTP status code |

### 1.3 `SecretBinding`
| Field | Type | Required | Description |
|---|---|---|---|
| `key` | `string` | Yes | Environment variable name exposed to runtime |
| `source` | `'env' \| 'secret-store'` | Yes | Resolution method |
| `required` | `boolean` | Yes | Whether missing secret halts deployment |

---

## 2. Quality Budget & Audit Entities

### 2.1 `QualityBudgetSpec`
Defines minimum score thresholds required to pass CI release gates.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `performance` | `number` | Yes | 95 | Minimum Lighthouse Performance score (0-100) |
| `accessibility` | `number` | Yes | 100 | Minimum Accessibility score (0-100) |
| `bestPractices` | `number` | Yes | 95 | Minimum Best Practices score (0-100) |
| `seo` | `number` | Yes | 100 | Minimum SEO score (0-100) |
| `maxBundleSizeKb` | `number` | No | 500 | Maximum total JS bundle size threshold |

### 2.2 `QualityAuditReport`
Generated after auditing compiled artifacts.

| Field | Type | Required | Description |
|---|---|---|---|
| `timestamp` | `string` | Yes | ISO 8601 execution timestamp |
| `passed` | `boolean` | Yes | True if all category scores meet or exceed budget |
| `scores` | `Record<string, number>` | Yes | Achieved scores for performance, a11y, bestPractices, seo |
| `budget` | `QualityBudgetSpec` | Yes | Configured thresholds evaluated against |
| `violations` | `AuditViolation[]` | Yes | List of failing rules or sub-threshold items |
| `summary` | `string` | Yes | Human-readable audit outcome |

---

## 3. Entity Relationships

```mermaid
erDiagram
    SiteSpec ||--o{ DeploymentProfileSpec : configures
    DeploymentProfileSpec ||--o{ HeaderRule : defines
    DeploymentProfileSpec ||--o{ RedirectRule : defines
    DeploymentProfileSpec ||--o{ SecretBinding : references
    DeploymentProfileSpec ||--|| QualityBudgetSpec : enforces
    QualityBudgetSpec ||--|| QualityAuditReport : produces_evaluation
```

