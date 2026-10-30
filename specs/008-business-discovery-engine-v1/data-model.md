# Data Model: Business Discovery Engine v1

**Feature**: Business Discovery Engine v1 (`specs/008-business-discovery-engine-v1`)  
**Status**: Completed  
**Date**: 2026-10-30  

---

## 1. Entities & Schemas

### 1.1 `BusinessProfile` (Canonical Entity)

The root business domain blueprint produced by the discovery engine.

```typescript
export type BusinessModel =
  | 'b2b'
  | 'b2c'
  | 'b2b2c'
  | 'nonprofit'
  | 'marketplace'
  | 'professional_services'
  | 'retail'
  | 'other';

export type ProfileStatus = 'draft' | 'under_review' | 'approved';

export interface BusinessProfile {
  id: string; // UUID v4
  schemaVersion: '1.0.0';
  metadata: ProfileMetadata;
  overview: BusinessOverview;
  audience: AudienceDefinition;
  offerings: OfferingCatalog;
  locations: LocationScope;
  positioning: BrandPositioning;
  goals: WebsiteGoals;
  contentPriorities: ContentPriorities;
  trustSignals: TrustSignals;
  confidenceReport: ConfidenceReport;
}
```

#### Fields & Sections

##### `ProfileMetadata`
- `createdAt`: ISO 8601 string
- `updatedAt`: ISO 8601 string
- `status`: `ProfileStatus` (`'draft'` | `'under_review'` | `'approved'`)
- `version`: integer counter starting at 1
- `approval` (optional):
  - `approvedBy`: string (name or user ID)
  - `approvedAt`: ISO 8601 string
  - `approvalNotes`: optional string

##### `BusinessOverview`
- `name`: string (e.g. "Veridian Peak Advisory")
- `tagline`: optional string
- `summary`: string (1-3 sentences describing the core business)
- `industry`: string (e.g. "Wealth Management & Financial Advisory")
- `businessModel`: `BusinessModel`
- `foundedYear`: optional number
- `sizeIndicator`: optional `'solo'` | `'small_team'` | `'mid_market'` | `'enterprise'`

##### `AudienceDefinition`
- `primaryPersona`: Persona
  - `name`: string (e.g. "High-Net-Worth Individuals & Family Offices")
  - `description`: string
  - `painPoints`: string[]
  - `motivations`: string[]
- `secondaryPersonas`: Persona[]
- `geographicFocus`: string[] (e.g. `["United Kingdom", "Western Europe"]`)

##### `OfferingCatalog`
- `services`: ServiceItem[]
  - `id`: string
  - `name`: string (e.g. "Bespoke Portfolio Structuring")
  - `description`: string
  - `targetAudience`: string
  - `valueProposition`: string
- `products`: ProductItem[]
  - `id`: string
  - `name`: string
  - `description`: string
  - `valueProposition`: string
- `primaryCallToAction`: CallToAction
  - `label`: string (e.g. "Schedule a Private Consultation")
  - `actionType`: `'consultation_booking'` | `'contact_form'` | `'quote_request'` | `'demo'` | `'purchase'` | `'phone_call'`
  - `destinationHint`: string (business objective description, e.g. "Calendly consultation or direct advisory phone line")

##### `LocationScope`
- `type`: `'digital_only'` | `'single_location'` | `'multi_location'` | `'hybrid'`
- `headquarters`: optional AddressSummary
- `serviceArea`: string (e.g. "Greater London, UK with European cross-border capabilities")
- `physicalAddresses`: optional AddressSummary[]

##### `BrandPositioning`
- `uniqueValueProposition`: string
- `differentiators`: string[] (e.g. `["Independent fiduciary model", "Over 25 years combined private banking tenure"]`)
- `brandTone`: string[] (e.g. `["Authoritative", "Discreet", "Sophisticated", "Warm"]`)
- `competitorsContext`: optional string

