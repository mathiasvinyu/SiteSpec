# Data Model: Information Architecture Blueprint v1

## 1. Entity Overview

The canonical Information Architecture Blueprint defines a technology-independent, structured website architecture derived from an approved `BusinessProfile`.

```mermaid
erDiagram
    ArchitectureBlueprint ||--|{ PageDefinition : contains
    ArchitectureBlueprint ||--|| NavigationArchitecture : defines
    ArchitectureBlueprint ||--|{ UserJourney : maps
    ArchitectureBlueprint ||--|| ConversionStrategy : establishes
    ArchitectureBlueprint ||--|| BlueprintMetadata : tracks
    PageDefinition ||--o{ PageDefinition : "parent-child"
    PageDefinition ||--|{ SectionPlan : contains
    NavigationArchitecture ||--|| NavigationMenu : primary
    NavigationArchitecture ||--|| NavigationMenu : footer
    NavigationArchitecture ||--o| NavigationMenu : utility
    NavigationMenu ||--|{ NavigationItem : contains
    NavigationItem ||--o{ NavigationItem : children
    NavigationItem }o--|| PageDefinition : "references pageId"
    UserJourney }o--|| PageDefinition : "entryPageId & stepPageIds"
```

---

## 2. Blueprint Schemas (`packages/architecture-blueprint`)

### 2.1 Metadata & Status

```typescript
export type BlueprintStatus = 'draft' | 'in_review' | 'approved';

export interface BlueprintApproval {
  approvedBy: string;
  approvedAt: string; // ISO 8601
  approvalNotes?: string;
}

export interface BlueprintMetadata {
  id: string; // UUID v4
  version: number;
  status: BlueprintStatus;
  sourceProfileId: string;
  sourceProfileVersion: number;
  sourceProfileHash: string; // SHA-256 of source BusinessProfile
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  generatorVersion: string;
  approval?: BlueprintApproval;
}
```

### 2.2 Page Definition & Archetypes

```typescript
export type PageArchetype =
  | 'home'
  | 'about'
  | 'services_hub'
  | 'service_detail'
  | 'products_hub'
  | 'product_detail'
  | 'locations_hub'
  | 'location_detail'
  | 'case_studies_hub'
  | 'case_study_detail'
  | 'testimonials'
  | 'blog_hub'
  | 'blog_detail'
  | 'faq'
  | 'contact'
  | 'legal'
  | 'landing';

export interface PageDefinition {
  id: string; // e.g. "page_home", "page_service_residential_ac"
  title: string; // e.g. "Residential Air Conditioning"
  slug: string; // e.g. "residential-air-conditioning"
  path: string; // e.g. "/services/residential-air-conditioning"
  archetype: PageArchetype;
  parentPageId?: string; // e.g. "page_services_hub"
  descriptionIntent: string; // High-level purpose of the page
  targetPersonaIds?: string[]; // References personas from BusinessProfile
  sectionPlans: SectionPlan[];
  isHumanModified?: boolean;
}
```

### 2.3 Section Plan & Content Intent

```typescript
export type SectionArchetype =
  | 'hero'
  | 'value_proposition'
  | 'offerings_grid'
  | 'offering_featured'
  | 'social_proof'
  | 'process_steps'
  | 'metrics_counter'
  | 'team_overview'
  | 'faq_accordion'
  | 'location_directory'
  | 'conversion_banner'
  | 'contact_intake'
  | 'rich_content';

export interface SectionContentRequirement {
  name: string; // e.g. "heading", "key_benefits", "client_quote"
  intentDescription: string;
  isRequired: boolean;
}

export interface SectionPlan {
  id: string; // e.g. "sec_home_hero"
  archetype: SectionArchetype;
  titleIntent: string; // e.g. "Clear positioning & primary value prop"
  functionalPurpose: string; // e.g. "Orient visitor and drive immediate consultation booking"
  contentRequirements: SectionContentRequirement[];
  ctaBinding?: {
    label: string;
    actionType: string; // e.g. "consultation_booking", "phone_call", "quote_request"
    targetPageId?: string; // e.g. "page_contact"
  };
  isHumanModified?: boolean;
}
```

