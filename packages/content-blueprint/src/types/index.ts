export type {
  CanonicalFieldType,
  SelectOption,
  FieldValidationRules,
} from '../schemas/field-types.schema.js';

export type {
  ContentField,
} from '../schemas/field.schema.js';

export type {
  ContentEntity,
  EntityProvenance,
} from '../schemas/entity.schema.js';

export type {
  ContentRelationship,
  CardinalityType,
  DeleteBehavior,
} from '../schemas/relationship.schema.js';

export type {
  ContentTaxonomy,
  TaxonomyType,
  TaxonomyTerm,
} from '../schemas/taxonomy.schema.js';

export type {
  GlobalSettingsDefinition,
} from '../schemas/global-settings.schema.js';

export type {
  ReusableContentBlock,
} from '../schemas/reusable.schema.js';

export type {
  BlueprintMetadata,
  BlueprintStatus,
  ReviewRecord,
  ReviewAction,
} from '../schemas/metadata.schema.js';

export type {
  ContentModelBlueprint,
} from '../schemas/blueprint.schema.js';

export interface ValidationError {
  path: string;
  message: string;
  code:
    | 'SYNTACTIC_ERROR'
    | 'DANGLING_RELATIONSHIP'
    | 'ORPHAN_TAXONOMY'
    | 'INVALID_FIELD'
    | 'DUPLICATE_KEY'
    | 'LEAKAGE_DETECTED';
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: string[];
}