##### `WebsiteGoals`
- `primaryGoal`: string (e.g. "Generate qualified high-net-worth investor inquiries")
- `secondaryGoals`: string[] (e.g. `["Establish executive thought leadership", "Provide secure client portal entry"]`)
- `leadCapturePreferences`: string[] (e.g. `["Direct email inquiry", "Online discovery call booking"]`)

##### `ContentPriorities`
- `messagingPillars`: string[] (e.g. `["Fiduciary Integrity", "Institutional-Grade Analytics", "Generational Wealth Preservation"]`)
- `keyQuestionsToAnswer`: string[] (e.g. `["How do your advisory fees work?", "What is your minimum investment threshold?"]`)
- `requiredInformation`: string[] (e.g. `["Team bios with regulatory registrations", "Regulatory compliance disclaimers"]`)

##### `TrustSignals`
- `certifications`: string[] (e.g. `["FCA Regulated", "CFA Charterholders"]`)
- `guaranteesOrCommitments`: string[] (e.g. `["Fee transparency guarantee", "Fiduciary standard of care"]`)
- `socialProofAvailable`: string[] (e.g. `["Client testimonials", "Industry award recognitions"]`)

##### `ConfidenceReport`
- `overallScore`: number (0 to 100)
- `sectionScores`: Record<string, number>
- `assumptions`: AssumptionRecord[]
  - `id`: string
  - `section`: string
  - `field`: string
  - `assumedValue`: unknown
  - `rationale`: string
  - `verified`: boolean
- `missingInformation`: GapRecord[]
  - `id`: string
  - `section`: string
  - `field`: string
  - `importance`: `'critical'` | `'recommended'` | `'nice_to_have'`
  - `impactDescription`: string

---

### 1.2 `DiscoverySession`

Represents an ongoing discovery engagement.

```typescript
export type DiscoveryStage =
  | 'business_basics'
  | 'audience'
  | 'offerings'
  | 'goals_and_ctas'
  | 'content_priorities'
  | 'review';

export interface DiscoveryMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  metadata?: {
    stage?: DiscoveryStage;
    generatedQuestions?: string[];
  };
}

export interface DiscoverySession {
  id: string; // UUID v4
  createdAt: string;
  updatedAt: string;
  currentStage: DiscoveryStage;
  messages: DiscoveryMessage[];
  profile: BusinessProfile;
  isComplete: boolean;
}
```

---

### 1.3 `DiscoveryQuestion`

A generated follow-up prompt designed to clarify gaps or assumptions.

```typescript
export interface DiscoveryQuestion {
  id: string;
  stage: DiscoveryStage;
  targetSection: keyof BusinessProfile;
  targetField?: string;
  question: string;
  rationale: string;
  importance: 'critical' | 'recommended' | 'optional';
  suggestedAnswers?: string[];
}
```

---

## 2. Validation & State Transitions

### Profile Status Transitions

```text
[DRAFT]  
   │
   │ (Discovery completed, gaps <= acceptable threshold)
   ▼
[UNDER_REVIEW]  ◄─── (User edits fields, marks assumptions verified)
   │
   │ (User signs off, zero critical gaps remaining)
   ▼
[APPROVED] (Immutable snapshot locked for downstream engines)
```

### Validation Rules
1. **Critical Pre-Review Invariants**:
   - `overview.name` must be non-empty.
   - `overview.industry` must be specified.
   - `offerings.services` or `offerings.products` must have at least 1 item.
   - `audience.primaryPersona` must have a defined name and description.
   - `goals.primaryGoal` must be specified.
2. **Approval Gate Invariants**:
   - `status` cannot be changed to `'approved'` if any `missingInformation` has `importance: 'critical'`.
   - `metadata.approval` must include `approvedBy` and `approvedAt`.
   - Any approved profile is deeply frozen / immutable. Subsequent changes require bumping `version` and returning to `'under_review'`.

