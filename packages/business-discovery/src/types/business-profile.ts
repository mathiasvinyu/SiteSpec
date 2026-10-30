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

export type ImportanceLevel = 'critical' | 'recommended' | 'nice_to_have';

export interface ProfileMetadata {
  createdAt: string;
  updatedAt: string;
  status: ProfileStatus;
  version: number;
  approval?: {
    approvedBy: string;
    approvedAt: string;
    approvalNotes?: string;
  };
}

export interface BusinessOverview {
  name: string;
  tagline?: string;
  summary: string;
  industry: string;
  businessModel: BusinessModel;
  foundedYear?: number;
  sizeIndicator?: 'solo' | 'small_team' | 'mid_market' | 'enterprise';
}

export interface Persona {
  name: string;
  description: string;
  painPoints: string[];
  motivations: string[];
}

export interface AudienceDefinition {
  primaryPersona: Persona;
  secondaryPersonas: Persona[];
  geographicFocus: string[];
}

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  targetAudience?: string;
  valueProposition?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  description: string;
  valueProposition?: string;
}

export interface CallToAction {
  label: string;
  actionType:
    | 'consultation_booking'
    | 'contact_form'
    | 'quote_request'
    | 'demo'
    | 'purchase'
    | 'phone_call';
  destinationHint: string;
}

export interface OfferingCatalog {
  services: ServiceItem[];
  products: ProductItem[];
  primaryCallToAction?: CallToAction;
}

export interface AddressSummary {
  street?: string;
  city?: string;
  stateOrRegion?: string;
  postalCode?: string;
  country?: string;
}

export interface LocationScope {
  type: 'digital_only' | 'single_location' | 'multi_location' | 'hybrid';
  headquarters?: AddressSummary;
  serviceArea?: string;
  physicalAddresses?: AddressSummary[];
}

export interface BrandPositioning {
  uniqueValueProposition: string;
  differentiators: string[];
  brandTone: string[];
  competitorsContext?: string;
}

export interface WebsiteGoals {
  primaryGoal: string;
  secondaryGoals: string[];
  leadCapturePreferences: string[];
}

export interface ContentPriorities {
  messagingPillars: string[];
  keyQuestionsToAnswer: string[];
  requiredInformation: string[];
}

export interface TrustSignals {
  certifications: string[];
  guaranteesOrCommitments: string[];
  socialProofAvailable: string[];
}

export interface AssumptionRecord {
  id: string;
  section: string;
  field: string;
  assumedValue?: unknown;
  rationale: string;
  verified: boolean;
}

export interface GapRecord {
  id: string;
  section: string;
  field: string;
  importance: ImportanceLevel;
  impactDescription: string;
}

export interface ConfidenceReport {
  overallScore: number;
  sectionScores: Record<string, number>;
  assumptions: AssumptionRecord[];
  missingInformation: GapRecord[];
}

export interface BusinessProfile {
  id: string;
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

