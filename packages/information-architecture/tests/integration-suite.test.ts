import { describe, it, expect } from 'vitest';
import { InformationArchitectureEngine } from '../src/engine/ia-engine.js';
import { BlueprintReviewService } from '../src/review/blueprint-review-service.js';
import { BlueprintVisualizer } from '../src/review/blueprint-visualizer.js';
import type { BusinessProfile } from '@sitespec/business-discovery';

describe('InformationArchitectureEngine End-to-End Suite', () => {
  const engine = new InformationArchitectureEngine();
  const reviewService = new BlueprintReviewService();
  const visualizer = new BlueprintVisualizer();

  const sampleProfile: BusinessProfile = {
    id: '777e4567-e89b-12d3-a456-426614174000',
    schemaVersion: '1.0.0',
    metadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'approved',
      version: 1,
      approval: {
        approvedBy: 'founder@techpulse.io',
        approvedAt: new Date().toISOString()
      }
    },
    overview: {
      name: 'TechPulse Analytics',
      summary: 'AI-driven business analytics and automated reporting for enterprises.',
      industry: 'B2B SaaS',
      businessModel: 'b2b'
    },
    audience: {
      primaryPersona: {
        name: 'VP of Operations',
        description: 'Operations leader managing data pipelines',
        painPoints: ['Manual reporting delays'],
        motivations: ['Real-time visibility']
      },
      secondaryPersonas: [
        {
          name: 'Chief Information Officer',
          description: 'Executive deciding technology stack',
          painPoints: ['Data security and compliance'],
          motivations: ['Unified enterprise stack']
        }
      ],
      geographicFocus: ['Global']
    },
    offerings: {
      services: [],
      products: [
        {
          id: 'prod_core',
          name: 'Enterprise Dashboard',
          description: 'Real-time telemetry and KPI dashboard'
        },
        {
          id: 'prod_copilot',
          name: 'Analytics Copilot',
          description: 'Automated natural language SQL query assistant'
        }
      ],
      primaryCallToAction: {
        label: 'Request Demo',
        actionType: 'demo',
        destinationHint: '/contact'
      }
    },
    locations: {
      type: 'digital_only'
    },
    positioning: {
      uniqueValueProposition: 'Sub-second streaming analytics without data warehouse lock-in.',
      differentiators: ['Instant setup', 'SOC2 Type II certified'],
      brandTone: ['Innovative', 'Enterprise-grade']
    },
    goals: {
      primaryGoal: 'Product Demos',
      secondaryGoals: ['Newsletter subscriptions'],
      leadCapturePreferences: ['Interactive Demo Booking']
    },
    contentPriorities: {
      messagingPillars: ['Security', 'Speed', 'Scalability'],
      keyQuestionsToAnswer: ['How does it connect to our data warehouse?'],
      requiredInformation: ['SOC2 reports', 'Integration specs']
    },
    trustSignals: {
      certifications: ['SOC2 Type II', 'ISO 27001'],
      guaranteesOrCommitments: ['99.99% uptime SLA'],
      socialProofAvailable: ['Over 100 enterprise deployments']
    },
    confidenceReport: {
      overallScore: 98,
      sectionScores: {},
      assumptions: [],
      missingInformation: []
    }
  };

  it('generates a full ArchitectureBlueprint with pages, navigation, journeys, and sections', async () => {
    const blueprint = await engine.generateBlueprint(sampleProfile);

    expect(blueprint.siteName).toBe('TechPulse Analytics');
    expect(blueprint.metadata.status).toBe('draft');

    // Page structure
    expect(blueprint.pages.length).toBeGreaterThanOrEqual(6);
    const homePage = blueprint.pages.find(p => p.archetype === 'home');
    expect(homePage).toBeDefined();
    expect(homePage?.sectionPlans.length).toBeGreaterThan(0);

    // Navigation structure
    expect(blueprint.navigation.primary.items.length).toBeLessThanOrEqual(7);
    const ctaItem = blueprint.navigation.primary.items.find(i => i.style === 'cta_button');
    expect(ctaItem?.label).toBe('Request Demo');

    // User journeys
    expect(blueprint.userJourneys.length).toBe(2);
    expect(blueprint.userJourneys[0].targetPersonaId).toBe('VP of Operations');

    // Conversion Strategy
    expect(blueprint.conversionStrategy.primaryGoal.name).toBe('Request Demo');

    // Formatter visualization
    const formatted = visualizer.formatSitemap(blueprint);
    expect(formatted).toContain('TECHPULSE ANALYTICS');
    expect(formatted).toContain('[PRIMARY NAVIGATION]');
  });

  it('supports interactive human review mutation and formal approval', async () => {
    const blueprint = await engine.generateBlueprint(sampleProfile);

    // Mutation: update primary navigation CTA label
    const mutated = reviewService.mutateBlueprint(blueprint, {
      type: 'UPDATE_NAVIGATION_ITEM',
      menuId: 'primary',
      itemId: 'nav_cta',
      updates: { label: 'Book VIP Demo' }
    });

    const ctaItem = mutated.navigation.primary.items.find(i => i.id === 'nav_cta');
    expect(ctaItem?.label).toBe('Book VIP Demo');

    // Approve blueprint
    const approved = reviewService.approveBlueprint(mutated, {
      approvedBy: 'lead-architect@sitespec.io',
      approvalNotes: 'Reviewed and ready for downstream SiteSpec compilation.'
    });

    expect(approved.metadata.status).toBe('approved');
    expect(approved.metadata.approval?.approvedBy).toBe('lead-architect@sitespec.io');

    // Approved blueprint rejects further mutations
    expect(() => {
      reviewService.mutateBlueprint(approved, {
        type: 'DELETE_PAGE',
        pageId: 'page_privacy'
      });
    }).toThrow(/Cannot mutate an approved architecture blueprint/);
  });
});

