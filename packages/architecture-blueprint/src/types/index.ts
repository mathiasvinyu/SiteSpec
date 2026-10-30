export type {
  BlueprintStatus,
  BlueprintApproval,
  BlueprintMetadata
} from '../schemas/metadata.schema.js';

export type {
  SectionArchetype,
  SectionContentRequirement,
  SectionCtaBinding,
  SectionPlan
} from '../schemas/section.schema.js';

export type {
  PageArchetype,
  PageDefinition
} from '../schemas/page.schema.js';

export type {
  NavigationItemStyle,
  NavigationItem,
  NavigationMenu,
  NavigationArchitecture
} from '../schemas/navigation.schema.js';

export type {
  JourneyStep,
  TerminalConversionAction,
  UserJourney
} from '../schemas/journey.schema.js';

export type {
  ConversionGoalPriority,
  ConversionGoal,
  LeadCaptureFormIntent,
  ConversionStrategy
} from '../schemas/conversion.schema.js';

export type {
  ArchitectureBlueprint
} from '../schemas/blueprint.schema.js';

export interface ValidationDiagnostic {
  severity: 'error' | 'warning';
  path: string;
  message: string;
  code: string;
}

export interface ValidationReport {
  isValid: boolean;
  errors: ValidationDiagnostic[];
  warnings: ValidationDiagnostic[];
}

