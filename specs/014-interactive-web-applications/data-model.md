# Data Model: Phase 6 Interactive Web Applications

This document details the canonical data schemas and entity relationships for interactive application capabilities in SiteSpec.

---

## 1. Entities & Schemas

### 1.1 `InteractiveFormSpec`
Defines an interactive form, survey, estimator, or multi-step intake wizard.

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `string` | Yes | Unique identifier (e.g., `contractor-estimator`, `patient-intake`) |
| `title` | `string` | Yes | Human-readable title |
| `description` | `string` | No | Description or introductory instructions |
| `layout` | `'single-step' \| 'multi-step-wizard' \| 'modal-flow'` | Yes | Presentation style |
| `steps` | `WizardStep[]` | Yes | Ordered array of form steps |
| `submission` | `FormSubmissionConfig` | Yes | Target destination, webhook URL/env var, method |
| `draftPersistence` | `boolean` | No | Whether to cache incomplete progress in browser storage |

### 1.2 `WizardStep`
Defines an individual stage in a multi-step sequence.

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `string` | Yes | Step ID (e.g., `step-contact`, `step-scope`, `step-budget`) |
| `title` | `string` | Yes | Title rendered in step indicators |
| `description` | `string` | No | Optional subtitle or guidance |
| `fields` | `FormFieldSpec[]` | Yes | List of fields within this step |
| `conditional` | `StepCondition` | No | Conditions under which this step is shown/skipped |

### 1.3 `FormFieldSpec`
Defines a specific form input control.

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `string` | Yes | Field name / payload key |
| `label` | `string` | Yes | Accessible label text |
| `type` | `'text' \| 'email' \| 'tel' \| 'number' \| 'select' \| 'radio' \| 'checkbox' \| 'textarea' \| 'slider' \| 'date'` | Yes | Control type |
| `placeholder` | `string` | No | Visual placeholder |
| `helpText` | `string` | No | Sub-label hint text |
| `required` | `boolean` | Yes | Whether the field is mandatory |
| `validation` | `FieldValidationRule` | No | Min, max, regex pattern, custom error message |
| `options` | `OptionItem[]` | No | For `select`, `radio`, `checkbox` |
| `dependsOn` | `FieldDependency` | No | Conditional visibility based on preceding fields |

### 1.4 `FormSubmissionConfig`
Defines the submission delivery and confirmation behavior.

| Field | Type | Required | Description |
|---|---|---|---|
| `target` | `'api-route' \| 'webhook' \| 'email'` | Yes | Dispatch channel |
| `endpoint` | `string` | Yes | Route path (e.g. `/api/intake`) or env var reference (`$ZAPIER_WEBHOOK`) |
| `successMessage` | `string` | Yes | Message shown on success |
| `redirectUrl` | `string` | No | Optional redirect target after successful dispatch |

---

## 2. Search & Faceted Filtering Entities

### 2.1 `SearchFilterSpec`
Defines instant search and faceted filtering configuration over entity collections.

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `string` | Yes | Component ID (e.g., `services-search-filter`) |
| `targetCollection` | `string` | Yes | Bound entity collection (e.g. `services`, `case-studies`, `articles`) |
| `searchableFields` | `string[]` | Yes | Entity fields to index (e.g. `['title', 'summary', 'tags']`) |
| `facets` | `FacetConfig[]` | Yes | Categorical or tag-based filter selectors |
| `sortOptions` | `SortOption[]` | No | Ordering choices (e.g. `title-asc`, `date-desc`) |
| `emptyState` | `EmptyStateConfig` | Yes | Title, body, and reset button configuration when 0 items match |

### 2.2 `FacetConfig`
| Field | Type | Required | Description |
|---|---|---|---|
| `key` | `string` | Yes | Entity property key (e.g. `category`, `industry`, `status`) |
| `label` | `string` | Yes | User-facing filter label (e.g. "Industry Sector") |
| `type` | `'checkbox-list' \| 'select-dropdown' \| 'pill-toggle'` | Yes | Filter UI presentation |
| `allowMultiple` | `boolean` | Yes | Single vs multi-selection |

---

## 3. Client Portal & Dashboard Entities

### 3.1 `PortalBlueprintSpec`
Defines an authenticated user portal layout and views.

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `string` | Yes | Unique ID (e.g., `client-portal`, `patient-portal`) |
| `baseRoute` | `string` | Yes | Root path (e.g. `/portal` or `/dashboard`) |
| `authGuard` | `AuthGuardConfig` | Yes | Authentication requirements and login gate redirects |
| `navigation` | `PortalNavItem[]` | Yes | Sidebar / navigation tab entries |
| `views` | `PortalViewSpec[]` | Yes | Dashboard views (e.g. Overview, Submissions, Documents, Profile) |

### 3.2 `PortalViewSpec`
| Field | Type | Required | Description |
|---|---|---|---|
| `route` | `string` | Yes | Relative view path (e.g. `/`, `/documents`, `/activity`) |
| `title` | `string` | Yes | Heading rendered on page |
| `widgets` | `PortalWidgetSpec[]` | Yes | Telemetry stats, data tables, quick actions, download lists |

---

## 4. Entity Relationships

```mermaid
erDiagram
    SiteSpec ||--o{ InteractiveFormSpec : defines
    InteractiveFormSpec ||--|{ WizardStep : contains
    WizardStep ||--|{ FormFieldSpec : contains
    InteractiveFormSpec ||--|| FormSubmissionConfig : dispatches_via

    SiteSpec ||--o{ SearchFilterSpec : defines
    SearchFilterSpec ||--|{ FacetConfig : configures

    SiteSpec ||--o{ PortalBlueprintSpec : specifies
    PortalBlueprintSpec ||--|{ PortalNavItem : contains
    PortalBlueprintSpec ||--|{ PortalViewSpec : renders
    PortalViewSpec ||--|{ PortalWidgetSpec : displays
```

