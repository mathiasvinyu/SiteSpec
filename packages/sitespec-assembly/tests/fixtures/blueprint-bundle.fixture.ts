import type { BusinessProfile } from '@sitespec/business-discovery';
import type { ArchitectureBlueprint } from '@sitespec/architecture-blueprint/schemas';
import type { ContentModelBlueprint } from '@sitespec/content-blueprint/types';
import type { DesignSystemBlueprint } from '@sitespec/design-blueprint/schemas';
import type { BlueprintBundle } from '../../src/types/bundle.js';

export function createValidBundleFixture(): BlueprintBundle {
  const businessProfile: BusinessProfile = {
    metadata: {
      profileId: 'bp-veridian-001',
      version: 1,
      createdAt: '2026-10-31T08:00:00.000Z',
      updatedAt: '2026-10-31T08:30:00.000Z',
      status: 'approved',
      author: {
        type: 'human',
        identifier: 'Jane Architect',
      },
      approval: {
        approvedBy: 'Jane Architect',
        approvedAt: '2026-10-31T08:30:00.000Z',
      },
    },
    overview: {
      name: 'Veridian Peak Advisory',
      tagline: 'Engineering Net-Zero Industrial Resilience',
      missionStatement: 'Empowering heavy industries with turnkey decarbonization and microgrids.',
      industry: 'Professional Services & Clean Energy',
      businessModel: 'b2b',
      targetAudiences: [
        {
          id: 'industrial-executives',
          name: 'VP of Operations',
          description: 'Industrial decision makers looking for decarbonization ROI',
          painPoints: ['High energy tariffs', 'Tight regulatory mandates'],
          decisionFactors: ['ROI guarantees', 'Regulatory compliance'],
        },
      ],
      geographicScope: {
        primaryRegion: 'United Kingdom & Europe',
        countries: ['GB', 'DE', 'FR'],
      },
    },
    identity: {
      brandVoice: {
        adjectives: ['Authoritative', 'Technical', 'Reliable'],
        description: 'Rigorous engineering consultancy tone',
      },
      positioningStatement: 'The premier engineering consultancy for industrial energy transition.',
      valuePropositions: [
        {
          statement: 'Guaranteed 25% thermal efficiency boost within 18 months',
          targetAudienceId: 'industrial-executives',
        },
      ],
    },
    offerings: {
      services: [
        {
          name: 'Industrial Microgrids',
          description: 'Turnkey microgrid and thermal recovery engineering.',
          targetAudienceIds: ['industrial-executives'],
        },
      ],
      products: [],
      primaryCallToAction: {
        label: 'Schedule Discovery Assessment',
        targetIntent: 'contact',
      },
    },
    credibility: {
      proofPoints: ['Over 120 megawatts engineered across 45 manufacturing sites'],
      certifications: ['ISO 50001 Certified Lead Energy Assessor'],
    },
    operationalContext: {
      contactChannels: {
        primaryEmail: 'info@veridianpeak.example.com',
        primaryPhone: '+44 20 7946 0991',
      },
      languages: {
        primary: 'en-GB',
        supported: ['en-GB'],
      },
    },
    confidenceReport: {
      overallScore: 98,
      sectionScores: {
        overview: 100,
        identity: 95,
        offerings: 100,
        credibility: 95,
        operationalContext: 100,
      },
      missingInformation: [],
      evaluatedAt: '2026-10-31T08:30:00.000Z',
    },
  };

  const architectureBlueprint: ArchitectureBlueprint = {
    metadata: {
      id: 'ab-veridian-001',
      version: 1,
      status: 'approved',
      sourceProfileId: 'bp-veridian-001',
      sourceProfileVersion: 1,
      sourceProfileHash: 'sha256-dummy-hash',
      createdAt: '2026-10-31T08:35:00.000Z',
      updatedAt: '2026-10-31T08:35:00.000Z',
      generatorVersion: '1.0.0',
    },
    siteName: 'Veridian Peak Advisory',
    industry: 'Professional Services & Clean Energy',
    businessModel: 'b2b',
    pages: [
      {
        id: 'page-home',
        title: 'Home',
        slug: '',
        path: '/',
        archetype: 'home',
        descriptionIntent: 'Main landing page for industrial executives',
        targetPersonaIds: ['industrial-executives'],
        sectionPlans: [
          {
            id: 'sec-hero',
            archetype: 'hero',
            titleIntent: 'Hero section',
            functionalPurpose: 'Introduce core value proposition and primary CTA',
            contentRequirements: [
              { name: 'headline', intentDescription: 'Core value proposition', isRequired: true },
            ],
            dataBinding: {
              contentType: 'service',
              query: 'featured=true',
            },
          },
        ],
      },
      {
        id: 'page-contact',
        title: 'Contact',
        slug: 'contact',
        path: '/contact',
        archetype: 'contact',
        descriptionIntent: 'Consultation intake and discovery booking',
        targetPersonaIds: ['industrial-executives'],
        sectionPlans: [],
      },
    ],
    navigation: {
      primary: {
        id: 'nav-primary',
        name: 'Primary Navigation',
        items: [
          {
            id: 'nav-home',
            label: 'Home',
            targetType: 'page',
            targetId: 'page-home',
            order: 1,
          },
          {
            id: 'nav-contact',
            label: 'Contact',
            targetType: 'page',
            targetId: 'page-contact',
            order: 2,
          },
        ],
      },
    },
    journeys: [
      {
        id: 'journey-discovery',
        name: 'Discovery Consultation Intake',
        personaId: 'industrial-executives',
        goalIntent: 'Schedule technical assessment',
        steps: [
          { pageId: 'page-home', actionDescription: 'Reviews value proposition' },
          { pageId: 'page-contact', actionDescription: 'Submits consultation request' },
        ],
      },
    ],
    conversionGoals: [
      {
        id: 'goal-consultation',
        name: 'Consultation Request',
        pageId: 'page-contact',
        type: 'form_submission',
        priority: 'primary',
      },
    ],
  };

  const contentModelBlueprint: ContentModelBlueprint = {
    blueprint_version: '1.0.0',
    metadata: {
      site_id: 'site-veridian-001',
      business_profile_id: 'bp-veridian-001',
      architecture_blueprint_id: 'ab-veridian-001',
      created_at: '2026-10-31T08:40:00.000Z',
      updated_at: '2026-10-31T08:40:00.000Z',
      engine_version: '1.0.0',
    },
    status: 'approved',
    entities: [
      {
        name: 'service',
        display_name: 'Service',
        plural_name: 'Services',
        description: 'Engineering consultancy offerings',
        is_reusable: true,
        primary_field: 'title',
        fields: [
          {
            key: 'title',
            label: 'Title',
            field_type: 'string',
            is_required: true,
          },
          {
            key: 'summary',
            label: 'Summary',
            field_type: 'text',
            is_required: true,
          },
        ],
        derived_from: 'business_profile',
      },
    ],
    relationships: [],
    taxonomies: [],
    global_settings: {
      company_profile: {
        legal_name: 'Veridian Peak Advisory Ltd',
      },
      contact_channels: {
        primary_email: 'info@veridianpeak.example.com',
        primary_phone: '+44 20 7946 0991',
      },
      social_profiles: [],
      operating_locations: [],
      seo_defaults: {
        meta_title_template: '%s | Veridian Peak Advisory',
        meta_description: 'Turnkey decarbonization and microgrids for heavy industry.',
      },
    },
  };

  const designSystemBlueprint: DesignSystemBlueprint = {
    schemaVersion: '1.0.0',
    id: 'ds-veridian-001',
    metadata: {
      name: 'Veridian Peak Design System',
      sourceBusinessProfileId: 'bp-veridian-001',
      sourceArchitectureBlueprintId: 'ab-veridian-001',
      sourceContentModelBlueprintId: 'cb-veridian-001',
      createdAt: '2026-10-31T08:45:00.000Z',
      updatedAt: '2026-10-31T08:45:00.000Z',
      generatorVersion: '1.0.0',
    },
    brandPersonality: {
      primaryTraits: ['authoritative', 'technical', 'reliable'],
      brandVoice: {
        adjectives: ['Rigorous', 'Quantitative', 'Decisive'],
        toneDescription: 'Industrial engineering authority',
        targetAudienceResonance: 'Speaks the financial and technical language of plant directors',
      },
      designPrinciples: [
        {
          title: 'Precision First',
          statement: 'Data clarity supersedes aesthetic ornamentation.',
          implication: 'Structured typography, clear grids, zero fluff.',
        },
      ],
      selectionRationale: 'Matches mission-critical energy engineering.',
    },
    visualDirection: {
      style: 'corporate-clean',
      density: 'comfortable',
      visualRhythm: {
        baselineGridUnit: 8,
        verticalSpacingPreference: 'balanced',
      },
      surfacePhilosophy: {
        useElevation: true,
        useBorders: true,
        useGlassmorphism: false,
        contrastPreference: 'high',
      },
      rationale: 'High legibility and structured technical layouts.',
    },
    tokens: {
      colors: {
        palette: {
          primary: {
            base: { hex: '#0B2240', role: 'brand-primary' },
            contrastText: { hex: '#FFFFFF', role: 'brand-primary-contrast' },
          },
          secondary: {
            base: { hex: '#008060', role: 'brand-secondary' },
            contrastText: { hex: '#FFFFFF', role: 'brand-secondary-contrast' },
          },
          accent: {
            base: { hex: '#F49342', role: 'brand-accent' },
            contrastText: { hex: '#000000', role: 'brand-accent-contrast' },
          },
          neutral: {
            background: { hex: '#F9FAFB', role: 'bg-page' },
            surface: { hex: '#FFFFFF', role: 'bg-surface' },
            textPrimary: { hex: '#111827', role: 'text-primary' },
            textSecondary: { hex: '#4B5563', role: 'text-secondary' },
            border: { hex: '#E5E7EB', role: 'border-subtle' },
          },
        },
      },
      typography: {
        fontFamilies: {
          display: { name: 'Inter', fallback: ['sans-serif'] },
          body: { name: 'Inter', fallback: ['sans-serif'] },
          mono: { name: 'JetBrains Mono', fallback: ['monospace'] },
        },
        scale: {
          baseSize: 16,
          ratio: 1.25,
        },
      },
      spacing: {
        baseUnit: 8,
        scale: [4, 8, 16, 24, 32, 48, 64],
      },
      radii: {
        none: 0,
        sm: 4,
        md: 8,
        lg: 16,
        full: 9999,
      },
      shadows: {
        none: 'none',
        sm: '0 1px 2px rgba(0,0,0,0.05)',
        md: '0 4px 6px rgba(0,0,0,0.1)',
        lg: '0 10px 15px rgba(0,0,0,0.1)',
      },
      breakpoints: {
        mobile: 640,
        tablet: 768,
        desktop: 1024,
        wide: 1280,
      },
    },
    componentGuidance: {
      buttons: { defaultRadius: 'md', style: 'filled' },
      cards: { elevation: 'sm', border: true },
      inputs: { style: 'outlined', density: 'comfortable' },
    },
    accessibility: {
      targetStandard: 'WCAG_2.1_AA',
      contrastCheckResults: {
        overallCompliant: true,
        pairsChecked: 4,
        failingPairs: [],
      },
      minimumBodyFontSize: 16,
      focusRingVisible: true,
    },
  };

  return {
    businessProfile,
    architectureBlueprint,
    contentModelBlueprint,
    designSystemBlueprint,
    metadata: {
      bundleId: 'bundle-test-001',
      createdAt: '2026-10-31T08:45:00.000Z',
      sourceLocations: {
        businessProfile: '/tests/fixtures/bp.json',
        architectureBlueprint: '/tests/fixtures/ab.json',
        contentModelBlueprint: '/tests/fixtures/cb.json',
        designSystemBlueprint: '/tests/fixtures/ds.json',
      },
      versions: {
        businessProfile: '1.0.0',
        architectureBlueprint: '1.0.0',
        contentModelBlueprint: '1.0.0',
        designSystemBlueprint: '1.0.0',
      },
    },
  };
}

