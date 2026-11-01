import { describe, it, expect } from 'vitest';
import { ChangeClassifier, SummaryGenerator } from '../../packages/change-analysis/src/index.js';

describe('ChangeClassifier & Semantic Change Types', () => {
  const classifier = new ChangeClassifier();

  it('classifies Content Model entity and field changes correctly', () => {
    const contentA = {
      entities: [
        {
          name: 'TeamMember',
          fields: [
            { name: 'name', type: 'string' },
            { name: 'twitter', type: 'string' }
          ]
        }
      ]
    };

    const contentB = {
      entities: [
        {
          name: 'TeamMember',
          fields: [
            { name: 'name', type: 'string' },
            { name: 'linkedIn', type: 'string' } // added
            // twitter removed
          ]
        },
        {
          name: 'JobPosition', // added entity
          fields: [{ name: 'title', type: 'string' }]
        }
      ]
    };

    const changes = classifier.classify(contentA, contentB, 'CONTENT');
    expect(changes.some(c => c.type === 'ADDED' && c.identifier === 'JobPosition')).toBe(true);
    expect(changes.some(c => c.type === 'ADDED' && c.identifier === 'linkedIn')).toBe(true);
    expect(changes.some(c => c.type === 'REMOVED' && c.identifier === 'twitter')).toBe(true);
  });

  it('classifies Design Token color shifts correctly', () => {
    const designA = {
      tokens: {
        colors: {
          primary: '#004AAD'
        }
      }
    };
    const designB = {
      tokens: {
        colors: {
          primary: '#005BFF'
        }
      }
    };

    const changes = classifier.classify(designA, designB, 'DESIGN');
    expect(changes).toHaveLength(1);
    expect(changes[0].type).toBe('MODIFIED');
    expect(changes[0].oldValue).toBe('#004AAD');
    expect(changes[0].newValue).toBe('#005BFF');
  });
});

