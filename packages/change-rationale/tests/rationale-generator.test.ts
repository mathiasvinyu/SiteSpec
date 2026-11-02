import { describe, it, expect } from 'vitest';
import { ChangeRationaleGenerator } from '../src/rationale-generator.js';

describe('ChangeRationaleGenerator Tests', () => {
  const generator = new ChangeRationaleGenerator();

  it('generates rich, contextual rationale for careers page operation', () => {
    const rationale = generator.generateRationaleForOperation({
      id: 'op_1',
      target: 'architecture.pages',
      action: 'add',
      payload: { id: 'careers', title: 'Careers' }
    });

    expect(rationale.operationId).toBe('op_1');
    expect(rationale.title).toContain('Careers');
    expect(rationale.reason.length).toBeGreaterThan(20);
    expect(rationale.businessDriver).toBeDefined();
    expect(rationale.architecturalPattern).toBeDefined();
  });

  it('generates rich rationale for jobListing entity', () => {
    const rationale = generator.generateRationaleForOperation({
      id: 'op_2',
      target: 'contentModel.entities',
      action: 'add',
      payload: { id: 'jobListing', name: 'Job Listing' }
    });

    expect(rationale.title).toContain('Job Listing');
    expect(rationale.reason).toContain('job postings');
  });

  it('generates rationale for design token modifications', () => {
    const rationale = generator.generateRationaleForOperation({
      id: 'op_3',
      target: 'designSystem.tokens.colors',
      action: 'modify',
      payload: { primary: '#111' }
    });

    expect(rationale.title).toContain('Design System Tokens');
    expect(rationale.businessDriver).toContain('Brand modernization');
  });
});

