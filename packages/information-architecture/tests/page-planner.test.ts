import { describe, it, expect } from 'vitest';
import { PagePlanner } from '../src/planners/page-planner.js';
import type { BusinessProfile } from '@sitespec/business-discovery';

describe('PagePlanner', () => {
  const planner = new PagePlanner();

  const mockLegalProfile: BusinessProfile = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    schemaVersion: '1.0.0',
    metadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'approved',
      version: 1,
      approval: {
        approvedBy: 'partner@vanguardlegal.com',
        approvedAt: new Date().toISOString()
      }
    },
    overview: {
      name: 'Vanguard Legal Partners',
      summary: 'Premier corporate litigation and compliance counsel.',
      industry: 'Legal Practice',
      businessModel: 'professional_services'
    },
    audience: {
      primaryPersona: {
        name: 'General Counsel',
        description: 'In-house legal leader',
        painPoints: ['Regulatory risk'],
        motivations: ['Speed and accuracy']
      },
      secondaryPersonas: [],
      geographicFocus: ['National']
    },
    offerings: {
      services: [
        {
          id: 'svc_litigation',
          name: 'Commercial Litigation',
          description: 'High-stakes dispute resolution'
        },
        {
          id: 'svc_compliance',
          name: 'Regulatory Compliance',
          description: 'SEC and FTC corporate compliance'
        }
      ],
      products: [],
      primaryCallToAction: {
        label: 'Schedule Consultation',
        actionType: 'consultation_booking',
        destinationHint: '/contact'
      }
    },
    locations: {
      type: 'single_location',
      headquarters: {
        city: 'New York',
        stateOrRegion: 'NY'
      }
    },
    positioning: {
      uniqueValueProposition: 'Former DOJ trial attorneys handling high-stakes cases.',
      differentiators: ['Former DOJ prosecutors'],
      brandTone: ['Authoritative', 'Rigorous']
    },
    goals: {
      primaryGoal: 'Lead Generation',
      secondaryGoals: ['Establish thought leadership'],
      leadCapturePreferences: ['Confidential Consultation Form']
    },
    contentPriorities: {
      messagingPillars: ['Practice Areas', 'Case Results'],
      keyQuestionsToAnswer: ['What is the firm track record?'],
      requiredInformation: ['Attorney bios']
    },
    trustSignals: {
      certifications: ['Chambers USA Band 1'],
      guaranteesOrCommitments: [],
      socialProofAvailable: ['Fortune 500 references']
    },
    confidenceReport: {
      overallScore: 95,
      sectionScores: {},
      assumptions: [],
      missingInformation: []
    }
  };

  it('synthesizes a legal practice sitemap with practice areas and case studies', () => {
    const pages = planner.planPages(mockLegalProfile);

    const paths = pages.map(p => p.path);
    expect(paths).toContain('/');
    expect(paths).toContain('/about');
    expect(paths).toContain('/services');
    expect(paths).toContain('/services/commercial-litigation');
    expect(paths).toContain('/services/regulatory-compliance');
    expect(paths).toContain('/case-studies');
    expect(paths).toContain('/contact');
    expect(paths).toContain('/privacy');

    const litigationPage = pages.find(p => p.slug === 'commercial-litigation');
    expect(litigationPage?.parentPageId).toBe('page_services_hub');
  });
});
