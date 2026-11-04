# Data Model: Template & Industry Accelerator System v1

**Feature Branch**: `template-industry-accelerator-system-v1`
**Date**: 2026-11-04
**Spec**: [spec.md](file:///Volumes/Sandbox/SiteSpec/specs/010-template-industry-accelerator-system-v1/spec.md)

## Core Entity Models

```mermaid
classDiagram
    class Accelerator {
        +string id
        +string name
        +string version
        +string description
        +string[] industry
        +AcceleratorScope scope
        +DiscoveryGuidance discovery
        +ArchitectureGuidance architecture
        +ContentGuidance content
        +DesignGuidance design
        +AcceleratorRule[] rules
        +AcceleratorMetadata metadata
    }

    class DiscoveryGuidance {
        +QuestionTemplate[] questions
        +string[] targetAudience
        +string[] primaryGoals
        +string[] kpis
    }

    class ArchitectureGuidance {
        +PageTemplate[] pages
        +NavigationTemplate[] navigation
        +RoutePattern[] routes
    }

    class ContentGuidance {
        +EntityTemplate[] entities
        +TaxonomyTemplate[] taxonomies
        +RelationshipTemplate[] relationships
    }

    class DesignGuidance {
        +DesignTrait[] traits
        +ColorPaletteTemplate palette
        +TypographyTemplate typography
        +SpacingScale spacing
    }

    class AcceleratorRecommendation {
        +string acceleratorId
        +number confidence
        +string[] reasons
        +string[] expectedBenefits
    }

    class AcceleratorApplication {
        +string id
        +string acceleratorId
        +string projectId
        +string appliedVersion
        +BlueprintRecommendation[] recommendations
        +BlueprintImpact[] impacts
        +Date appliedAt
        +string status
    }

    class CompanyPreferences {
        +string companyName
        +string industry
        +string[] targetAudience
        +string toneOfVoice
        +Record~string, any~ brandTokens
        +string[] customOfferings
    }

    class ProjectRequirements {
        +string projectId
        +string[] includedFeatures
        +PageTemplate[] additionalPages
        +EntityTemplate[] additionalEntities
        +Record~string, any~ overrides
    }

    Accelerator *-- DiscoveryGuidance
    Accelerator *-- ArchitectureGuidance
    Accelerator *-- ContentGuidance
    Accelerator *-- DesignGuidance
    AcceleratorApplication --> Accelerator
    AcceleratorApplication --> CompanyPreferences
    AcceleratorApplication --> ProjectRequirements
```

---

## Entity Details & Schema Definitions

### 1. `Accelerator`
The top-level package containing reusable planning intelligence for an industry or specialized pattern.
- **`id`** (`string`, required): Unique identifier (e.g. `core:veterinary-clinic`, `org:3rd-edge-b2b`).
- **`name`** (`string`, required): Human-readable name.
- **`version`** (`string`, required): SemVer version string (e.g. `1.0.0`).
- **`description`** (`string`, required): Purpose, target market, and strategic utility.
- **`industry`** (`string[]`, optional): Array of industry classification keys (e.g. `["veterinary", "healthcare", "pet-care"]`).
- **`scope`** (`'core' | 'organization' | 'private' | 'public'`, required): Distribution tier.
- **`discovery`** (`DiscoveryGuidance`, required): Upstream stakeholder questions and KPI baselines.
- **`architecture`** (`ArchitectureGuidance`, required): Reusable sitemap and page layouts.
- **`content`** (`ContentGuidance`, required): Reusable content types, taxonomies, and relationships.
- **`design`** (`DesignGuidance`, required): Design traits and visual system recommendations.
- **`rules`** (`AcceleratorRule[]`, optional): Composition constraints and prerequisites.
- **`metadata`** (`AcceleratorMetadata`, required): Author, license, created/updated timestamps, tags.

---

### 2. `DiscoveryGuidance`
- **`questions`** (`QuestionTemplate[]`): Industry-targeted stakeholder discovery questions.
- **`targetAudience`** (`string[]`): Typical personas and audience segments.
- **`primaryGoals`** (`string[]`): Standard business objectives (e.g. "Increase online appointment bookings").
- **`kpis`** (`string[]`): Recommended performance indicators (e.g. "Conversion rate to booked consultation").

---

### 3. `ArchitectureGuidance`
- **`pages`** (`PageTemplate[]`): Recommended pages (title, slug, layout archetype, sections, hierarchy level).
  - *Example*: Homepage, Services (Dentistry, Surgery, Wellness), Emergency, Team/Vets, Pet Portal, Contact.
- **`navigation`** (`NavigationTemplate[]`): Main header, footer, mobile drawer, and secondary navigation trees.
- **`routes`** (`RoutePattern[]`): Dynamic routing conventions (e.g. `/services/[service]`, `/team/[member]`).

---

### 4. `ContentGuidance`
- **`entities`** (`EntityTemplate[]`): Abstract content models (name, slug, fields, validation constraints).
  - *Example*: `Service` (title, description, duration, pricingTier, urgentFlag, faqs).
  - *Example*: `Veterinarian` (name, bio, specializations, credentials, photo, bookingLink).
- **`taxonomies`** (`TaxonomyTemplate[]`): Categorization models (e.g. `PetType`, `ServiceCategory`).
- **`relationships`** (`RelationshipTemplate[]`): Cross-entity joins (e.g. `Veterinarian` offers many `Service`).

---

### 5. `DesignGuidance`
- **`traits`** (`DesignTrait[]`): Abstract aesthetic traits (e.g. "Warm & Trustworthy", "Clinical & Precision").
- **`palette`** (`ColorPaletteTemplate`): Harmonious color tokens (primary, secondary, neutral, semantic accents).
- **`typography`** (`TypographyTemplate`): Font pairing archetypes (heading family, body family, scale ratio).
- **`spacing`** (`SpacingScale`): Recommended scale multipliers.

---

### 6. `AcceleratorRecommendation`
- **`acceleratorId`** (`string`): The recommended accelerator.
- **`confidence`** (`number`): Relevancy score between 0.00 and 1.00.
- **`reasons`** (`string[]`): Explanations for why this accelerator was suggested.
- **`expectedBenefits`** (`string[]`): Concrete time-to-market or quality advantages.

---

### 7. `AcceleratorApplication` & `CompositionPlan`
- **`id`** (`string`): Unique application run ID.
- **`acceleratorId`** (`string`): Selected accelerator.
- **`projectId`** (`string`): Target project ID.
- **`recommendations`** (`BlueprintRecommendation[]`): Generated blueprint modifications for Architecture, Content, Design, and Discovery.
- **`impacts`** (`BlueprintImpact[]`): Analysis of added/modified entities, pages, or tokens.
- **`status`** (`'proposed' | 'staged' | 'approved' | 'rejected'`): Governance lifecycle state.

