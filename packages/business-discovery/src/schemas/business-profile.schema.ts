import { z } from 'zod';

export const BusinessModelSchema = z.enum([
  'b2b',
  'b2c',
  'b2b2c',
  'nonprofit',
  'marketplace',
  'professional_services',
  'retail',
  'other'
]);

export const ProfileStatusSchema = z.enum(['draft', 'under_review', 'approved']);

export const ImportanceLevelSchema = z.enum(['critical', 'recommended', 'nice_to_have']);

export const ProfileMetadataSchema = z.object({
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  status: ProfileStatusSchema,
  version: z.number().int().min(1),
  approval: z
    .object({
      approvedBy: z.string().min(1),
      approvedAt: z.string().datetime(),
      approvalNotes: z.string().optional()
    })
    .optional()
});

export const BusinessOverviewSchema = z.object({
  name: z.string().min(1, 'Business name is required'),
  tagline: z.string().optional(),
  summary: z.string().min(1, 'Business summary is required'),
  industry: z.string().min(1, 'Industry is required'),
  businessModel: BusinessModelSchema,
  foundedYear: z.number().int().min(1800).max(2100).optional(),
  sizeIndicator: z.enum(['solo', 'small_team', 'mid_market', 'enterprise']).optional()
});

export const PersonaSchema = z.object({
  name: z.string().min(1, 'Persona name is required'),
  description: z.string().min(1, 'Persona description is required'),
  painPoints: z.array(z.string()).default([]),
  motivations: z.array(z.string()).default([])
});

export const AudienceDefinitionSchema = z.object({
  primaryPersona: PersonaSchema,
  secondaryPersonas: z.array(PersonaSchema).default([]),
  geographicFocus: z.array(z.string()).default([])
});

export const ServiceItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, 'Service name is required'),
  description: z.string().min(1, 'Service description is required'),
  targetAudience: z.string().optional(),
  valueProposition: z.string().optional()
});

export const ProductItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, 'Product name is required'),
  description: z.string().min(1, 'Product description is required'),
  valueProposition: z.string().optional()
});

export const CallToActionSchema = z.object({
  label: z.string().min(1, 'CTA label is required'),
  actionType: z.enum([
    'consultation_booking',
    'contact_form',
    'quote_request',
    'demo',
    'purchase',
    'phone_call'
  ]),
  destinationHint: z.string().min(1, 'Destination hint is required')
});

export const OfferingCatalogSchema = z
  .object({
    services: z.array(ServiceItemSchema).default([]),
    products: z.array(ProductItemSchema).default([]),
    primaryCallToAction: CallToActionSchema.optional()
  })
  .refine(
    (catalog) => catalog.services.length > 0 || catalog.products.length > 0,
    {
      message: 'Offering catalog must include at least one service or product',
      path: ['services']
    }
  );

export const AddressSummarySchema = z.object({
  street: z.string().optional(),
  city: z.string().optional(),
  stateOrRegion: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional()
});

export const LocationScopeSchema = z.object({
  type: z.enum(['digital_only', 'single_location', 'multi_location', 'hybrid']),
  headquarters: AddressSummarySchema.optional(),
  serviceArea: z.string().optional(),
  physicalAddresses: z.array(AddressSummarySchema).optional()
});

export const BrandPositioningSchema = z.object({
  uniqueValueProposition: z.string().min(1, 'UVP is required'),
  differentiators: z.array(z.string()).default([]),
  brandTone: z.array(z.string()).default([]),
  competitorsContext: z.string().optional()
});

export const WebsiteGoalsSchema = z.object({
  primaryGoal: z.string().min(1, 'Primary goal is required'),
  secondaryGoals: z.array(z.string()).default([]),
  leadCapturePreferences: z.array(z.string()).default([])
});

export const ContentPrioritiesSchema = z.object({
  messagingPillars: z.array(z.string()).default([]),
  keyQuestionsToAnswer: z.array(z.string()).default([]),
  requiredInformation: z.array(z.string()).default([])
});

export const TrustSignalsSchema = z.object({
  certifications: z.array(z.string()).default([]),
  guaranteesOrCommitments: z.array(z.string()).default([]),
  socialProofAvailable: z.array(z.string()).default([])
});

export const AssumptionRecordSchema = z.object({
  id: z.string().min(1),
  section: z.string().min(1),
  field: z.string().min(1),
  assumedValue: z.unknown().optional(),
  rationale: z.string().min(1),
  verified: z.boolean().default(false)
});

export const GapRecordSchema = z.object({
  id: z.string().min(1),
  section: z.string().min(1),
  field: z.string().min(1),
  importance: ImportanceLevelSchema,
  impactDescription: z.string().min(1)
});

export const ConfidenceReportSchema = z.object({
  overallScore: z.number().min(0).max(100),
  sectionScores: z.record(z.number().min(0).max(100)),
  assumptions: z.array(AssumptionRecordSchema).default([]),
  missingInformation: z.array(GapRecordSchema).default([])
});

export const BusinessProfileSchema = z
  .object({
    id: z.string().uuid(),
    schemaVersion: z.literal('1.0.0'),
    metadata: ProfileMetadataSchema,
    overview: BusinessOverviewSchema,
    audience: AudienceDefinitionSchema,
    offerings: OfferingCatalogSchema,
    locations: LocationScopeSchema,
    positioning: BrandPositioningSchema,
    goals: WebsiteGoalsSchema,
    contentPriorities: ContentPrioritiesSchema,
    trustSignals: TrustSignalsSchema,
    confidenceReport: ConfidenceReportSchema
  })
  .refine(
    (profile) => {
      // If approved, metadata.approval must be populated and no critical gaps exist
      if (profile.metadata.status === 'approved') {
        if (!profile.metadata.approval || !profile.metadata.approval.approvedBy) {
          return false;
        }
        const hasCriticalGap = profile.confidenceReport.missingInformation.some(
          (gap) => gap.importance === 'critical'
        );
        if (hasCriticalGap) {
          return false;
        }
      }
      return true;
    },
    {
      message: 'Approved profile requires approvedBy metadata and zero critical missing information gaps',
      path: ['metadata', 'status']
    }
  );

export type BusinessProfileInput = z.input<typeof BusinessProfileSchema>;
export type BusinessProfileOutput = z.output<typeof BusinessProfileSchema>;

