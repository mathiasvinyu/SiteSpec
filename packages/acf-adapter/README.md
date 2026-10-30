# @sitespec/acf-adapter

Advanced Custom Fields (ACF) Adapter v1 for SiteSpec.

Compiles validated SiteSpec content models into deterministic Advanced Custom Fields (ACF) Field Groups, ACF JSON auto-sync files, and programmatic PHP registration code.

## Architecture

Following the constitutional doctrines:
- **The Specification Is The Product**
- **ACF is an implementation adapter**
- **No generated CMS configuration may become the source of truth**

```
SiteSpec AST (Canonical)
       ↓
Canonical Content Model (ACF-IR)
       ↓
ACF Compiler & Naming Sanitizer
       ↓
ACF Renderers (ACF JSON / PHP)
```

## Supported Field Types Matrix

| SiteSpec Field | ACF Type | Notes |
|:---|:---|:---|
| `text` | `text` | Maps `minLength`, `maxLength`, `placeholder` |
| `textarea` | `textarea` | Maps `rows`, `maxLength`, `placeholder` |
| `richText` | `wysiwyg` | Default tabs: `all`, toolbar: `full`, media_upload: 1 |
| `number` | `number` | Maps `min`, `max`, `step` |
| `boolean` | `true_false` | UI switch toggle (`ui: 1`) |
| `select` | `select` | Maps `options` -> `choices: Record<string, string>` |
| `image` | `image` | Return format: `array` |
| `gallery` | `gallery` | Return format: `array`, min/max items |
| `file` | `file` | Return format: `array`, mime_types |
| `date` | `date_picker` | Display & return formats `Y-m-d` |
| `url` | `url` | Standard URL validation |
| `email` | `email` | Standard email validation |
| `relationship` | `relationship` / `post_object` | Post type filtering and cardinality limits |
| `repeater` | `repeater` | Repeating rows of sub-fields (max depth 2) |
| `group` | `group` | Grouped sub-fields (max depth 2) |

## Quickstart

```typescript
import { generateACF } from '@sitespec/acf-adapter';
import type { SiteSpec } from '@sitespec/core';

const result = await generateACF(spec, { format: 'json' });

// Emits ACF JSON files ready for WordPress ACF auto-sync:
// acf-json/group_sitespec_<entity>.json
```

