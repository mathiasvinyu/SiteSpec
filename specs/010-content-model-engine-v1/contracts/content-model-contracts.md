# Interface Contracts: Content Model Engine v1

## 1. Engine Generation Interface

The core generation pipeline consumes an approved `BusinessProfile` and `ArchitectureBlueprint` and returns a validated `ContentModelBlueprint`.

```typescript
export interface ContentModelEngineOptions {
  strictValidation?: boolean;
  deterministicSeed?: string;
  enableTaxonomySeedTerms?: boolean;
}

export interface IContentModelEngine {
  /**
   * Generates a draft ContentModelBlueprint from business discovery and architecture assets.
   */
  generate(
    businessProfile: BusinessProfile,
    architectureBlueprint: ArchitectureBlueprint,
    options?: ContentModelEngineOptions
  ): Promise<ContentModelBlueprint>;
}
```

---

## 2. Planning Sub-Engine Interfaces

### 2.1 Entity Planner (`IEntityPlanner`)

Analyzes pages, sections, and business profile services/products to propose domain entities.

```typescript
export interface EntityPlanningContext {
  businessProfile: BusinessProfile;
  architectureBlueprint: ArchitectureBlueprint;
}

export interface IEntityPlanner {
  planEntities(context: EntityPlanningContext): Promise<ContentEntity[]>;
}
```

### 2.2 Field Planner (`IFieldPlanner`)

Determines appropriate typed fields and validation constraints for each discovered entity.

```typescript
export interface FieldPlanningContext {
  entity: Partial<ContentEntity>;
  businessProfile: BusinessProfile;
  relatedPages: ArchitecturePage[];
  relatedSections: PageSectionPlan[];
}

export interface IFieldPlanner {
  planFields(context: FieldPlanningContext): Promise<ContentField[]>;
}
```

### 2.3 Relationship Planner (`IRelationshipPlanner`)

Detects cross-entity references and cardinality across user journeys and page plans.

```typescript
export interface IRelationshipPlanner {
  planRelationships(
    entities: ContentEntity[],
    architectureBlueprint: ArchitectureBlueprint
  ): Promise<ContentRelationship[]>;
}
```

### 2.4 Taxonomy Planner (`ITaxonomyPlanner`)

Formulates categories and tags linked to entities based on business categories and content volume.

```typescript
export interface ITaxonomyPlanner {
  planTaxonomies(
    entities: ContentEntity[],
    businessProfile: BusinessProfile
  ): Promise<ContentTaxonomy[]>;
}
```

### 2.5 Global Settings Planner (`IGlobalSettingsPlanner`)

Extracts sitewide constants, branding metadata, communication channels, and SEO defaults.

```typescript
export interface IGlobalSettingsPlanner {
  planGlobalSettings(
    businessProfile: BusinessProfile,
    architectureBlueprint: ArchitectureBlueprint
  ): Promise<GlobalSettingsDefinition>;
}
```

### 2.6 Content Reuse Planner (`IContentReusePlanner`)

Scans architecture page sections to detect duplicated structural intents and build reusable content blocks.

```typescript
export interface IContentReusePlanner {
  planReusableContent(
    entities: ContentEntity[],
    architectureBlueprint: ArchitectureBlueprint
  ): Promise<ReusableContentBlock[]>;
}
```

---

## 3. Validation Contract

Two-tier validation interface providing syntactic and semantic referential verification.

```typescript
export interface ValidationError {
  path: string;
  message: string;
  code: 'SYNTACTIC_ERROR' | 'DANGLING_RELATIONSHIP' | 'ORPHAN_TAXONOMY' | 'INVALID_FIELD' | 'DUPLICATE_KEY';
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: string[];
}

export interface IContentBlueprintValidator {
  validate(blueprint: unknown): ValidationResult;
  assertValid(blueprint: unknown): asserts blueprint is ContentModelBlueprint;
}
```

---

## 4. Review & State Management Contract

Manages human inspection, mutation, and cryptographic signing during the review lifecycle.

```typescript
export interface EntityMutation {
  add?: ContentEntity[];
  update?: Partial<ContentEntity>[];
  remove?: string[]; // entity names
}

export interface FieldMutation {
  entityName: string;
  add?: ContentField[];
  update?: Partial<ContentField>[];
  remove?: string[]; // field keys
}

export interface RelationshipMutation {
  add?: ContentRelationship[];
  remove?: string[]; // relationship_ids
}

export interface IContentModelReviewService {
  submitForReview(blueprintId: string, actor: string): Promise<ContentModelBlueprint>;
  requestChanges(blueprintId: string, actor: string, notes: string): Promise<ContentModelBlueprint>;
  mutateEntities(blueprintId: string, mutation: EntityMutation): Promise<ContentModelBlueprint>;
  mutateFields(blueprintId: string, mutation: FieldMutation): Promise<ContentModelBlueprint>;
  mutateRelationships(blueprintId: string, mutation: RelationshipMutation): Promise<ContentModelBlueprint>;
  approve(blueprintId: string, actor: string, notes?: string): Promise<ContentModelBlueprint>;
}
```

