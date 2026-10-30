import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { BlueprintRepository } from '../src/repository/blueprint-repository.js';
import type { ArchitectureBlueprint } from '../src/schemas/blueprint.schema.js';

describe('BlueprintRepository Persistence', () => {
  const testStorageDir = path.join(process.cwd(), 'tmp-test-blueprints');
  let repo: BlueprintRepository;

  const sampleBlueprint: ArchitectureBlueprint = {
    metadata: {
      id: 'bp_repo_test',
      version: 1,
      status: 'draft',
      sourceProfileId: 'prof_test',
      sourceProfileVersion: 1,
      sourceProfileHash: 'hash123',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      generatorVersion: '1.0.0'
    },
    siteName: 'Veterinary Clinic',
    industry: 'Medical / Healthcare',
    businessModel: 'b2c',
    pages: [
      {
        id: 'page_home',
        title: 'Home',
        slug: '',
        path: '/',
        archetype: 'home',
        descriptionIntent: 'Main',
        targetPersonaIds: [],
        sectionPlans: []
      },
      {
        id: 'page_contact',
        title: 'Contact',
        slug: 'contact',
        path: '/contact',
        archetype: 'contact',
        descriptionIntent: 'Contact',
        targetPersonaIds: [],
        sectionPlans: []
      }
    ],
    navigation: {
      primary: {
        id: 'primary',
        name: 'Primary',
        items: [
          { id: 'nav_home', label: 'Home', targetPageId: 'page_home', style: 'standard', order: 1 }
        ]
      },
      footer: {
        id: 'footer',
        name: 'Footer',
        items: [
          { id: 'foot_contact', label: 'Contact', targetPageId: 'page_contact', style: 'standard', order: 1 }
        ]
      }
    },
    userJourneys: [
      {
        id: 'j1',
        title: 'Pet Care Journey',
        targetPersonaId: 'pet_owner',
        entryPageId: 'page_home',
        steps: [
          { stepNumber: 1, pageId: 'page_home', visitorObjective: 'Find emergency clinic', keyInformationNeeded: [] }
        ],
        validationMilestones: [],
        terminalConversionAction: {
          label: 'Call',
          actionType: 'phone_call',
          targetPageId: 'page_contact'
        }
      }
    ],
    conversionStrategy: {
      primaryGoal: {
        id: 'g1',
        name: 'Emergency Call',
        priority: 'primary',
        actionType: 'phone_call',
        targetPageId: 'page_contact',
        description: 'Direct call'
      },
      secondaryGoals: [],
      leadCaptureFormIntent: {
        fieldsRequired: ['phone'],
        purpose: 'Callback'
      }
    }
  };

  beforeEach(() => {
    if (fs.existsSync(testStorageDir)) {
      fs.rmSync(testStorageDir, { recursive: true, force: true });
    }
    repo = new BlueprintRepository({ storageDir: testStorageDir });
  });

  afterEach(() => {
    if (fs.existsSync(testStorageDir)) {
      fs.rmSync(testStorageDir, { recursive: true, force: true });
    }
  });

  it('saves and loads the latest blueprint', () => {
    repo.save(sampleBlueprint);
    const loaded = repo.load('bp_repo_test');
    expect(loaded.metadata.id).toBe('bp_repo_test');
    expect(loaded.siteName).toBe('Veterinary Clinic');
  });

  it('saves and loads specific versions', () => {
    repo.save(sampleBlueprint);

    const version2: ArchitectureBlueprint = {
      ...sampleBlueprint,
      metadata: {
        ...sampleBlueprint.metadata,
        version: 2
      },
      siteName: 'Veterinary Clinic & Hospital'
    };
    repo.save(version2);

    const v1 = repo.load('bp_repo_test', 1);
    const v2 = repo.load('bp_repo_test', 2);
    const latest = repo.load('bp_repo_test');

    expect(v1.siteName).toBe('Veterinary Clinic');
    expect(v2.siteName).toBe('Veterinary Clinic & Hospital');
    expect(latest.siteName).toBe('Veterinary Clinic & Hospital');
  });

  it('deletes blueprint versions and pointers', () => {
    repo.save(sampleBlueprint);
    repo.delete('bp_repo_test');
    expect(() => repo.load('bp_repo_test')).toThrow();
  });
});

