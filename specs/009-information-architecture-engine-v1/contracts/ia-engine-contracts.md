# Service Contracts: Information Architecture Engine v1

## 1. Engine & Planning Interfaces (`packages/information-architecture`)

### 1.1 `InformationArchitectureEngine`

Primary orchestration service converting an approved `BusinessProfile` into an `ArchitectureBlueprint`.

```typescript
export interface IInformationArchitectureEngine {
  /**
   * Generates a complete draft ArchitectureBlueprint from an approved BusinessProfile.
   * Deterministically applies industry archetype scaffolding, maps pages, navigation,
   * user journeys, conversion strategies, and section plans.
   */
  generateBlueprint(
    profile: BusinessProfile,
    options?: GenerateBlueprintOptions
  ): Promise<ArchitectureBlueprint>;

  /**
   * Validates an ArchitectureBlueprint against all structural, referential,
   * and cognitive navigation rules.
   */
  validateBlueprint(blueprint: ArchitectureBlueprint): ValidationReport;
}

export interface GenerateBlueprintOptions {
  includeOptionalPages?: boolean;
  maxPrimaryNavItems?: number; // default: 7
  refineWithAI?: boolean; // default: false (uses deterministic heuristics first)
}

export interface ValidationDiagnostic {
  severity: 'error' | 'warning';
  path: string; // e.g. "navigation.primary.items[3].targetPageId"
  message: string;
  code: string;
}

export interface ValidationReport {
  isValid: boolean;
  errors: ValidationDiagnostic[];
  warnings: ValidationDiagnostic[];
}
```

### 1.2 Dedicated Planning Sub-Services

```typescript
export interface IPagePlanner {
  planPages(profile: BusinessProfile): PageDefinition[];
}

export interface INavigationPlanner {
  planNavigation(pages: PageDefinition[], profile: BusinessProfile): NavigationArchitecture;
}

export interface IUserJourneyPlanner {
  planJourneys(pages: PageDefinition[], profile: BusinessProfile): UserJourney[];
}

export interface IConversionStrategist {
  planConversion(pages: PageDefinition[], profile: BusinessProfile): ConversionStrategy;
}

export interface ISectionPlanner {
  planSectionsForPage(archetype: PageArchetype, pageTitle: string, profile: BusinessProfile): SectionPlan[];
}
```

---

## 2. Review & Mutation Service (`packages/information-architecture`)

Fulfills the mandatory human-in-the-loop review doctrine.

```typescript
export interface IBlueprintReviewService {
  /**
   * Applies mutations to a blueprint in draft status and validates graph integrity.
   */
  mutateBlueprint(
    blueprint: ArchitectureBlueprint,
    action: BlueprintMutationAction
  ): ArchitectureBlueprint;

  /**
   * Seals a blueprint, transitioning status from 'draft' | 'in_review' to 'approved'.
   * Fails if any blocking validation errors exist.
   */
  approveBlueprint(
    blueprint: ArchitectureBlueprint,
    approval: { approvedBy: string; approvalNotes?: string }
  ): ArchitectureBlueprint;
}

export type BlueprintMutationAction =
  | { type: 'ADD_PAGE'; page: PageDefinition }
  | { type: 'UPDATE_PAGE'; pageId: string; updates: Partial<PageDefinition> }
  | { type: 'DELETE_PAGE'; pageId: string }
  | { type: 'REORDER_PAGES'; orderedPageIds: string[] }
  | { type: 'UPDATE_NAVIGATION_ITEM'; menuId: string; itemId: string; updates: Partial<NavigationItem> }
  | { type: 'REORDER_NAVIGATION_ITEMS'; menuId: string; orderedItemIds: string[] }
  | { type: 'UPDATE_SECTION_PLAN'; pageId: string; sectionId: string; updates: Partial<SectionPlan> }
  | { type: 'UPDATE_USER_JOURNEY'; journeyId: string; updates: Partial<UserJourney> }
  | { type: 'UPDATE_CONVERSION_STRATEGY'; strategy: Partial<ConversionStrategy> };
```

---

## 3. Serialization & Export Contract (`packages/architecture-blueprint`)

```typescript
export interface IBlueprintSerializer {
  serializeToJson(blueprint: ArchitectureBlueprint, pretty?: boolean): string;
  deserializeFromJson(rawJson: string): ArchitectureBlueprint;
  computeIntegrityHash(blueprint: ArchitectureBlueprint): string;
}
```

