import { describe, it, expect } from 'vitest';
import { ArchitectureBlueprintSchema } from '../src/schemas/blueprint.schema.js';
import { BlueprintSerializer } from '../src/serialization/blueprint-serializer.js';

describe('Architecture Blueprint Schemas & Serialization', () => {
  const validBlueprint = {
    metadata: {
      id: 'bp_123',
      version: 1,
      status: 'draft',
      sourceProfileId: 'prof_456',
      sourceProfileVersion: 1,
      sourceProfileHash: 'abc123hash',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      generatorVersion: '1.0.0'
    },
    siteName: 'Apex Advisory',
    industry: 'Professional Services',
    businessModel: 'b2b',
    pages: [
      {
        id: 'page_home',
        title: 'Home',
        slug: '',
        path: '/',
        archetype: 'home',
        descriptionIntent: 'Main landing page',
        targetPersonaIds: ['p1'],
        sectionPlans: [
          {
            id: 'sec_hero',
            archetype: 'hero',
            titleIntent: 'Hero section',
            functionalPurpose: 'Capture interest',
            contentRequirements: [
              { name: 'headline', intentDescription: 'Core value prop', isRequired: true }
            ]
          }
        ]
      },
      {
        id: 'page_contact',
        title: 'Contact',
        slug: 'contact',
        path: '/contact',
        archetype: 'contact',
        descriptionIntent: 'Inquiry and consultation intake',
        targetPersonaIds: ['p1'],
        sectionPlans: []
      }
    ],
    navigation: {
      primary: {
        id: 'primary',
        name: 'Primary Navigation',
        items: [
          {
            id: 'nav_home',
            label: 'Home',
            targetPageId: 'page_home',
            style: 'standard',
            order: 1
          },
          {
            id: 'nav_contact',
            label: 'Contact',
            targetPageId: 'page_contact',
            style: 'cta_button',
            order: 2
          }
        ]
      },
      footer: {
        id: 'footer',
        name: 'Footer Navigation',
        items: [
          {
            id: 'foot_contact',
            label: 'Contact Us',
            targetPageId: 'page_contact',
            style: 'standard',
            order: 1
          }
        ]
      }
    },
    userJourneys: [
      {
        id: 'journey_exec',
        title: 'Executive Advisory Journey',
        targetPersonaId: 'p1',
        entryPageId: 'page_home',
        steps: [
          {
            stepNumber: 1,
            pageId: 'page_home',
            visitorObjective: 'Learn capability',
            keyInformationNeeded: ['Expertise summary']
          },
          {
            stepNumber: 2,
            pageId: 'page_contact',
            visitorObjective: 'Schedule consultation',
            keyInformationNeeded: ['Direct contact info']
          }
        ],
        validationMilestones: ['Understands value proposition'],
        terminalConversionAction: {
          label: 'Book Consultation',
          actionType: 'consultation_booking',
          targetPageId: 'page_contact'
        }
      }
    ],
    conversionStrategy: {
      primaryGoal: {
        id: 'goal_consultation',
        name: 'Book Consultation',
        priority: 'primary',
        actionType: 'consultation_booking',
        targetPageId: 'page_contact',
        description: 'Primary business lead'
      },
      secondaryGoals: [],
      leadCaptureFormIntent: {
        fieldsRequired: ['name', 'email', 'company'],
        purpose: 'Qualify executive inquiries'
      }
    }
  };

  it('validates a valid blueprint schema', () => {
    const parsed = ArchitectureBlueprintSchema.parse(validBlueprint);
    expect(parsed.siteName).toBe('Apex Advisory');
    expect(parsed.pages.length).toBe(2);
  });

  it('serializes and deserializes to JSON roundtrip', () => {
    const serializer = new BlueprintSerializer();
    const json = serializer.serializeToJson(validBlueprint as any);
    const roundtrip = serializer.deserializeFromJson(json);
    expect(roundtrip.siteName).toBe(validBlueprint.siteName);
    expect(roundtrip.pages[0].id).toBe('page_home');
  });

  it('serializes and deserializes to YAML roundtrip', () => {
    const serializer = new BlueprintSerializer();
    const yaml = serializer.serializeToYaml(validBlueprint as any);
    const roundtrip = serializer.deserializeFromYaml(yaml);
    expect(roundtrip.siteName).toBe(validBlueprint.siteName);
  });

  it('computes deterministic integrity hashes', () => {
    const serializer = new BlueprintSerializer();
    const hash1 = serializer.computeIntegrityHash(validBlueprint as any);
    const hash2 = serializer.computeIntegrityHash(validBlueprint as any);
    expect(hash1).toBe(hash2);
    expect(hash1.length).toBe(64);
  });
});

