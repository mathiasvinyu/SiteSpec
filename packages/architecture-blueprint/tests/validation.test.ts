import { describe, it, expect } from 'vitest';
import { BlueprintValidator } from '../src/validation/blueprint-validator.js';

describe('BlueprintValidator Rules', () => {
  const validator = new BlueprintValidator();

  const baseBlueprint = {
    metadata: {
      id: 'bp_val_test',
      version: 1,
      status: 'draft',
      sourceProfileId: 'prof_1',
      sourceProfileVersion: 1,
      sourceProfileHash: 'hash',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      generatorVersion: '1.0.0'
    },
    siteName: 'Test Firm',
    industry: 'Legal',
    businessModel: 'professional_services',
    pages: [
      {
        id: 'page_home',
        title: 'Home',
        slug: '',
        path: '/',
        archetype: 'home',
        descriptionIntent: 'Main entry',
        targetPersonaIds: [],
        sectionPlans: []
      },
      {
        id: 'page_services',
        title: 'Services',
        slug: 'services',
        path: '/services',
        archetype: 'services_hub',
        descriptionIntent: 'List of practice areas',
        targetPersonaIds: [],
        sectionPlans: []
      },
      {
        id: 'page_contact',
        title: 'Contact',
        slug: 'contact',
        path: '/contact',
        archetype: 'contact',
        descriptionIntent: 'Contact us',
        targetPersonaIds: [],
        sectionPlans: []
      }
    ],
    navigation: {
      primary: {
        id: 'primary',
        name: 'Primary',
        items: [
          { id: 'n1', label: 'Home', targetPageId: 'page_home', style: 'standard', order: 1 },
          { id: 'n2', label: 'Services', targetPageId: 'page_services', style: 'standard', order: 2 },
          { id: 'n3', label: 'Contact', targetPageId: 'page_contact', style: 'cta_button', order: 3 }
        ]
      },
      footer: {
        id: 'footer',
        name: 'Footer',
        items: [
          { id: 'f1', label: 'Contact', targetPageId: 'page_contact', style: 'standard', order: 1 }
        ]
      }
    },
    userJourneys: [
      {
        id: 'j1',
        title: 'Main Client Journey',
        targetPersonaId: 'p_client',
        entryPageId: 'page_home',
        steps: [
          { stepNumber: 1, pageId: 'page_home', visitorObjective: 'Overview', keyInformationNeeded: [] },
          { stepNumber: 2, pageId: 'page_services', visitorObjective: 'Review practice', keyInformationNeeded: [] },
          { stepNumber: 3, pageId: 'page_contact', visitorObjective: 'Reach out', keyInformationNeeded: [] }
        ],
        validationMilestones: [],
        terminalConversionAction: {
          label: 'Contact',
          actionType: 'consultation_booking',
          targetPageId: 'page_contact'
        }
      }
    ],
    conversionStrategy: {
      primaryGoal: {
        id: 'goal_main',
        name: 'Initial Consultation',
        priority: 'primary',
        actionType: 'consultation_booking',
        targetPageId: 'page_contact',
        description: 'Main inquiry'
      },
      secondaryGoals: [],
      leadCaptureFormIntent: {
        fieldsRequired: ['name', 'email'],
        purpose: 'Intake'
      }
    }
  };

  it('passes validation for a structurally and referentially sound blueprint', () => {
    const report = validator.validate(baseBlueprint);
    expect(report.isValid).toBe(true);
    expect(report.errors).toHaveLength(0);
  });

  it('fails when navigation item references non-existent page', () => {
    const invalidBp = JSON.parse(JSON.stringify(baseBlueprint));
    invalidBp.navigation.primary.items[1].targetPageId = 'page_ghost';

    const report = validator.validate(invalidBp);
    expect(report.isValid).toBe(false);
    expect(report.errors.some(e => e.code === 'ERR_REF_NAV_TARGET_NOT_FOUND')).toBe(true);
  });

  it('fails when user journey step references non-existent page', () => {
    const invalidBp = JSON.parse(JSON.stringify(baseBlueprint));
    invalidBp.userJourneys[0].steps[1].pageId = 'page_missing';

    const report = validator.validate(invalidBp);
    expect(report.isValid).toBe(false);
    expect(report.errors.some(e => e.code === 'ERR_REF_JOURNEY_STEP_NOT_FOUND')).toBe(true);
  });

  it('fails when duplicate page paths or ids are present', () => {
    const invalidBp = JSON.parse(JSON.stringify(baseBlueprint));
    invalidBp.pages.push({
      id: 'page_dup',
      title: 'Dup',
      slug: 'services',
      path: '/services', // duplicate path
      archetype: 'about',
      descriptionIntent: 'dup',
      targetPersonaIds: [],
      sectionPlans: []
    });

    const report = validator.validate(invalidBp);
    expect(report.isValid).toBe(false);
    expect(report.errors.some(e => e.code === 'ERR_HIERARCHY_DUPLICATE_PATH')).toBe(true);
  });

  it('fails when primary navigation exceeds 7 root items', () => {
    const invalidBp = JSON.parse(JSON.stringify(baseBlueprint));
    for (let i = 4; i <= 9; i++) {
      invalidBp.navigation.primary.items.push({
        id: `n_${i}`,
        label: `Item ${i}`,
        targetPageId: 'page_home',
        style: 'standard',
        order: i
      });
    }

    const report = validator.validate(invalidBp);
    expect(report.isValid).toBe(false);
    expect(report.errors.some(e => e.code === 'ERR_NAV_PRIMARY_LIMIT_EXCEEDED')).toBe(true);
  });
});