### 2.4 Navigation Architecture

```typescript
export type NavigationItemStyle = 'standard' | 'dropdown' | 'cta_button';

export interface NavigationItem {
  id: string; // e.g. "nav_services"
  label: string; // e.g. "Services"
  targetPageId?: string; // Target Page ID in blueprint
  externalUrl?: string; // For external links
  style: NavigationItemStyle;
  children?: NavigationItem[];
  order: number;
}

export interface NavigationMenu {
  id: string; // "primary", "footer", "utility", "mobile"
  name: string;
  items: NavigationItem[];
}

export interface NavigationArchitecture {
  primary: NavigationMenu;
  footer: NavigationMenu;
  utility?: NavigationMenu;
  mobile?: NavigationMenu;
}
```

### 2.5 User Journeys

```typescript
export interface JourneyStep {
  stepNumber: number;
  pageId: string;
  visitorObjective: string; // What the visitor seeks to learn or verify here
  keyInformationNeeded: string[]; // Essential facts/proof needed to advance
}

export interface UserJourney {
  id: string; // e.g. "journey_emergency_hvac"
  title: string; // e.g. "Emergency Residential AC Repair Flow"
  targetPersonaId: string; // Matches persona in BusinessProfile
  entryPageId: string; // e.g. "page_home" or "page_service_ac_repair"
  steps: JourneyStep[];
  validationMilestones: string[]; // Key trust points resolved (e.g. "Verified 24/7 license")
  terminalConversionAction: {
    label: string;
    actionType: string;
    targetPageId: string;
  };
  isHumanModified?: boolean;
}
```

### 2.6 Conversion Strategy

```typescript
export interface ConversionGoal {
  id: string; // e.g. "goal_primary_booking"
  name: string; // e.g. "Book Initial Consultation"
  priority: 'primary' | 'secondary';
  actionType: string;
  targetPageId: string;
  description: string;
}

export interface ConversionStrategy {
  primaryGoal: ConversionGoal;
  secondaryGoals: ConversionGoal[];
  leadCaptureFormIntent: {
    fieldsRequired: string[];
    purpose: string;
  };
}
```

### 2.7 Root Entity: ArchitectureBlueprint

```typescript
export interface ArchitectureBlueprint {
  metadata: BlueprintMetadata;
  siteName: string;
  industry: string;
  businessModel: string;
  pages: PageDefinition[];
  navigation: NavigationArchitecture;
  userJourneys: UserJourney[];
  conversionStrategy: ConversionStrategy;
}
```

---

## 3. Validation Rules & Invariants

1. **Root Page Invariant**: Exactly one page MUST have archetype `'home'` and path `'/'`.
2. **Slug & Path Uniqueness**: All page paths and IDs MUST be globally unique within the blueprint.
3. **Parent Hierarchy Integrity**: Every `parentPageId` MUST reference an existing `PageDefinition.id`, and no cycles are permitted.
4. **Navigation Referential Integrity**: Every `NavigationItem.targetPageId` MUST resolve to an existing `PageDefinition.id`.
5. **Primary Navigation Limits**: The root level of `navigation.primary.items` MUST NOT exceed 7 items to avoid cognitive overload.
6. **Journey Reachability**: Every `entryPageId` and `step.pageId` in `UserJourney` MUST resolve to an existing `PageDefinition.id`.
7. **Persona Coverage**: Every primary persona defined in the source `BusinessProfile` MUST be mapped to at least one `UserJourney`.
8. **Conversion Action Integrity**: All `terminalConversionAction.targetPageId` references in user journeys and conversion goals MUST point to valid pages (typically `contact` or dedicated booking landing pages).
9. **Technology Agnosticism**: No section plan, page, or menu item may contain framework syntax (Astro, React), HTML tags, CSS class names, or CMS schema keys.

