# Authoring Accelerators for SiteSpec

Accelerators encapsulate proven industry knowledge and domain patterns into reusable planning intelligence. They allow new projects to start from high-quality blueprints without writing blueprints from scratch, while keeping SiteSpec as the canonical product and maintaining complete technology independence.

---

## 1. Accelerator Anatomy

An accelerator consists of 4 guidance dimensions plus rules and metadata:

1. **Discovery Guidance (`discovery`)**:
   - Industry-specific stakeholder questions
   - Target personas and audience
   - Primary business goals and measurable KPIs
2. **Architecture Guidance (`architecture`)**:
   - Recommended pages, sections, and sitemap hierarchy
   - Navigation structures (Header, Footer)
   - Dynamic route conventions (e.g. `/services/[service]`)
3. **Content Guidance (`content`)**:
   - Reusable entities, field definitions, and validation rules
   - Taxonomies and terms
   - Cross-entity relationships (e.g. `one-to-many`, `many-to-many`)
4. **Design Guidance (`design`)**:
   - Abstract visual traits and aesthetics
   - Color harmony tokens (Primary, Secondary, Neutrals, Accent)
   - Typography pairings (Heading and Body families, scale ratio)
   - Spacing scales

---

## 2. Authoring a Custom Accelerator

You can author an accelerator directly in TypeScript or JSON, or extract one from an existing canonical SiteSpec specification.

### Extracting from an Existing SiteSpec
```typescript
import { SiteSpecAcceleratorExtractor, AcceleratorPackager } from '@sitespec/accelerator-authoring';

const extractor = new SiteSpecAcceleratorExtractor();
const accelerator = extractor.extract(existingSiteSpecJson, {
  id: 'org:3rd-edge-b2b',
  name: '3rd Edge B2B Accelerator',
  scope: 'organization',
  industry: ['b2b', 'consulting'],
  author: '3rd Edge Design Studio'
});

const packager = new AcceleratorPackager();
await packager.packageAndSave(accelerator, './accelerators/3rd-edge-b2b.json');
```

---

## 3. Registering & Applying Accelerators

### Using the CLI
```bash
# Validate your package:
sitespec accelerators validate ./accelerators/3rd-edge-b2b.json

# Apply to a project:
sitespec accelerators apply org:3rd-edge-b2b --project-id client-portal --company "Acme Corp"
```

### Deterministic Composition
Accelerators can be composed with company brand preferences and bespoke project overrides:
```typescript
import { AcceleratorComposer } from '@sitespec/accelerator-engine';

const composer = new AcceleratorComposer();
const blueprint = composer.compose(
  [baseAccelerator],
  { companyName: "Acme Corp", brandColors: { primary: "#047857" } },
  { projectId: "acme-portal", additionalPages: [customCalculatorPage] }
);
```

---

## 4. Constitution & Non-Negotiables
- **No Framework Leakage**: Never mention Astro, Next.js, WordPress, or cloud providers in accelerator models.
- **Specification is the Product**: Accelerators emit canonical SiteSpec blueprints, never direct code.
- **Human Oversight**: Applied blueprints must go through human review and approval workflows before code generation.

